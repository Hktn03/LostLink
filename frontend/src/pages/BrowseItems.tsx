import { useState } from "react";
import ItemCard from "../components/ItemCard";
import { useOpenItems } from "../useOpenItems";

const statuses = ["All Items", "Lost", "Found"];

export default function BrowseItems() {
  const { items, loading, error, loadItems } = useOpenItems();
  const categories = [...new Set(items.map((item) => item.category))].sort();
  const locations = [...new Set(items.map((item) => item.location))].sort();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Items");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  function clearFilters() {
    setSearch("");
    setStatus("All Items");
    setCategory("");
    setLocation("");
    setSortOrder("newest");
  }

  if (loading) return <p role="status" className="container-page py-12">Loading items...</p>;
  if (error) {
    return (
      <p role="alert" className="container-page py-12">
        {error} <button className="text-brand underline" onClick={loadItems}>Retry</button>
      </p>
    );
  }

  const query = search.trim().toLowerCase();
  const matchingItems = items.filter((item) => {
    const matchesTitle = item.title.toLowerCase().includes(query);
    const matchesStatus = status === "All Items" || item.status === status;
    const matchesCategory = category === "" || item.category === category;
    const matchesLocation = location === "" || item.location === location;

    return matchesTitle && matchesStatus && matchesCategory && matchesLocation;
  });

  // filter() returns a new array. ISO dates sort in the same order as text.
  matchingItems.sort((a, b) => {
    if (sortOrder === "oldest") {
      return a.date.localeCompare(b.date);
    }
    return b.date.localeCompare(a.date);
  });

  return (
    <div className="bg-slate-50">
      <div className="container-page py-8 md:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Browse Items</h1>
        <p className="mt-2 text-slate-600 sm:text-lg">
          Search for lost and found items around campus.
        </p>

        <section
          aria-label="Search and filters"
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="filter-label" htmlFor="search">Search</label>
              <div className="relative">
                <svg
                  className="icon absolute top-3 left-3 size-5 text-slate-500"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                >
                  <circle cx="10.5" cy="10.5" r="7.5" />
                  <path d="m16 16 5 5" />
                </svg>
                <input
                  id="search"
                  type="search"
                  className="filter-control w-full pl-10 placeholder:text-slate-500"
                  placeholder="Search for an item..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="filter-label" htmlFor="category">Category</label>
              <select
                id="category"
                className="filter-control w-full"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>

            <div>
              <label className="filter-label" htmlFor="location">Location</label>
              <select
                id="location"
                className="filter-control w-full"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              >
                <option value="">All Locations</option>
                {locations.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="Item status" className="flex gap-2">
              {statuses.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={status === option}
                  className="status-button"
                  onClick={() => setStatus(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 py-2 text-sm font-semibold text-brand hover:underline"
              onClick={clearFilters}
            >
              <svg className="icon size-4" aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
              </svg>
              Clear Filters
            </button>
          </div>
        </section>

        <div className="my-5 flex flex-wrap items-center justify-between gap-3">
          <h2 aria-live="polite" className="text-lg font-semibold tracking-normal">
            {matchingItems.length} {matchingItems.length === 1 ? "item" : "items"} found
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-slate-600">Sort by</label>
            <select
              id="sort"
              className="filter-control"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {matchingItems.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matchingItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center">
            <h3 className="text-xl font-semibold">No items found</h3>
            <p className="mt-2 mb-5 text-slate-600">Try changing your search or filters.</p>
            <button type="button" className="button button-primary cursor-pointer" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
