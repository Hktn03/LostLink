import { Link } from "react-router";
import ItemCard from "../components/ItemCard";
import { useOpenItems } from "../useOpenItems";

const steps = [
  {
    title: "Report",
    description: "Post a lost or found item with basic details.",
    icon: "/steps/report.svg",
  },
  {
    title: "Connect",
    description: "Find a possible match and verify ownership.",
    icon: "/steps/connect.svg",
  },
  {
    title: "Recover",
    description: "Arrange a safe return on campus.",
    icon: "/steps/recover.svg",
  },
];

export default function Home() {
  const { items, loading, error, loadItems } = useOpenItems();
  const recentItems = items.slice(0, 6);

  return (
    <>
      <section className="overflow-hidden bg-[#edf5ff]">
        <div className="container-page grid items-center md:grid-cols-[53%_47%]">
          <div className="pt-11 text-center md:py-16 md:text-left lg:py-19">
            <h1 className="hero-title font-bold">
              Lost something?{" "}
              <span className="block text-brand">Let's find it together.</span>
            </h1>
            <p
              className="mx-auto mt-5 max-w-120 text-base leading-relaxed text-balance
                text-slate-600 md:ml-0 lg:text-lg"
            >
              LostLink helps university students report lost items, find missing belongings and return them safely.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 max-[360px]:flex-col md:justify-start">
              <Link to="/items" className="button button-primary">
                <svg aria-hidden="true" className="icon size-5" viewBox="0 0 24 24">
                  <circle cx="10.5" cy="10.5" r="7.5" />
                  <path d="m16 16 5 5" />
                </svg>
                Browse Items
              </Link>
              <Link to="/report" className="button border border-brand bg-white text-brand hover:bg-blue-50">
                <svg aria-hidden="true" className="icon size-5" viewBox="0 0 24 24">
                  <path d="M12 4v16M4 12h16" />
                </svg>
                Report an Item
              </Link>
            </div>
          </div>
          <img
            src="/campus.svg"
            className="mx-auto my-5 w-full max-w-md md:my-0 md:max-w-none lg:scale-110"
            width="600"
            height="400"
            alt=""
          />
        </div>
      </section>

      <section className="container-page py-10 text-center md:py-12">
        <h2>How It Works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-0">
          {steps.map((step) => (
            <li key={step.title} className="step">
              <img src={step.icon} className="mx-auto mb-3 size-16 rounded-full bg-blue-50 p-4" alt="" />
              <h3 className="text-xl font-semibold tracking-tight">{step.title}</h3>
              <p className="mx-auto mt-1.5 max-w-64 text-pretty leading-relaxed text-slate-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 py-11 md:py-14">
        <div className="container-page">
          <div className="mb-7 flex items-center justify-between gap-3">
            <h2>Recent Items</h2>
            <Link
              to="/items"
              className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline sm:text-base"
            >
              View all items
              <svg aria-hidden="true" className="icon size-5" viewBox="0 0 24 24">
                <path d="M4 12h16m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
          {loading && <p role="status">Loading items...</p>}
          {error && (
            <p role="alert">{error} <button className="text-brand underline" onClick={loadItems}>Retry</button></p>
          )}
          {!loading && !error && recentItems.length === 0 && (
            <p className="text-slate-600">
              No open listings yet. <Link to="/report" className="font-semibold text-brand hover:underline">Report an item</Link>
            </p>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
