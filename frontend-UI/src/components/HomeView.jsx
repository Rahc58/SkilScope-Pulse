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
import FacetGlassHero from "./FacetGlassHero";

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

      {/* 1. FACET 3D VORONOI GLASS HERO STAGE (No follow/nav bar inside hero) */}
      <section id="hero-section">
        <FacetGlassHero onStartAnalyze={onStartAnalyze} theme={theme} />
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
          <h2 className="heading-5 text-zinc-950 dark:text-white">
            Most resume tools hand you a single vague score
          </h2>
          <p className="body-6 text-zinc-600 dark:text-zinc-400">
            Candidates often hear nothing back because bullet points list routine duties, tables
            scramble PDF text extraction, or missing evidence hides real skills.
          </p>
        </motion.div>

        <motion.div
          whileHover={prefersReduced ? undefined : { y: -3 }}
          transition={{ duration: 0.3, ease: BASE_EASE }}
          className="style-spatial rounded-2xl p-6 space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-[#272727] caption-3 text-emerald-800 dark:text-emerald-400">
            <CheckCircle size={16} weight="duotone" />
            <span>The SkilScop PulseAI approach</span>
          </div>
          <h2 className="heading-5 text-zinc-950 dark:text-white">
            Transparent evidence checks you control
          </h2>
          <p className="body-6 text-zinc-600 dark:text-zinc-400">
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
          <p className="caption-3 text-blue-600 dark:text-blue-400">Benefits</p>
          <h2 className="heading-3 text-zinc-950 dark:text-white">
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
                <h3 className="title-2 text-zinc-950 dark:text-white">{item.title}</h3>
                <p className="body-6 text-zinc-600 dark:text-zinc-400">{item.detail}</p>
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
          <p className="caption-3 text-blue-600 dark:text-blue-400">How it works</p>
          <h2 className="heading-3 text-zinc-950 dark:text-white">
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
              <span className="inline-block font-mono caption-3 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-[#1F1F1F] border border-blue-200 dark:border-[#272727] text-blue-700 dark:text-blue-400">
                Step {step.step}
              </span>
              <h3 className="title-2 text-zinc-950 dark:text-white">{step.title}</h3>
              <p className="body-6 text-zinc-600 dark:text-zinc-400">{step.desc}</p>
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
              <h3 className="title-2 text-zinc-950 dark:text-white">
                Built for every career stage
              </h3>
              <p className="caption-5 text-zinc-500 dark:text-zinc-400">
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
                className="caption-4 px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] text-zinc-800 dark:text-zinc-200"
              >
                {group}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Candidate Feedback Card (Replaces raw {{testimonial}} text) */}
        <div className="style-clay rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-[#272727] flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ChatCircleText size={18} weight="duotone" />
            </div>
            <div>
              <h3 className="title-2 text-zinc-950 dark:text-white">
                Candidate feedback
              </h3>
              <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                Share how SkilScop PulseAI helped improve your resume
              </p>
            </div>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setFbRating(starVal)}
                  aria-label={`Rate ${starVal} out of 5`}
                  className="p-1 rounded hover:scale-110 transition-transform"
                >
                  <Star
                    size={18}
                    weight={starVal <= fbRating ? "fill" : "regular"}
                    className={
                      starVal <= fbRating
                        ? "text-amber-500"
                        : "text-zinc-300 dark:text-zinc-600"
                    }
                  />
                </button>
              ))}
              <span className="caption-5 text-zinc-500 dark:text-zinc-400 ml-1">
                {fbRating}/5 rating
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                className="style-neu-input w-full px-3 py-2 rounded-lg caption-2"
              />
              <input
                type="text"
                placeholder="Target role (optional)"
                value={fbRole}
                onChange={(e) => setFbRole(e.target.value)}
                className="style-neu-input w-full px-3 py-2 rounded-lg caption-2"
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Write short feedback on your resume scan..."
                value={fbText}
                onChange={(e) => setFbText(e.target.value)}
                className="style-neu-input flex-1 px-3 py-2 rounded-lg caption-2"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-black button-sm hover:opacity-90 transition-opacity shrink-0"
              >
                Post
              </button>
            </div>
          </form>

          {feedbackList.length === 0 ? (
            <p className="caption-5 text-zinc-500 dark:text-zinc-400 pt-1">
              No reviews posted in this session yet. Submit feedback above to preview it here.
            </p>
          ) : (
            <div className="space-y-2 pt-1 max-h-40 overflow-y-auto pr-1">
              {feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="caption-3 text-zinc-900 dark:text-white">
                      {fb.name} · {fb.role}
                    </span>
                    <span className="caption-5 text-amber-600 dark:text-amber-400">
                      {"★".repeat(fb.rating)}
                    </span>
                  </div>
                  <p className="caption-2 text-zinc-600 dark:text-zinc-400">{fb.comment}</p>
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
          <p className="caption-3 text-blue-600 dark:text-blue-400">FAQ</p>
          <h2 className="heading-3 text-zinc-950 dark:text-white">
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
                  className="w-full flex items-center justify-between gap-4 p-4 text-left title-3 text-zinc-950 dark:text-white hover:bg-zinc-50 dark:hover:bg-[#1F1F1F] transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>{item.q}</span>
                  <CaretDown
                    size={18}
                    className={`shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 body-6 text-zinc-600 dark:text-zinc-400">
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
        className="style-spatial rounded-2xl p-8 space-y-6 text-center"
      >
        <div className="max-w-[680px] mx-auto space-y-3">
          <h2 className="heading-3 text-zinc-950 dark:text-white">
            Ready to review your resume with clear evidence
          </h2>
          <p className="body-3 text-zinc-600 dark:text-zinc-400">
            Free guest scanning. Delete saved Supabase history anytime. No hiring claims or
            invented metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartAnalyze}
            className="style-skeuo-btn inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white button-md py-2 px-3 rounded-lg transition duration-300 focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>Analyze your resume</span>
            <ArrowRight size={18} weight="bold" />
          </button>

          <button
            type="button"
            onClick={onExploreJobs}
            className="style-glass inline-flex items-center gap-2 hover:bg-white/80 dark:hover:bg-[#272727] text-zinc-950 dark:text-white button-md py-2 px-3 rounded-lg transition duration-300 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Briefcase size={18} />
            <span>Browse live jobs</span>
          </button>
        </div>
      </motion.section>

      <footer className="style-glass rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <span className="caption-4 text-zinc-500 dark:text-zinc-400">
          SkilScop PulseAI · Explainable CV review and career guidance
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLegalModal("privacy")}
            className="caption-4 text-zinc-600 dark:text-zinc-300 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Privacy policy
          </button>
          <button
            type="button"
            onClick={() => setLegalModal("terms")}
            className="caption-4 text-zinc-600 dark:text-zinc-300 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Terms of use
          </button>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="title-2 text-zinc-950 dark:text-white">
                {legalModal === "privacy" ? "Privacy policy" : "Terms of use"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                aria-label="Close legal dialog"
              >
                <X size={18} />
              </button>
            </div>
            <p className="body-6 text-zinc-600 dark:text-zinc-400">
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
