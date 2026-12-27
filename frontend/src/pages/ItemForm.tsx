import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { api, errorMessage } from "../api";
import type { ItemDetail } from "../types";

const categories = ["Accessories", "Bags", "Documents", "Drinkware", "Electronics", "Stationery", "Other"];
const locations = ["Building A", "Building B", "Cafeteria", "Computer Lab", "IUS Library", "Main Entrance"];

const emptyForm = {
  status: "Lost",
  title: "",
  category: "",
  location: "",
  date: "",
  description: "",
  question: "",
};

// Used for both /report (new item) and /items/:id/edit.
export default function ItemForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setReady(!id);
    setForm(emptyForm);
    setError("");
    if (!id) return;

    let active = true;
    async function loadItem() {
      try {
        const item = await api<ItemDetail>(`/items/${id}`);
        if (!active) return;
        if (!item.isOwner || item.state !== "open") {
          setError("You can only edit your own open listings.");
          return;
        }
        const { status, title, category, location, date, description, question } = item;
        setForm({ status, title, category, location, date, description, question });
        setReady(true);
      } catch (error) {
        if (active) setError(errorMessage(error));
      }
    }
    loadItem();
    return () => { active = false; };
  }, [id]);

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const saved = await api<{ id: number }>(id ? `/items/${id}` : "/items", id ? "PUT" : "POST", form);
      navigate(`/items/${saved.id}`);
    } catch (error) {
      setError(errorMessage(error));
      setSaving(false);
    }
  }

  if (!ready) {
    return <p role={error ? "alert" : "status"} className="container-page py-12">{error || "Loading..."}</p>;
  }

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8 md:py-12">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {id ? "Edit Item" : "Report an Item"}
          </h1>
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
          >
            <div role="group" aria-label="Item status" className="flex gap-2">
              {["Lost", "Found"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className="status-button"
                  aria-pressed={form.status === status}
                  onClick={() => update("status", status)}
                >
                  I {status.toLowerCase()} something
                </button>
              ))}
            </div>

            <div>
              <label className="filter-label" htmlFor="title">Title</label>
              <input
                id="title"
                required
                minLength={3}
                maxLength={80}
                className="filter-control w-full"
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="filter-label" htmlFor="category">Category</label>
                <select
                  id="category"
                  required
                  className="filter-control w-full"
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                >
                  <option value="">Choose a category</option>
                  {categories.map((name) => <option key={name}>{name}</option>)}
                </select>
              </div>
              <div>
                <label className="filter-label" htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  required
                  className="filter-control w-full"
                  value={form.date}
                  onChange={(event) => update("date", event.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="filter-label" htmlFor="location">Location</label>
              <input
                id="location"
                list="locations"
                required
                maxLength={80}
                className="filter-control w-full"
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
              />
              <datalist id="locations">
                {locations.map((name) => <option key={name} value={name} />)}
              </datalist>
            </div>

            <div>
              <label className="filter-label" htmlFor="description">Description (optional)</label>
              <textarea
                id="description"
                rows={3}
                maxLength={500}
                aria-describedby="description-help"
                className="filter-control h-auto w-full py-2"
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
              />
              <p id="description-help" className="mt-1 text-sm text-slate-600">
                Listings are public. Use a general campus location and leave out contact details,
                ID numbers and details that only the owner would know.
              </p>
            </div>

            {form.status === "Found" && (
              <div>
                <label className="filter-label" htmlFor="question">Verification question</label>
                <input
                  id="question"
                  required
                  maxLength={200}
                  aria-describedby="question-help"
                  className="filter-control w-full"
                  value={form.question}
                  onChange={(event) => update("question", event.target.value)}
                />
                <p id="question-help" className="mt-1 text-sm text-slate-600">
                  Ask something only the owner can answer, such as "What is inside the front pocket?"
                </p>
              </div>
            )}

            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={saving} className="button button-primary cursor-pointer">
              {id ? "Save Changes" : "Post Item"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
