import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  ChartDonut,
  CheckCircle,
  CaretDown,
  ChatCircleText,
  Sparkle,
  Star,
  Users,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import TaglineReveal from "./TaglineReveal";
import Hero from "./Hero";

const BASE_EASE = [0.22, 1, 0.36, 1];

const BENEFITS = [
  {
    icon: CheckCircle,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-[#1F1F1F] border-emerald-200 dark:border-[#272727]",
    title: "Spot hidden grammar and clarity mistakes",
    detail:
      "Line by line spelling, grammar, and phrasing suggestions keep your original meaning intact.",
  },
  {
    icon: ChartDonut,
    accent: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-[#1F1F1F] border-blue-200 dark:border-[#272727]",
    title: "Check ATS parsing before you apply",
    detail:
      "Inspect headings, date formatting, and text extraction order without false pass or fail promises.",
  },
  {
    icon: Sparkle,
    accent: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-[#1F1F1F] border-amber-200 dark:border-[#272727]",
    title: "Turn plain duties into measurable bullets",
    detail:
      "Rewrite vague statements using action, task, method, and result placeholders with zero fabricated metrics.",
  },
  {
    icon: Briefcase,
    accent: "text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-[#1F1F1F] border-violet-200 dark:border-[#272727]",
    title: "Explore real jobs matched to your skills",
    detail:
      "Filter live internships, entry roles, and career openings across technical and business domains.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload your PDF, DOCX, or photo",
    desc: "Choose a file from your device or Google Drive and optionally enter your target role or job description.",
  },
  {
    step: "02",
    title: "Review transparent checks",
    desc: "Inspect your six category scores, writing suggestions, and prioritized action plan in about two minutes.",
  },
  {
    step: "03",
    title: "Export and apply with clarity",
    desc: "Download a PDF summary or revised DOCX draft, then browse live openings matched to your skills.",
  },
];

const FAQS = [
  {
    q: "Do I need an account to scan my resume?",
    a: "No. Guest visitors can upload and analyze a resume immediately. Signing in unlocks the full interactive dashboard and optional saved history.",
  },
  {
    q: "Does a high score guarantee I will pass every ATS?",
    a: "No. Employer tracking systems vary widely. SkilScop PulseAI provides transparent guidance checks rather than pass or fail guarantees.",
  },
  {
    q: "Will the AI invent numbers or fake job experience?",
    a: "Never. When outcomes are missing from a bullet point, the analyzer inserts a bracketed placeholder so you can add verified numbers yourself.",
  },
  {
    q: "Are my uploaded resume files stored in the database?",
    a: "No. Raw PDF, DOCX, and photo files are processed temporarily in memory and never stored in logs or the database.",
  },
  {
    q: "Which career stages does the analyzer support?",
    a: "Students, freshers, graduates, experienced professionals, career changers, and candidates returning to work across technical and non technical fields.",
  },
  {
    q: "Can I delete my saved analysis history?",
    a: "Yes. Logged in users can delete individual reports or clear their entire Supabase history at any time.",
  },
];

export default function HomeView({
  onStartAnalyze,
  onExploreJobs,
  theme = "light",
}) {
  const prefersReduced = useReducedMotion();
  const [openFaq, setOpenFaq] = useState(0);
  const [legalModal, setLegalModal] = useState(null);

  // Interactive Candidate Feedback State (replaces raw {{testimonial}} placeholder)
  const [feedbackList, setFeedbackList] = useState([]);
  const [fbName, setFbName] = useState("");
  const [fbRole, setFbRole] = useState("");
  const [fbText, setFbText] = useState("");
  const [fbRating, setFbRating] = useState(5);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!fbText.trim()) return;
    setFeedbackList((prev) => [
      {
        id: Date.now(),
        name: fbName.trim() || "Verified user",
        role: fbRole.trim() || "Job seeker",
        rating: fbRating,
        comment: fbText.trim(),
      },
      ...prev,
    ]);
    setFbName("");
    setFbRole("");
    setFbText("");
    setFbRating(5);
  };

  const scrollReveal = prefersReduced
    ? { initial: { opacity: 0 }, whileInView: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
      };

  return (
    <div className="space-y-16 pb-16">
      <a
        href="#hero-section"
        className="sr-only focus:not-sr-only focus:inline-block focus:px-3 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white button-sm"
      >
        Skip to main content
      </a>

      {/* 1. RESPONSIVE SHARD HERO (Theme-adaptive, container-query responsive) */}
      <section id="hero-section">
        <Hero onAnalyze={onStartAnalyze} />
      </section>

      {/* 2. PROBLEM TO SOLUTION */}
      <motion.section
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <motion.div
          whileHover={prefersReduced ? undefined : { y: -3 }}
          transition={{ duration: 0.3, ease: BASE_EASE }}
          className="style-spatial rounded-2xl p-6 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-[#1F1F1F] border border-amber-200 dark:border-[#272727] caption-3 text-amber-800 dark:text-amber-400">
            <WarningCircle size={16} weight="duotone" />
            <span>Why applications stall</span>
          </div>
          <h2 className="heading-5 text-[var(--sp-text)]">
            Most resume tools hand you a single vague score
          </h2>
          <p className="body-6 text-[var(--sp-text-muted)]">
            Candidates often hear nothing back because bullet points list routine duties, tables
            scramble PDF text extraction, or missing evidence hides real skills.
          </p>
        </motion.div>

        <motion.div
          whileHover={prefersReduced ? undefined : { y: -3 }}
          transition={{ duration: 0.3, ease: BASE_EASE }}
          className="style-spatial rounded-2xl p-6 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-[#272727] caption-3 text-emerald-800 dark:text-emerald-300">
            <CheckCircle size={16} weight="duotone" />
            <span>The SkilScop PulseAI approach</span>
          </div>
          <h2 className="heading-5 text-[var(--sp-text)]">
            Transparent evidence checks you control
          </h2>
          <p className="body-6 text-[var(--sp-text-muted)]">
            Every issue points to the exact sentence in your CV, explains why it matters, and lets
            you accept, edit, or dismiss changes before exporting.
          </p>
        </motion.div>
      </motion.section>

      {/* 3. BENEFITS */}
      <motion.section
        id="benefits-section"
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="space-y-6"
      >
        <div className="max-w-[680px] space-y-2">
          <p className="caption-3 text-[var(--sp-accent-text)]">Benefits</p>
          <h2 className="heading-3 text-[var(--sp-text)]">
            Practical fixes across writing, structure, and role fit
          </h2>
        </div>

        {/* Asymmetric Bento Grid with Claymorphism Feature Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            const bentoSpan =
              idx === 0 || idx === 3 ? "md:col-span-4" : "md:col-span-2";
            return (
              <motion.div
                key={item.title}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                transition={{ duration: 0.3, ease: BASE_EASE }}
                className={`style-clay rounded-2xl p-6 space-y-3 transition-transform duration-300 ${bentoSpan}`}
              >
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${item.accent}`}>
                  <Icon size={20} weight="duotone" />
                </div>
                <h3 className="title-2 text-[var(--sp-text)]">{item.title}</h3>
                <p className="body-6 text-[var(--sp-text-muted)]">{item.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 4. MANDATORY TAGLINE REVEAL SECTION */}
      <TaglineReveal />

      {/* 5. HOW IT WORKS */}
      <motion.section
        id="how-section"
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="space-y-6"
      >
        <div className="max-w-[680px] space-y-2">
          <p className="caption-3 text-[var(--sp-accent-text)]">How it works</p>
          <h2 className="heading-3 text-[var(--sp-text)]">
            From raw CV upload to verified next steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((step) => (
            <motion.div
              key={step.step}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              transition={{ duration: 0.3, ease: BASE_EASE }}
              className="style-clay rounded-2xl p-6 space-y-3"
            >
              <span className="inline-block font-mono caption-3 px-2.5 py-1 rounded-lg bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] text-[var(--sp-accent-text)]">
                Step {step.step}
              </span>
              <h3 className="title-2 text-[var(--sp-text)]">{step.title}</h3>
              <p className="body-6 text-[var(--sp-text-muted)]">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 6. WHO IT SERVES & INTERACTIVE CANDIDATE FEEDBACK */}
      <motion.section
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"
      >
        {/* Career Stages Card */}
        <div className="style-clay rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-[#1F1F1F] border border-blue-200 dark:border-[#272727] flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Users size={18} weight="duotone" />
            </div>
            <div>
              <h3 className="title-2 text-[var(--sp-text)]">
                Built for every career stage
              </h3>
              <p className="caption-5 text-[var(--sp-text-muted)]">
                Feedback adapts to your experience level without penalizing career gaps
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              "Freshers and students",
              "Graduates and postgraduates",
              "Experienced professionals",
              "Career changers",
              "Returning candidates",
            ].map((group) => (
              <span
                key={group}
                className="caption-4 px-3 py-1.5 rounded-lg bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] text-[var(--sp-text)]"
              >
                {group}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Candidate Feedback Card */}
        <div className="style-clay rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-[#272727] flex items-center justify-center text-emerald-700 dark:text-emerald-300">
              <ChatCircleText size={18} weight="duotone" />
            </div>
            <div>
              <h3 className="title-2 text-[var(--sp-text)]">
                Candidate feedback
              </h3>
              <p className="caption-5 text-[var(--sp-text-muted)]">
                Share how SkilScop PulseAI helped improve your resume
              </p>
            </div>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-3">
            <div className="flex flex-wrap items-center gap-1">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setFbRating(starVal)}
                  aria-label={`Rate ${starVal} out of 5`}
                  className="touch-target w-11 h-11 inline-flex items-center justify-center rounded-lg hover:bg-[var(--sp-surface-muted)] transition-colors"
                >
                  <Star
                    size={20}
                    weight={starVal <= fbRating ? "fill" : "regular"}
                    className={
                      starVal <= fbRating
                        ? "text-amber-500"
                        : "text-[var(--sp-text-muted)]"
                    }
                  />
                </button>
              ))}
              <span className="caption-4 text-[var(--sp-text-muted)] ml-1">
                {fbRating}/5 rating
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                aria-label="Your name (optional)"
                placeholder="Your name (optional)"
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                className="style-neu-input w-full px-3 py-2 rounded-lg caption-2"
              />
              <input
                type="text"
                aria-label="Target role (optional)"
                placeholder="Target role (optional)"
                value={fbRole}
                onChange={(e) => setFbRole(e.target.value)}
                className="style-neu-input w-full px-3 py-2 rounded-lg caption-2"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                aria-label="Write short feedback on your resume scan"
                placeholder="Write short feedback on your resume scan..."
                value={fbText}
                onChange={(e) => setFbText(e.target.value)}
                className="style-neu-input flex-1 px-3 py-2 rounded-lg caption-2"
              />
              <button
                type="submit"
                className="touch-target px-5 py-2.5 rounded-xl bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white button-sm transition-colors shrink-0"
              >
                Post
              </button>
            </div>
          </form>

          {feedbackList.length === 0 ? (
            <p className="caption-5 text-[var(--sp-text-muted)] pt-1">
              No reviews posted in this session yet. Submit feedback above to preview it here.
            </p>
          ) : (
            <div className="space-y-2 pt-1 max-h-40 overflow-y-auto pr-1">
              {feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="p-3 rounded-xl bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="caption-3 text-[var(--sp-text)]">
                      {fb.name} · {fb.role}
                    </span>
                    <span className="caption-5 text-amber-700 dark:text-amber-300">
                      {"★".repeat(fb.rating)}
                    </span>
                  </div>
                  <p className="caption-2 text-[var(--sp-text-muted)]">{fb.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* 7. FAQ SECTION */}
      <motion.section
        id="faq-section"
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="space-y-6"
      >
        <div className="max-w-[680px] space-y-2">
          <p className="caption-3 text-[var(--sp-accent-text)]">FAQ</p>
          <h2 className="heading-3 text-[var(--sp-text)]">
            Common questions answered clearly
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="style-glass rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full min-h-[52px] flex items-center justify-between gap-4 p-4 text-left title-3 text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] transition-colors duration-200"
                >
                  <span>{item.q}</span>
                  <CaretDown
                    size={18}
                    className={`shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 body-6 text-[var(--sp-text-muted)]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* 8. RISK REVERSAL & FINAL CTA + FOOTER */}
      <motion.section
        {...scrollReveal}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: BASE_EASE }}
        className="style-spatial rounded-2xl p-6 sm:p-8 space-y-6 text-center"
      >
        <div className="max-w-[680px] mx-auto space-y-3">
          <h2 className="heading-3 text-[var(--sp-text)]">
            Ready to review your resume with clear evidence
          </h2>
          <p className="body-3 text-[var(--sp-text-muted)]">
            Free guest scanning. Delete saved Supabase history anytime. No hiring claims or
            invented metrics.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartAnalyze}
            className="style-skeuo-btn w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white button-md py-2.5 px-5 rounded-xl transition duration-200"
          >
            <span>Analyze your resume</span>
            <ArrowRight size={18} weight="bold" />
          </button>

          <button
            type="button"
            onClick={onExploreJobs}
            className="style-glass w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 hover:bg-[var(--sp-surface-muted)] text-[var(--sp-text)] button-md py-2.5 px-5 rounded-xl transition duration-200 active:scale-[0.98]"
          >
            <Briefcase size={18} />
            <span>Browse live jobs</span>
          </button>
        </div>
      </motion.section>

      <footer className="style-glass rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <span className="caption-4 text-[var(--sp-text-muted)]">
          SkilScop PulseAI · Explainable CV review and career guidance
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLegalModal("privacy")}
            className="touch-target px-2.5 py-2 caption-4 text-[var(--sp-text)] hover:underline rounded-lg"
          >
            Privacy policy
          </button>
          <button
            type="button"
            onClick={() => setLegalModal("terms")}
            className="touch-target px-2.5 py-2 caption-4 text-[var(--sp-text)] hover:underline rounded-lg"
          >
            Terms of use
          </button>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--sp-surface)] border border-[var(--sp-border)] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="title-2 text-[var(--sp-text)]">
                {legalModal === "privacy" ? "Privacy policy" : "Terms of use"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="touch-target w-11 h-11 inline-flex items-center justify-center rounded-xl text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] border border-[var(--sp-border)]"
                aria-label="Close legal dialog"
              >
                <X size={18} />
              </button>
            </div>
            <p className="body-6 text-[var(--sp-text-muted)]">
              {legalModal === "privacy"
                ? "Uploaded PDF, DOCX, and photo files are processed temporarily for analysis and are never stored in logs or the database. Logged in users control saving and deleting their structured reports in Supabase."
                : "SkilScop PulseAI provides educational and guidance feedback on resume structure, writing quality, and role fit. Scores do not represent employer hiring decisions or guaranteed ATS outcomes."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
