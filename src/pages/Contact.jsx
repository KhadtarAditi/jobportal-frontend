
import { useState } from "react";
import {
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
} from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
  }

  function handleSubmit(e) {
    e.preventDefault();

    setSubmitted(true);

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  }

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Hero Section */}

      <section className="bg-slate-900 text-white py-16">

        <div className="max-w-7xl mx-auto px-6">

          <p className="text-blue-300 font-semibold mb-3">
            GET IN TOUCH
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Contact Us
          </h1>

          <p className="text-slate-300 mt-4">
            Have questions or feedback? We would love to hear from you.
          </p>

        </div>

      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Contact Information */}

          <div className="space-y-6">

            <div className="bg-white border border-slate-200 rounded-2xl p-6">

              <Mail className="text-blue-600 mb-4" size={28} />

              <h2 className="text-lg font-bold">
                Email Support
              </h2>

              <p className="text-slate-500 mt-2 break-all">
                support@jobportal.example
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Demonstration email address
              </p>

            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">

              <MapPin className="text-blue-600 mb-4" size={28} />

              <h2 className="text-lg font-bold">
                Location
              </h2>

              <p className="text-slate-500 mt-2">
                Navi Mumbai, Maharashtra, India
              </p>

            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6">

              <Clock className="text-blue-600 mb-4" size={28} />

              <h2 className="text-lg font-bold">
                Project Information
              </h2>

              <p className="text-slate-500 mt-2">
                Academic Job Portal Management System
              </p>

            </div>

          </div>

          {/* Contact Form */}

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 md:p-10">

            <h2 className="text-2xl font-bold text-slate-900">
              Send Us a Message
            </h2>

            <p className="text-slate-500 mt-2 mb-8">
              Fill out the form below to share your feedback.
            </p>

            {submitted && (
              <div
                role="status"
                className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6"
              >
                <CheckCircle2 size={24} />

                <p>
                  Demo submission successful. No email has been sent.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid md:grid-cols-2 gap-5">

                <div>

                  <label htmlFor="name" className="block font-medium mb-2">
                    Full Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    maxLength={100}
                    className="w-full border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <div>

                  <label htmlFor="email" className="block font-medium mb-2">
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

              </div>

              <div>

                <label htmlFor="subject" className="block font-medium mb-2">
                  Subject
                </label>

                <select
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl p-3"
                >

                  <option value="">Select a subject</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Job Seeker Support">Job Seeker Support</option>
                  <option value="Recruiter Support">Recruiter Support</option>
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Feedback">Feedback</option>

                </select>

              </div>

              <div>

                <label htmlFor="message" className="block font-medium mb-2">
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows={6}
                  required
                  minLength={10}
                  maxLength={1000}
                  className="w-full border border-slate-200 rounded-xl p-3 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <p className="text-sm text-slate-400 text-right mt-1">
                  {form.message.length}/1000
                </p>

              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-4 rounded-xl font-semibold transition cursor-pointer"
              >
                <Send size={18} />
                Send Message
              </button>

              <p className="text-sm text-slate-400">
                This is an academic demonstration. Messages are not transmitted or stored.
              </p>

            </form>

          </div>

        </div>

      </section>

    </main>
  );
}
