import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({ fullName, email, password, confirmPassword });
      navigate("/");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container-page max-w-xl py-14 sm:py-20">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-2 text-slate-600">Join the LostLink community at IUS.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="fullName" className="filter-label">Full Name</label>
            <input id="fullName" name="fullName" autoComplete="name" required maxLength={100}
              value={fullName} onChange={(event) => setFullName(event.target.value)}
              className="filter-control w-full" placeholder="Your full name" />
          </div>
          <div>
            <label htmlFor="registerEmail" className="filter-label">IUS Student Email</label>
            <input id="registerEmail" name="email" type="email" autoComplete="email" required
              value={email} onChange={(event) => setEmail(event.target.value)}
              className="filter-control w-full" placeholder="name@student.ius.edu.ba" />
            <p className="mt-2 text-sm text-slate-500">Use your official @student.ius.edu.ba address.</p>
          </div>
          <div>
            <label htmlFor="registerPassword" className="filter-label">Password</label>
            <input id="registerPassword" name="password" type="password" autoComplete="new-password"
              minLength={8} maxLength={128} required value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="filter-control w-full" placeholder="At least 8 characters" />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="filter-label">Confirm Password</label>
            <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password"
              minLength={8} maxLength={128} required value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="filter-control w-full" placeholder="Enter your password again" />
          </div>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button type="submit" disabled={submitting} className="button button-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="font-semibold text-brand hover:underline">Log in</Link>
        </p>
      </div>
    </section>
  );
}
