import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const initialForm = {
  first_name: "",
  last_name: "",
  username: "",
  email: "",
  phone: "",
  password: "",
  confirm_password: "",
};

const fields = [
  {
    name: "first_name",
    label: "First name",
    type: "text",
    autoComplete: "given-name",
  },
  {
    name: "last_name",
    label: "Last name",
    type: "text",
    autoComplete: "family-name",
  },
  {
    name: "username",
    label: "Username",
    type: "text",
    autoComplete: "username",
  },
  {
    name: "phone",
    label: "Phone number (optional)",
    type: "tel",
    autoComplete: "tel",
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: "confirm_password",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
  },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (form.password.length < 10) {
      setError(
        "Password must contain at least 10 characters."
      );

      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate("/candidate/dashboard", {
        replace: true,
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF8FA] px-5 py-16">

      <section className="max-w-5xl mx-auto grid lg:grid-cols-[0.85fr_1.15fr] overflow-hidden rounded-3xl border border-[#E8DFF5] bg-white shadow-sm">

        {/* INTRODUCTION */}

        <aside className="bg-[#E8DFF5] p-10 md:p-14 flex flex-col justify-center">

          <Link
            to="/"
            className="text-[#795478] font-bold text-xl mb-10"
          >
            JobPortal.
          </Link>

          <h1 className="font-serif text-4xl md:text-5xl leading-tight text-[#493448]">
            Your next chapter starts here.
          </h1>

          <p className="mt-6 text-[#796A79] leading-relaxed">
            Discover meaningful opportunities, build
            your professional profile and take the
            next step in your career.
          </p>

        </aside>

        {/* REGISTRATION FORM */}

        <div className="p-8 md:p-12">

          <h2 className="font-serif text-3xl text-[#493448]">
            Create your account
          </h2>

          <p className="text-[#796A79] mt-2 mb-8">
            Register as a job seeker.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >

            {fields.map((field) => (

              <div
                key={field.name}
                className={
                  [
                    "email",
                    "password",
                    "confirm_password",
                  ].includes(field.name)
                    ? "sm:col-span-2"
                    : ""
                }
              >

                <label
                  htmlFor={field.name}
                  className="text-sm font-medium text-[#493448]"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  value={form[field.name]}
                  onChange={handleChange}
                  required={field.name !== "phone"}
                  minLength={
                    field.type === "password"
                      ? 10
                      : undefined
                  }
                  className="w-full mt-2 px-4 py-3.5 bg-[#FFF8FA] rounded-xl border border-[#E8DFF5] outline-none focus:border-[#795478]"
                />

                {field.name === "password" && (
                  <p className="mt-2 text-xs text-[#796A79]">
                    At least 10 characters.
                  </p>
                )}

              </div>

            ))}

            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-2 rounded-xl py-4 bg-[#795478] text-white font-semibold hover:bg-[#684566] transition disabled:opacity-50"
            >
              {loading
                ? "Creating account..."
                : "Create account"}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-[#796A79]">
            Already have an account?{" "}

            <Link
              to="/login"
              className="font-semibold text-[#795478]"
            >
              Sign in
            </Link>
          </p>

        </div>

      </section>
    </main>
  );
}