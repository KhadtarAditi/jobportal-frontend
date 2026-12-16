import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate(
        result.user.role === "recruiter"
          ? "/recruiter/dashboard"
          : "/candidate/dashboard",
        { replace: true }
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[85vh] bg-[#FFF8FA] px-5 py-16 flex items-center justify-center">

      <section className="w-full max-w-md bg-white rounded-3xl border border-[#E8DFF5] p-8 md:p-10 shadow-sm">

        <header className="mb-8">
          <h1 className="font-serif text-4xl text-[#493448]">
            Welcome back.
          </h1>

          <p className="text-[#796A79] mt-3">
            Sign in to continue your career journey.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-5 text-sm"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>
            <label
              htmlFor="email"
              className="text-sm font-medium text-[#493448]"
            >
              Email address
            </label>

            <div className="relative mt-2">
              <Mail
                size={18}
                className="absolute left-4 top-4 text-[#795478]"
              />

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                required
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#E8DFF5] bg-[#FFF8FA] outline-none focus:border-[#795478]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-sm font-medium text-[#493448]"
            >
              Password
            </label>

            <div className="relative mt-2">

              <LockKeyhole
                size={18}
                className="absolute left-4 top-4 text-[#795478]"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                required
                className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-[#E8DFF5] bg-[#FFF8FA] outline-none focus:border-[#795478]"
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-4 text-[#795478]"
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>

            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#795478] hover:bg-[#684566] text-white font-semibold py-3.5 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

        </form>

        <p className="mt-7 text-sm text-center text-[#796A79]">
          New to JobPortal?{" "}

          <Link
            to="/register"
            className="text-[#795478] font-semibold"
          >
            Create an account
          </Link>
        </p>

      </section>
    </main>
  );
}