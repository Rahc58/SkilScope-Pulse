import { useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react";

const FIVE_CHECKS = [
  {
    title: "Content and relevance",
    desc: "Evaluates skills, project evidence, and role alignment without inventing facts.",
  },
  {
    title: "ATS readability",
    desc: "Inspects headings, date consistency, and text extraction order reliably.",
  },
  {
    title: "Language quality",
    desc: "Detects grammar, spelling, and phrasing issues with clear replacement suggestions.",
  },
  {
    title: "Achievements and impact",
    desc: "Flags duty-only bullets and inserts verified metric placeholders.",
  },
  {
    title: "Live job match",
    desc: "Connects your verified skills with active internships and career openings.",
  },
];

export default function Hero({ onAnalyze, onReadChecks }) {
  const [showChecks, setShowChecks] = useState(false);

  const handleReadChecks = () => {
    setShowChecks(true);
    onReadChecks?.();
  };

  return (
    <section className="hero style-spatial" aria-label="Introduction">
      {/* Decorative shards: strictly behind the text, never crossing hero copy */}
      <div className="hero-shards" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {!showChecks ? (
        <div className="hero-content">
          <p className="hero-eyebrow">SkilScop PulseAI · Resume Studio</p>
          <h1>
            Know what weakens
            <br className="hidden lg:inline" /> your resume.
          </h1>
          <p className="hero-text">
            Analyze writing quality, ATS readability, and live job matches in the
            browser. Transparent guidance, real opportunities.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary style-skeuo-btn"
              onClick={onAnalyze}
            >
              Analyze resume
            </button>
            <button
              type="button"
              className="btn-link"
              onClick={handleReadChecks}
            >
              Read 5 checks →
            </button>
          </div>
        </div>
      ) : (
        <div className="hero-content-wide">
          <button
            type="button"
            onClick={() => setShowChecks(false)}
            className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 mb-4 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface)] text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)] caption-3 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          <h2 className="heading-4 text-[var(--sp-text)]">
            Real-time resume review, in five checks.
          </h2>

          <div className="hero-checks-grid">
            {FIVE_CHECKS.map((item) => (
              <div key={item.title} className="hero-check-card">
                <p className="title-4 text-[var(--sp-text)]">{item.title}</p>
                <p className="caption-4 text-[var(--sp-text-muted)] mt-1">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="hero-actions mt-6">
            <button
              type="button"
              className="btn-primary style-skeuo-btn"
              onClick={onAnalyze}
            >
              Analyze resume now
            </button>
          </div>
        </div>
      )}

      <div className="hero-meta">
        <span>Guest scan ready · No account required</span>
        <span>PDF · DOCX · Photo · Drive</span>
      </div>
    </section>
  );
}
