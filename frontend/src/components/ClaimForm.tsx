import { useState, type FormEvent } from "react";
import { api, errorMessage } from "../api";
import type { ItemDetail } from "../types";

type Props = {
  item: ItemDetail;
  onSent: () => void;
};

export default function ClaimForm({ item, onSent }: Props) {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const isFound = item.status === "Found";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await api(`/items/${item.id}/claims`, "POST", { answer });
      onSent();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="text-xl">{isFound ? "Is this yours?" : "Did you find this?"}</h2>
      <p className="mt-1 mb-4 text-sm text-slate-600">
        {isFound
          ? "Answer the question to prove ownership. Only the finder sees your answer, and you can send one claim."
          : "Tell the owner where you found it. Only the owner sees your message."}
        {" "}Leave out passwords and ID numbers. If accepted, you will both see each other's name and email.
      </p>
      <label htmlFor="answer" className="filter-label">
        {isFound ? item.question : "Your message"}
      </label>
      <textarea
        id="answer"
        rows={4}
        required
        minLength={3}
        maxLength={500}
        className="filter-control h-auto w-full py-2"
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
      />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={sending} className="button button-primary mt-4 cursor-pointer">
        {isFound ? "Send Claim" : "Send Message"}
      </button>
    </form>
  );
}
