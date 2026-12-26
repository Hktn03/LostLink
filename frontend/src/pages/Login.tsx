import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container-page max-w-xl py-14 sm:py-20">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-slate-600">Log in with your IUS student account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="loginEmail" className="filter-label">IUS Student Email</label>
            <input id="loginEmail" name="email" type="email" autoComplete="username" required
              value={email} onChange={(event) => setEmail(event.target.value)}
              className="filter-control w-full" placeholder="name@student.ius.edu.ba" />
          </div>
          <div>
            <label htmlFor="loginPassword" className="filter-label">Password</label>
            <input id="loginPassword" name="password" type="password" autoComplete="current-password" required
              value={password} onChange={(event) => setPassword(event.target.value)}
              className="filter-control w-full" placeholder="Your password" />
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button type="submit" disabled={submitting} className="button button-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don't have an account? <Link to="/register" className="font-semibold text-brand hover:underline">Register</Link>
        </p>
      </div>
    </section>
  );
}
