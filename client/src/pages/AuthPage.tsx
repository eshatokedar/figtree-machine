import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/useAuth";

interface AuthPageProps {
  mode: "login" | "register";
}

export default function AuthPage({ mode }: AuthPageProps) {
  const { user, loading, login, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (
    location.state as { from?: { pathname?: string } } | null
  )?.from?.pathname;

  if (user) return <Navigate to="/studio/stories" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (mode === "register") {
        await register(email, password);
      } else {
        await login(email, password);
      }
      navigate(from || "/studio/stories", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />
      <section className="max-w-md mx-auto px-6 py-16">
        {loading ? (
          <p className="text-center text-white/50">Checking your session...</p>
        ) : (
          <>
            <p className="text-xs uppercase tracking-[0.3em] text-[#b68a62]">
              Writer's studio
            </p>
            <h1 className="font-serif text-4xl mt-4">
              {mode === "register" ? "Create your account." : "Welcome back."}
            </h1>
            <p className="text-white/50 mt-3">
              {mode === "register"
                ? "Sign up to create and manage your stories."
                : "Sign in to continue writing."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5 mt-9">
              <label className="block text-sm text-white/70">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  maxLength={254}
                  className="mt-2 w-full bg-[#1c1b20] border border-white/10 rounded-md px-4 py-3 outline-none focus:border-[#b68a62]"
                />
              </label>

              <label className="block text-sm text-white/70">
                Password
                <input
                  type="password"
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                  className="mt-2 w-full bg-[#1c1b20] border border-white/10 rounded-md px-4 py-3 outline-none focus:border-[#b68a62]"
                />
                {mode === "register" && (
                  <span className="block text-xs text-white/40 mt-2">
                    Use at least 8 characters.
                  </span>
                )}
              </label>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#b68a62] text-black py-3 font-semibold hover:bg-[#d0a77e] disabled:opacity-50"
              >
                {submitting
                  ? "Please wait..."
                  : mode === "register"
                    ? "Create account"
                    : "Log in"}
              </button>
            </form>

            <p className="text-sm text-white/50 mt-6 text-center">
              {mode === "register"
                ? "Already have an account?"
                : "New to Story Machine?"}{" "}
              <Link
                to={mode === "register" ? "/login" : "/register"}
                className="text-[#d0a77e] hover:text-white"
              >
                {mode === "register" ? "Log in" : "Create an account"}
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
