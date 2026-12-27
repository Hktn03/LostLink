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

  // Canceling an accepted claim reopens the item and restores the other claim.
  const third = await signUpAndLogin("Third Student", "third@student.ius.edu.ba");
  const wrong = await request(third, "POST", other + "/claims", 201, { answer: "Near the stairs" });
  await request(poster, "POST", other + "/cancel", 409);
  await request(poster, "PATCH", "/claims/" + wrong.id, 200, { status: "accepted" });
  await request(third, "POST", other + "/return", 200);
  await checkWaiting(poster, 1, 0);
  await checkWaiting(third, 0, 0);
  await request(third, "POST", other + "/cancel", 403);
  assert.equal((await request(poster, "POST", other + "/cancel", 200)).state, "open");
  const reviewed = await request(poster, "GET", other + "/claims", 200);
  assert.deepEqual(reviewed.map((row) => row.status), ["pending", "rejected"]);
  assert.ok(reviewed.every((row) => row.email === null));
  await request(third, "POST", other + "/claims", 409, { answer: "Second try" });
  await request(poster, "PATCH", "/claims/" + refused.id, 200, { status: "accepted" });
  assert.equal((await request(third, "GET", other, 200)).returnConfirmed, false);
  await request(poster, "POST", other + "/cancel", 200);

  await request(poster, "DELETE", other, 204);
  await request("", "GET", other, 404);
  for (const cookie of [poster, student, third]) {
    await request(cookie, "POST", "/auth/logout", 200);
    await request(cookie, "GET", "/my/claims", 401);
  }
});
