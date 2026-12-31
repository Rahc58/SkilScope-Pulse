import { useState } from "react";
import {
  CaretDown,
  CheckCircle,
  ShieldCheck,
  Warning,
  WarningCircle,
} from "@phosphor-icons/react";

export default function ReviewTemplatePreview() {
  const [openSection, setOpenSection] = useState("content");
  const [sampleChecks, setSampleChecks] = useState({ 0: true, 3: true, 4: true });

  const categories = [
    { name: "Tone & Style", status: "Needs work", score: 55, tone: "warn" },
    { name: "Structure", status: "Strong", score: 70, tone: "good" },
    { name: "Content", status: "Needs work", score: 25, tone: "bad" },
    { name: "Skills", status: "Needs work", score: 32, tone: "bad" },
  ];

  const checklistItems = [
    "Add quantifiable achievements (e.g., increased efficiency by [add verified metric])",
    "Replace generic phrases with specific outcomes",
    "Use a consistent professional tone throughout experience bullets",
    "Remove first person pronouns where appropriate",
    "Reorder sections so core technical skills stand out clearly",
  ];

  return (
    <section
      aria-label="Sample resume review dashboard template"
      className="style-spatial rounded-2xl overflow-hidden"
    >
      {/* Template Header Banner */}
      <div className="px-5 sm:px-6 py-4 border-b border-[var(--sp-border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--sp-surface-muted)]">
        <div>
          <p className="caption-3 text-[var(--sp-accent-text)]">
            Dashboard preview template
          </p>
          <h3 className="heading-6 text-[var(--sp-text)]">
            How your Resume Review Dashboard will look after analysis
          </h3>
        </div>
        <span className="caption-4 px-3 py-1 rounded-lg bg-[var(--sp-surface)] border border-[var(--sp-border)] text-[var(--sp-text-muted)]">
          Illustrative example
        </span>
      </div>

      {/* Split Review Template matching Figma Images */}
      <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-[0.85fr_1.25fr] gap-6 items-start">
        {/* Left: Sample Formatted CV Preview Sheet */}
        <div className="style-clay rounded-2xl p-4">
          <div className="bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] rounded-xl p-5 space-y-4">
            <div className="border-b border-zinc-200 dark:border-[#272727] pb-3">
              <p className="title-2 text-zinc-950 dark:text-white">Sample Candidate CV</p>
              <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                Target Role · DevOps / Software Engineer
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_0.9fr] gap-4">
              <div className="space-y-3">
                <p className="caption-3 text-blue-600 dark:text-blue-400">Experience</p>
                <div className="space-y-1">
                  <p className="caption-1 text-zinc-900 dark:text-white">Product Engineer</p>
                  <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                    Led cross functional UI delivery and automated release checks across web modules.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="caption-1 text-zinc-900 dark:text-white">Junior Developer</p>
                  <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                    Built responsive dashboard views and connected REST APIs for internal teams.
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-3 rounded-lg bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727]">
                <p className="caption-3 text-zinc-700 dark:text-zinc-300">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {["React", "Python", "FastAPI", "SQL", "Docker"].map((skill) => (
                    <span
                      key={skill}
                      className="caption-5 px-2 py-0.5 rounded bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Score Card + ATS Card + Collapsible Findings & Checklist */}
        <div className="space-y-4">
          {/* Your Resume Score Card */}
          <div className="style-clay rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="title-2 text-zinc-950 dark:text-white">Your Resume Score</h4>
                <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                  Calculated transparently across weighted resume categories
                </p>
              </div>
              <div className="text-right">
                <span className="heading-4 font-mono text-blue-600 dark:text-blue-400">
                  88/100
                </span>
                <p className="caption-5 text-zinc-500">Sample score</p>
              </div>
            </div>

            <div className="space-y-2">
              {categories.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727]"
                >
                  <div className="flex items-center gap-2">
                    <span className="caption-1 text-zinc-900 dark:text-white">{cat.name}</span>
                    <span
                      className={`caption-5 px-2 py-0.5 rounded-md font-semibold ${
                        cat.tone === "good"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-[#272727] dark:text-emerald-400"
                          : cat.tone === "warn"
                          ? "bg-amber-100 text-amber-800 dark:bg-[#272727] dark:text-amber-400"
                          : "bg-rose-100 text-rose-800 dark:bg-[#272727] dark:text-rose-400"
                      }`}
                    >
                      {cat.status}
                    </span>
                  </div>
                  <span className="caption-1 font-mono text-zinc-800 dark:text-zinc-200">
                    {cat.score}/100
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sample ATS Score Card */}
          <div className="bg-emerald-50/70 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={18} weight="fill" />
              </div>
              <div>
                <p className="title-4 text-zinc-950 dark:text-white">ATS Score · 89/100</p>
                <p className="caption-5 text-zinc-600 dark:text-zinc-400">
                  How reliably employer tracking systems extract your CV
                </p>
              </div>
            </div>
            <div className="space-y-1 caption-4 text-zinc-700 dark:text-zinc-300">
              <p className="flex items-center gap-2">
                <CheckCircle size={15} weight="fill" className="text-emerald-600 dark:text-emerald-400" />
                Clear formatting, readable by ATS
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle size={15} weight="fill" className="text-emerald-600 dark:text-emerald-400" />
                Keywords matched against target job description
              </p>
              <p className="flex items-center gap-2">
                <Warning size={15} weight="fill" className="text-amber-600 dark:text-amber-400" />
                Missing measurable outcomes on 2 project bullets
              </p>
            </div>
          </div>

          {/* Collapsible Preview: Content & Tone Findings */}
          <div className="border border-[var(--sp-border)] rounded-2xl overflow-hidden bg-[var(--sp-surface)]">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === "content" ? "" : "content")}
              className="w-full min-h-[48px] flex items-center justify-between p-4 text-left hover:bg-[var(--sp-surface-muted)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="title-4 text-[var(--sp-text)]">Content &amp; Tone Findings</span>
                <span className="caption-5 px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-[#272727] dark:text-amber-300">
                  Actionable tips
                </span>
              </div>
              <CaretDown
                size={16}
                className={`transition-transform duration-300 ${
                  openSection === "content" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "content" && (
              <div className="p-4 pt-0 space-y-2.5">
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-emerald-900/50 caption-2 text-emerald-900 dark:text-emerald-300 flex items-start gap-2">
                  <CheckCircle size={16} weight="fill" className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Tailor to Role:</strong> Relevant skills align closely with the target role.
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-[#1F1F1F] border border-amber-200 dark:border-amber-900/50 caption-2 text-amber-900 dark:text-amber-300 flex items-start gap-2">
                  <WarningCircle size={16} weight="fill" className="text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Quantify Impact:</strong> Replace generic duties with action + method + [add verified metric].
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Preview: Resume Improvement Checklist */}
          <div className="border border-[var(--sp-border)] rounded-2xl overflow-hidden bg-[var(--sp-surface)]">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === "checklist" ? "" : "checklist")}
              className="w-full min-h-[48px] flex items-center justify-between p-4 text-left hover:bg-[var(--sp-surface-muted)] transition-colors"
            >
              <span className="title-4 text-[var(--sp-text)]">Resume Improvement Checklist</span>
              <CaretDown
                size={16}
                className={`transition-transform duration-300 ${
                  openSection === "checklist" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSection === "checklist" && (
              <div className="p-4 pt-0 space-y-2">
                {checklistItems.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 min-h-[44px] p-2.5 rounded-xl bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] cursor-pointer caption-4 text-[var(--sp-text)]"
                  >
                    <input
                      type="checkbox"
                      checked={!!sampleChecks[idx]}
                      onChange={() =>
                        setSampleChecks((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="mt-0.5 w-4 h-4 rounded border-[var(--sp-border)]"
                    />
                    <span className={sampleChecks[idx] ? "line-through opacity-70" : ""}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
