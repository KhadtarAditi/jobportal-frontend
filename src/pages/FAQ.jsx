
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ChevronDown,
  CircleHelp,
  Users,
  Building2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const faqGroups = [
  {
    title: "General Questions",
    icon: CircleHelp,
    questions: [
      {
        question: "What is JobPortal?",
        answer:
          "JobPortal is an academic recruitment management platform designed to demonstrate how job seekers and employers can connect through a centralized system.",
      },
      {
        question: "Is JobPortal free to use?",
        answer:
          "Yes. This academic demonstration is free to explore and does not require any payment.",
      },
      {
        question: "Are the companies and job listings real?",
        answer:
          "No. All companies, jobs and user records used in this demonstration are fictional.",
      },
    ],
  },
  {
    title: "For Job Seekers",
    icon: Users,
    questions: [
      {
        question: "How can I find a job?",
        answer:
          "Visit the Explore Jobs page. You can search by job title, company or location and filter results by category and job type.",
      },
      {
        question: "How can I create a profile?",
        answer:
          "The planned candidate registration and profile modules will allow users to create and manage demonstration profiles.",
      },
      {
        question: "Can I save jobs for later?",
        answer:
          "The planned Saved Jobs module will allow candidates to bookmark job opportunities.",
      },
      {
        question: "Can I track my applications?",
        answer:
          "The planned candidate dashboard will provide application, interview and job offer tracking.",
      },
    ],
  },
  {
    title: "For Recruiters",
    icon: Building2,
    questions: [
      {
        question: "How can recruiters post jobs?",
        answer:
          "The planned recruiter dashboard will provide job creation and management features.",
      },
      {
        question: "Can recruiters manage applications?",
        answer:
          "The planned recruitment module will allow recruiters to review applications and update demonstration application statuses.",
      },
      {
        question: "Can recruiters schedule interviews?",
        answer:
          "Interview scheduling and management are planned as part of the recruitment workflow.",
      },
    ],
  },
  {
    title: "Technical and Privacy Questions",
    icon: ShieldCheck,
    questions: [
      {
        question: "What technologies are used in JobPortal?",
        answer:
          "The current frontend uses React, Vite, Tailwind CSS, React Router, Context API, JSON datasets and LocalStorage.",
      },
      {
        question: "Is the frontend connected to MySQL?",
        answer:
          "Not currently. The frontend uses fictional JSON data and browser LocalStorage. MySQL integration through a backend API is planned for a future development phase.",
      },
      {
        question: "Is my information secure?",
        answer:
          "This is a frontend demonstration and does not provide production-grade authentication or security. Do not enter confidential or sensitive information.",
      },
    ],
  },
];

export default function FAQ() {
  const [openQuestion, setOpenQuestion] = useState(null);

  function toggleQuestion(id) {
    setOpenQuestion((previous) =>
      previous === id ? null : id
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">

      <section className="bg-slate-900 text-white py-16">

        <div className="max-w-7xl mx-auto px-6">

          <p className="text-blue-300 font-semibold mb-3">
            HELP CENTER
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Frequently Asked Questions
          </h1>

          <p className="text-slate-300 mt-4">
            Find answers to common questions about JobPortal.
          </p>

        </div>

      </section>

      <section className="max-w-5xl mx-auto px-6 py-12">

        {faqGroups.map((group, groupIndex) => {

          const Icon = group.icon;

          return (
            <div key={group.title} className="mb-10">

              <div className="flex items-center gap-3 mb-5">

                <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
                  <Icon size={24} />
                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                  {group.title}
                </h2>

              </div>

              <div className="space-y-3">

                {group.questions.map((item, index) => {

                  const id = `${groupIndex}-${index}`;
                  const isOpen = openQuestion === id;

                  return (
                    <div
                      key={id}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                    >

                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`answer-${id}`}
                        onClick={() => toggleQuestion(id)}
                        className="w-full flex items-center justify-between gap-4 text-left p-5 font-semibold text-slate-800 hover:bg-blue-50 transition cursor-pointer"
                      >

                        {item.question}

                        <ChevronDown
                          size={20}
                          className={`shrink-0 text-blue-600 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />

                      </button>

                      <div
                        id={`answer-${id}`}
                        hidden={!isOpen}
                        className="px-5 pb-5 text-slate-600 leading-relaxed"
                      >
                        {item.answer}
                      </div>

                    </div>
                  );
                })}

              </div>

            </div>
          );
        })}

        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-10 text-center">

          <h2 className="text-2xl font-bold text-slate-900">
            Still have questions?
          </h2>

          <p className="text-slate-600 mt-3">
            Visit our contact page for additional information.
          </p>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </main>
  );
}
