import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";

// Set these before importing the server. Never write to the local project database.
process.env.LOSTLINK_DB = ":memory:";
process.env.PORT = "0";

test("two students can verify ownership and confirm a return", async (t) => {
  const { server } = await import("../server.js");
  t.after(() => server.close());
  if (!server.listening) await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";

  async function request(cookie, method, path, expected, body) {
    const response = await fetch(base + path, {
      method,
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(response.status, expected, method + " " + path + " returned " + response.status);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const data = response.status === 204 ? null : await response.json();
    if (path === "/auth/login" && expected === 200) {
      const session = response.headers.get("set-cookie");
      assert.match(session, /HttpOnly; SameSite=Lax/);
      return session.split(";")[0];
    }
    return data;
  }

  async function signUpAndLogin(fullName, email) {
    const password = randomUUID();
    const details = { fullName, email, password, confirmPassword: password };
    const { user } = await request("", "POST", "/auth/register", 201, details);
    assert.equal(user.email, email);
    assert.ok(!("password_hash" in user));
    await request("", "POST", "/auth/register", 409, details);
    await request("", "POST", "/auth/login", 401, { email, password: "incorrect" });
    const cookie = await request("", "POST", "/auth/login", 200, { email, password });
    assert.equal((await request(cookie, "GET", "/auth/me", 200)).user.id, user.id);
    return cookie;
  }

  async function checkWaiting(cookie, items, claims) {
    assert.deepEqual(await request(cookie, "GET", "/my/notifications", 200), { items, claims });
  }

  const poster = await signUpAndLogin("Test Poster", "poster@student.ius.edu.ba");
  const student = await signUpAndLogin("Test Student", "claimant@student.ius.edu.ba");
  const found = {
    title: "Blue bag", category: "Bags", location: "IUS Library", date: "2025-05-02",
    status: "Found", question: "What is in the pocket?",
  };
  const lost = { ...found, title: "Green bag", status: "Lost", date: "2025-05-01" };
  assert.deepEqual(await request("", "GET", "/items", 200), []);
  await request("", "GET", "/my/items", 401);
  await request("", "GET", "/my/claims", 401);
  await request("", "GET", "/my/notifications", 401);
  await request("", "POST", "/items", 401, found);
  await request(poster, "POST", "/items", 400, { ...found, question: "" });
  await request(poster, "POST", "/items", 400, { ...found, date: "2999-05-01" });
  const first = await request(poster, "POST", "/items", 201, found);
  const second = await request(poster, "POST", "/items", 201, lost);
  const item = "/items/" + first.id;
  const other = "/items/" + second.id;
  const list = await request("", "GET", "/items", 200);
  assert.deepEqual(list.map((row) => row.title), [found.title, lost.title]);
  assert.equal((await request(poster, "GET", "/my/items", 200)).length, 2);
  assert.deepEqual(await request(student, "GET", "/my/items", 200), []);
  await request(student, "PUT", item, 403, found);
  await request(student, "DELETE", item, 403);
  await request(poster, "PUT", other, 200, { ...lost, title: "Green backpack" });
  assert.equal((await request("", "GET", other, 200)).title, "Green backpack");

  const proof = { answer: "A purple notebook" };
  await request(poster, "POST", item + "/claims", 403, proof);
  await request("", "POST", item + "/claims", 401, proof);
  await request(student, "POST", item + "/claims", 400, { answer: " " });
  const claim = await request(student, "POST", item + "/claims", 201, proof);
  await request(student, "POST", item + "/claims", 409, proof);
  await checkWaiting(poster, 1, 0);
  await checkWaiting(student, 0, 0);
  await request(student, "GET", item + "/claims", 403);
  await request(poster, "PUT", item, 409, { ...found, question: "Different?" });
  await request(student, "PATCH", "/claims/" + claim.id, 403, { status: "accepted" });
  await request(poster, "POST", item + "/return", 409);
  const [pending] = await request(poster, "GET", item + "/claims", 200);
  assert.equal(pending.answer, proof.answer);
  assert.equal(pending.name, null);
  assert.equal(pending.email, null);
  assert.equal((await request(student, "GET", "/my/claims", 200))[0].contactEmail, null);

  const refused = await request(student, "POST", other + "/claims", 201, { answer: "At the gate" });
  await request(poster, "PATCH", "/claims/" + refused.id, 200, { status: "rejected" });
  await request(poster, "PATCH", "/claims/" + refused.id, 409, { status: "accepted" });
  await request(student, "POST", other + "/return", 403);
  await request(poster, "PATCH", "/claims/" + claim.id, 200, { status: "accepted" });
  const [rejected, accepted] = await request(student, "GET", "/my/claims", 200);
  assert.equal(rejected.status, "rejected");
  assert.equal(rejected.contactEmail, null);
  assert.equal(accepted.contactEmail, "poster@student.ius.edu.ba");
  assert.equal((await request(poster, "GET", item + "/claims", 200))[0].email, "claimant@student.ius.edu.ba");
  const detail = await request("", "GET", item, 200);
  assert.equal(detail.myClaim, null);
  assert.doesNotMatch(JSON.stringify([detail, list]), /@|user_id|purple notebook|Test Student|Test Poster/);
  assert.equal((await request("", "GET", "/items", 200)).length, 1);

  await checkWaiting(poster, 0, 0);
  await checkWaiting(student, 0, 1);
  await request("", "POST", item + "/return", 401);
  await request(poster, "DELETE", item, 409);
  assert.equal((await request(poster, "POST", item + "/return", 200)).state, "claimed");
  await request(poster, "POST", item + "/return", 409);
  assert.equal((await request(poster, "GET", item, 200)).returnConfirmed, true);
  assert.equal((await request(student, "GET", item, 200)).returnConfirmed, false);
  assert.equal((await request(student, "POST", item + "/return", 200)).state, "returned");
  await request(student, "POST", item + "/return", 409);
  await checkWaiting(student, 0, 0);
  assert.equal((await request("", "GET", item, 200)).state, "returned");

  // Canceling reopens the item. Rejected and canceled claims stay rejected.
  async function checkClaims(expected) {
    const claims = await request(poster, "GET", other + "/claims", 200);
    assert.deepEqual(claims.map((row) => row.status), expected);
  }
  const third = await signUpAndLogin("Third Student", "third@student.ius.edu.ba");
  const fourth = await signUpAndLogin("Fourth Student", "fourth@student.ius.edu.ba");
  const wrong = await request(third, "POST", other + "/claims", 201, { answer: "Near the stairs" });
  const right = await request(fourth, "POST", other + "/claims", 201, { answer: "In the library" });
  await request(poster, "POST", other + "/cancel", 409);
  await request(poster, "PATCH", "/claims/" + wrong.id, 200, { status: "accepted" });
  await checkClaims(["rejected", "accepted", "pending"]);
  await request(poster, "PATCH", "/claims/" + right.id, 409, { status: "accepted" });
  await checkWaiting(poster, 0, 0);
  await request(third, "POST", other + "/cancel", 403);
  assert.equal((await request(poster, "POST", other + "/cancel", 200)).state, "open");
  await checkClaims(["rejected", "rejected", "pending"]);
  await checkWaiting(poster, 1, 0);
  assert.equal((await request(third, "GET", "/my/claims", 200))[0].contactEmail, null);
  await request(third, "POST", other + "/claims", 409, { answer: "Second try" });
  await request(poster, "PATCH", "/claims/" + wrong.id, 409, { status: "accepted" });

  // The poster can undo only while the claimant has not confirmed the return.
  await request(poster, "PATCH", "/claims/" + right.id, 200, { status: "accepted" });
  await request(poster, "POST", other + "/return", 200);
  await request(poster, "POST", other + "/cancel", 200);
  await checkClaims(["rejected", "rejected", "rejected"]);
  await request(poster, "DELETE", other, 204);

  // A confirmation from the claimant is kept, and claims on hold are rejected at the end.
  const last = await request(poster, "POST", "/items", 201, found);
  const lastItem = "/items/" + last.id;
  const winner = await request(third, "POST", lastItem + "/claims", 201, proof);
  await request(fourth, "POST", lastItem + "/claims", 201, proof);
  await request(poster, "PATCH", "/claims/" + winner.id, 200, { status: "accepted" });
  await request(third, "POST", lastItem + "/return", 200);
  await checkWaiting(poster, 1, 0);
  await request(poster, "POST", lastItem + "/cancel", 409);
  assert.equal((await request(poster, "GET", lastItem, 200)).otherConfirmed, true);
  assert.equal((await request(fourth, "GET", lastItem, 200)).otherConfirmed, false);
  assert.equal((await request(poster, "POST", lastItem + "/return", 200)).state, "returned");
  assert.equal((await request(fourth, "GET", "/my/claims", 200))[0].status, "rejected");
  await request("", "GET", other, 404);
  for (const cookie of [poster, student, third, fourth]) {
    await request(cookie, "POST", "/auth/logout", 200);
    await request(cookie, "GET", "/my/claims", 401);
  }
});
