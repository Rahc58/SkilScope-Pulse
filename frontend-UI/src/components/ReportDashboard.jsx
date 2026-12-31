import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CaretDown,
  Check,
  CheckCircle,
  FilePdf,
  FileDoc,
  PencilSimple,
  ShieldCheck,
  Warning,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import ScoreRingChart from "./ScoreRingChart";

const BASE_EASE = [0.22, 1, 0.36, 1];

function AccordionSection({ title, badge, badgeTone = "neutral", defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  const badgeClasses =
    badgeTone === "good"
      ? "bg-emerald-100 text-emerald-800 dark:bg-[#272727] dark:text-emerald-400"
      : badgeTone === "warn"
      ? "bg-amber-100 text-amber-800 dark:bg-[#272727] dark:text-amber-400"
      : badgeTone === "bad"
      ? "bg-rose-100 text-rose-800 dark:bg-[#272727] dark:text-rose-400"
      : "bg-zinc-100 text-zinc-700 dark:bg-[#272727] dark:text-zinc-300";

  return (
    <div className="style-clay rounded-2xl overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[52px] flex items-center justify-between gap-3 p-4 text-left hover:bg-[var(--sp-surface-muted)] transition-colors duration-200"
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="title-3 text-[var(--sp-text)]">{title}</span>
          {badge && (
            <span className={`caption-3 px-2 py-0.5 rounded-md ${badgeClasses}`}>
              {badge}
            </span>
          )}
        </div>
        <CaretDown
          size={18}
          className={`shrink-0 text-zinc-500 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 border-t border-zinc-200 dark:border-[#272727] space-y-3">
          {children}
        </div>
      )}
    </div>
  );
}

export default function ReportDashboard({
  report,
  fileName,
  filePreviewUrl,
  filePreviewType,
  targetRole,
  onClose,
  onDownloadPdf,
  onDownloadDocx,
}) {
  const prefersReduced = useReducedMotion();
  const [issueStates, setIssueStates] = useState({});
  const [editingIdx, setEditingIdx] = useState(null);
  const [draftText, setDraftText] = useState("");
  const [checklistDone, setChecklistDone] = useState({});
  const [previewMode, setPreviewMode] = useState(filePreviewUrl ? "document" : "summary");

  const handleStatus = (idx, status, customText) => {
    setIssueStates((prev) => ({
      ...prev,
      [idx]: {
        status,
        text: customText ?? prev[idx]?.text ?? report.issues[idx]?.suggested_text,
      },
    }));
  };

  const approvedEdits = (report.issues || [])
    .map((issue, idx) => ({ ...issue, state: issueStates[idx] }))
    .filter((item) => item.state?.status === "applied")
    .map((item) => ({
      section: item.section,
      priority: item.priority,
      original_text: item.original_text,
      suggested_text: item.state.text,
    }));

  // Compute ATS card score & dynamic color tier (matching Figma Image 5)
  const atsCat = (report.category_scores || []).find((c) =>
    c.category?.toLowerCase().includes("ats")
  );
  const atsScore = atsCat?.score_or_null ?? report.overall_readiness_score ?? 0;
  const atsTier =
    atsScore >= 80
      ? {
          box: "bg-emerald-50/70 dark:bg-[#1F1F1F] border-emerald-200 dark:border-emerald-900/60",
          iconBg: "bg-emerald-600 text-white",
          Icon: CheckCircle,
        }
      : atsScore >= 55
      ? {
          box: "bg-amber-50/70 dark:bg-[#1F1F1F] border-amber-200 dark:border-amber-900/60",
          iconBg: "bg-amber-600 text-white",
          Icon: Warning,
        }
      : {
          box: "bg-rose-50/70 dark:bg-[#1F1F1F] border-rose-200 dark:border-rose-900/60",
          iconBg: "bg-rose-600 text-white",
          Icon: WarningCircle,
        };
  const AtsIcon = atsTier.Icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: BASE_EASE }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm overflow-y-auto p-3 sm:p-6"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
        transition={{ duration: 0.4, ease: BASE_EASE }}
        className="max-w-7xl mx-auto bg-[var(--sp-bg)] text-[var(--sp-text)] rounded-2xl border border-[var(--sp-border)] shadow-2xl overflow-hidden"
      >
        {/* Top Breadcrumb & Export Bar */}
        <header className="bg-[var(--sp-surface)] border-b border-[var(--sp-border)] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] button-sm text-[var(--sp-text)] hover:bg-[var(--sp-surface)] transition-colors duration-200"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <div className="caption-4 text-[var(--sp-text-muted)]">
              <span>{targetRole || "General"}</span>
              <span className="mx-1.5">&gt;</span>
              <span className="text-[var(--sp-text)] font-semibold">
                Resume review
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onDownloadDocx && (
              <button
                type="button"
                onClick={() => onDownloadDocx(approvedEdits)}
                className="touch-target inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl button-sm transition-colors duration-200"
              >
                <FileDoc size={16} />
                <span>Revised DOCX ({approvedEdits.length} applied)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onDownloadPdf}
              className="touch-target inline-flex items-center gap-1.5 bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white px-3.5 py-2 rounded-xl button-sm transition-colors duration-200"
            >
              <FilePdf size={16} />
              <span>Download PDF</span>
            </button>
          </div>
        </header>

        {/* Split Two-Column Review Workspace (Figma Images 2–4) */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[0.9fr_1.25fr] gap-6 items-start">
          {/* LEFT COLUMN: Document Preview / Structured CV Summary */}
          <div className="style-spatial rounded-2xl p-4 space-y-4 lg:sticky lg:top-6">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="caption-5 text-zinc-500 dark:text-zinc-400">Uploaded file</p>
                <p className="title-4 text-zinc-950 dark:text-white truncate">
                  {fileName || "Resume document"}
                </p>
              </div>
              {filePreviewUrl && (
                <div className="flex gap-1 bg-zinc-100 dark:bg-[#1F1F1F] p-1 rounded-lg border border-zinc-200 dark:border-[#272727]">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("document")}
                    className={`px-2 py-1 rounded-md caption-4 ${
                      previewMode === "document"
                        ? "bg-white dark:bg-[#272727] text-zinc-950 dark:text-white"
                        : "text-zinc-500"
                    }`}
                  >
                    {filePreviewType === "image" ? "Photo view" : "PDF view"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("summary")}
                    className={`px-2 py-1 rounded-md caption-4 ${
                      previewMode === "summary"
                        ? "bg-white dark:bg-[#272727] text-zinc-950 dark:text-white"
                        : "text-zinc-500"
                    }`}
                  >
                    Summary
                  </button>
                </div>
              )}
            </div>

            {previewMode === "document" && filePreviewUrl ? (
              <div className="rounded-xl overflow-hidden border border-[var(--sp-border)] bg-[var(--sp-surface-muted)] h-[340px] sm:h-[520px] lg:h-[660px] flex items-center justify-center">
                {filePreviewType === "image" ? (
                  <img
                    src={filePreviewUrl}
                    alt="Uploaded resume photo"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <iframe
                    title="Uploaded resume preview"
                    src={filePreviewUrl}
                    className="w-full h-full"
                  />
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-zinc-200 dark:border-[#272727] bg-zinc-50 dark:bg-[#1F1F1F] p-5 space-y-5">
                <div className="space-y-1.5">
                  <p className="caption-3 text-blue-600 dark:text-blue-400">Extracted summary</p>
                  <p className="body-6 text-zinc-700 dark:text-zinc-300">
                    {report.resume_summary || report.score_explanation}
                  </p>
                </div>

                {report.skills_found?.length > 0 && (
                  <div className="space-y-2">
                    <p className="caption-3 text-zinc-700 dark:text-zinc-300">Detected skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {report.skills_found.slice(0, 14).map((s, idx) => (
                        <span
                          key={idx}
                          className="caption-4 px-2.5 py-1 rounded-lg bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727] text-zinc-800 dark:text-zinc-200"
                        >
                          {s.skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {report.ml_insights?.objective_checks && (
                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <div className="p-3 rounded-lg bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727]">
                      <p className="caption-5 text-zinc-500">Word count</p>
                      <p className="title-3 font-mono">
                        {report.ml_insights.objective_checks.word_count}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-white dark:bg-[#181818] border border-zinc-200 dark:border-[#272727]">
                      <p className="caption-5 text-zinc-500">Metrics found</p>
                      <p className="title-3 font-mono">
                        {report.ml_insights.objective_checks.quantified_metrics_found}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Resume Score, Dynamic ATS Card, Accordions & Checklist */}
          <div className="space-y-4">
            {/* 1. Resume Score Card + RingChart + Category Pills */}
            <div className="style-clay rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="heading-5 text-zinc-950 dark:text-white">Your resume score</h2>
                <p className="body-6 text-zinc-600 dark:text-zinc-400 mt-1">
                  {report.score_explanation}
                </p>
              </div>

              <div className="bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] rounded-xl p-4">
                <ScoreRingChart
                  categoryScores={report.category_scores}
                  overallScore={report.overall_readiness_score}
                />
              </div>

              {report.category_scores?.length > 0 && (
                <div className="space-y-2">
                  {report.category_scores.map((cat, idx) => {
                    const val = cat.score_or_null;
                    const isStrong = val !== null && val >= 75;
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="title-4 text-zinc-900 dark:text-white truncate">
                            {cat.category}
                          </span>
                          <span
                            className={`caption-3 px-2 py-0.5 rounded-md ${
                              val === null
                                ? "bg-zinc-200 text-zinc-700 dark:bg-[#272727] dark:text-zinc-300"
                                : isStrong
                                ? "bg-emerald-100 text-emerald-800 dark:bg-[#272727] dark:text-emerald-400"
                                : "bg-amber-100 text-amber-800 dark:bg-[#272727] dark:text-amber-400"
                            }`}
                          >
                            {val === null ? "Unrated" : isStrong ? "Strong" : "Needs work"}
                          </span>
                        </div>
                        <span className="title-4 font-mono text-zinc-950 dark:text-white shrink-0">
                          {val !== null ? `${val}/100` : "N/A"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Dynamic Color ATS Score Card (Figma Image 5) */}
            <div className={`border rounded-2xl p-5 space-y-3 ${atsTier.box}`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${atsTier.iconBg}`}>
                  <AtsIcon size={20} weight="fill" />
                </div>
                <div>
                  <h3 className="title-2 text-zinc-950 dark:text-white">
                    ATS readability {atsScore ? `· ${atsScore}/100` : ""}
                  </h3>
                  <p className="caption-4 text-zinc-600 dark:text-zinc-400">
                    How reliably employer tracking systems can extract your text
                  </p>
                </div>
              </div>

              {report.ats_readability && (
                <div className="space-y-2 body-6 text-zinc-700 dark:text-zinc-300">
                  <p>{report.ats_readability.assessment}</p>
                  {report.ats_readability.improvements?.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {report.ats_readability.improvements.map((imp, idx) => (
                        <li key={idx} className="flex items-start gap-2 caption-2">
                          <ShieldCheck size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {report.ats_readability.limitations && (
                    <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                      {report.ats_readability.limitations}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 3. Accordion: Content, Strengths & Objective ML Signals */}
            <AccordionSection
              title="Content, strengths and ML signals"
              badge={report.strengths?.length ? `${report.strengths.length} strengths` : null}
              badgeTone="good"
              defaultOpen={true}
            >
              {report.strengths?.length > 0 && (
                <div className="space-y-2">
                  {report.strengths.map((str, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-emerald-50/70 dark:bg-[#1F1F1F] border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-2.5 body-6 text-emerald-900 dark:text-emerald-300"
                    >
                      <CheckCircle size={18} weight="fill" className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              )}

              {report.ml_insights?.ml_role_ranking?.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="caption-3 text-zinc-500 dark:text-zinc-400">
                    {report.ml_insights.algorithm} · Top role fits
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {report.ml_insights.ml_role_ranking.map((role) => (
                      <div
                        key={role.family}
                        className="p-3 rounded-lg bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] flex items-center justify-between caption-1"
                      >
                        <span className="truncate">{role.family}</span>
                        <span className="font-mono text-blue-600 dark:text-blue-400 ml-2">
                          {role.similarity_pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.ml_insights?.ml_jd_match && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] space-y-1.5 caption-2">
                  <div className="flex items-center justify-between">
                    <span className="title-4">Job description cosine match</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {report.ml_insights.ml_jd_match.cosine_similarity_pct}%
                    </span>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    <strong>Matched terms:</strong>{" "}
                    {report.ml_insights.ml_jd_match.matched_keywords.join(", ") || "None"}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    <strong>Missing terms:</strong>{" "}
                    {report.ml_insights.ml_jd_match.missing_keywords.join(", ") || "None"}
                  </p>
                </div>
              )}
            </AccordionSection>

            {/* 4. Accordion: Interactive Writing & Structure Issues */}
            {report.issues?.length > 0 && (
              <AccordionSection
                title="Tone, writing and improvement plan"
                badge={`${report.issues.length} suggestions`}
                badgeTone="warn"
                defaultOpen={true}
              >
                <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                  Apply, edit, or dismiss suggestions before downloading your revised DOCX.
                </p>

                <div className="space-y-3">
                  {report.issues.map((issue, idx) => {
                    const state = issueStates[idx];
                    const isDismissed = state?.status === "dismissed";
                    const isApplied = state?.status === "applied";
                    const displaySuggestion = state?.text ?? issue.suggested_text;

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border space-y-2 transition-opacity duration-300 ${
                          isDismissed
                            ? "opacity-50 bg-zinc-50 dark:bg-[#1F1F1F] border-zinc-200 dark:border-[#272727]"
                            : isApplied
                            ? "bg-emerald-50/70 dark:bg-[#1F1F1F] border-emerald-300 dark:border-emerald-800"
                            : "bg-amber-50/50 dark:bg-[#1F1F1F] border-amber-200 dark:border-[#272727]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="caption-3 text-amber-800 dark:text-amber-400">
                            [{issue.priority}] {issue.section} · {issue.category}
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStatus(idx, "applied")}
                              className={`touch-target inline-flex items-center gap-1 px-3 py-1.5 rounded-lg caption-3 ${
                                isApplied
                                  ? "bg-emerald-700 text-white"
                                  : "bg-[var(--sp-surface)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)]"
                              }`}
                            >
                              <Check size={13} weight="bold" />
                              {isApplied ? "Applied" : "Apply"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingIdx(idx);
                                setDraftText(displaySuggestion);
                              }}
                              className="touch-target inline-flex items-center gap-1 px-3 py-1.5 rounded-lg caption-3 bg-[var(--sp-surface)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:bg-[var(--sp-surface-muted)]"
                            >
                              <PencilSimple size={13} />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatus(idx, "dismissed")}
                              className="touch-target inline-flex items-center gap-1 px-3 py-1.5 rounded-lg caption-3 bg-[var(--sp-surface)] border border-[var(--sp-border)] text-[var(--sp-text)] hover:text-red-600"
                            >
                              <X size={13} />
                              Dismiss
                            </button>
                          </div>
                        </div>

                        <p className="body-6 text-rose-700 dark:text-rose-400 line-through">
                          {issue.original_text}
                        </p>

                        {editingIdx === idx ? (
                          <div className="space-y-2">
                            <textarea
                              rows={2}
                              value={draftText}
                              onChange={(e) => setDraftText(e.target.value)}
                              className="w-full border border-zinc-300 dark:border-[#272727] bg-white dark:bg-[#181818] rounded-lg p-2 body-6"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  handleStatus(idx, "applied", draftText);
                                  setEditingIdx(null);
                                }}
                                className="px-3 py-1 bg-blue-600 text-white rounded-md caption-3"
                              >
                                Save and apply
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingIdx(null)}
                                className="px-3 py-1 border border-zinc-200 dark:border-[#272727] rounded-md caption-3"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="body-5 text-emerald-800 dark:text-emerald-400">
                            Suggested: {displaySuggestion}
                          </p>
                        )}

                        <p className="caption-2 text-zinc-600 dark:text-zinc-400">
                          {issue.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </AccordionSection>
            )}

            {/* 5. Accordion: Role Families & Job Description Match */}
            {(report.job_family_recommendations?.length > 0 || report.job_description_match) && (
              <AccordionSection
                title="Role recommendations and job match"
                badge={
                  report.job_family_recommendations?.length
                    ? `${report.job_family_recommendations.length} roles`
                    : null
                }
                defaultOpen={false}
              >
                {report.job_family_recommendations?.length > 0 && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {report.job_family_recommendations.map((job, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] space-y-1 caption-2"
                      >
                        <p className="title-4 text-zinc-950 dark:text-white">
                          {job.family} ({job.confidence})
                        </p>
                        <p className="text-zinc-600 dark:text-zinc-400">
                          Roles: {job.example_roles?.join(", ")}
                        </p>
                        <p className="text-zinc-600 dark:text-zinc-400">
                          Next step: {job.next_step}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {report.job_description_match && (
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] space-y-1.5 caption-2">
                    <p>
                      <strong>Matched:</strong>{" "}
                      {report.job_description_match.matched_requirements?.join(", ") || "None"}
                    </p>
                    <p>
                      <strong>Partial:</strong>{" "}
                      {report.job_description_match.partial_matches?.join(", ") || "None"}
                    </p>
                    <p>
                      <strong>Missing:</strong>{" "}
                      {report.job_description_match.not_found_or_unclear?.join(", ") || "None"}
                    </p>
                  </div>
                )}
              </AccordionSection>
            )}

            {/* 6. Accordion: Resume Improvement Checklist (Figma Image 3) */}
            {report.top_five_actions?.length > 0 && (
              <AccordionSection
                title="Resume improvement checklist"
                badge={`${Object.values(checklistDone).filter(Boolean).length}/${report.top_five_actions.length} done`}
                defaultOpen={true}
              >
                <div className="space-y-2">
                  {report.top_five_actions.map((item, idx) => {
                    const checked = !!checklistDone[idx];
                    return (
                      <label
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] cursor-pointer hover:bg-zinc-100 dark:hover:bg-[#272727] transition-colors duration-200"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setChecklistDone((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="mt-1 rounded border-zinc-300"
                        />
                        <div className={checked ? "opacity-60 line-through" : ""}>
                          <p className="body-5 text-zinc-900 dark:text-white">
                            [{item.priority}] {item.action}
                          </p>
                          <p className="caption-5 text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {item.reason}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </AccordionSection>
            )}

            {report.disclaimer && (
              <p className="caption-5 text-zinc-500 dark:text-zinc-400 px-1">
                {report.disclaimer}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
