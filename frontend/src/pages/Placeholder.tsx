import { Link } from "react-router";

type Props = {
  title: string;
  message?: string;
};

export default function Placeholder({ title, message = "This page is coming soon." }: Props) {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-4 mb-7 text-slate-600">{message}</p>
      <Link to="/" className="button button-primary px-5">
        Back to Home
      </Link>
    </div>
  );
}
