import { useState } from "react";
import { Check, X, Pencil } from "lucide-react";
import ScoreRingChart from "./ScoreRingChart";

export default function ReportDashboard({
  report,
  onClose,
  onDownloadPdf,
  onDownloadDocx,
}) {
  const [issueStates, setIssueStates] = useState({});
  const [editingIdx, setEditingIdx] = useState(null);
  const [draftText, setDraftText] = useState("");

  const handleStatus = (idx, status, customText) => {
    setIssueStates((prev) => ({
      ...prev,
      [idx]: {
        status,
        text: customText ?? prev[idx]?.text ?? report.issues[idx].suggested_text,
      },
    }));
  };

  const approvedEdits = (report.issues || [])
    .map((issue, idx) => ({
      ...issue,
      state: issueStates[idx],
    }))
    .filter((item) => item.state?.status === "applied")
    .map((item) => ({
      section: item.section,
      priority: item.priority,
      original_text: item.original_text,
      suggested_text: item.state.text,
    }));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm overflow-y-auto p-4 md:p-8">
      <div className="max-w-5xl mx-auto bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold">SkilScop-PulseAI — Full Report Dashboard</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{report.score_explanation}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onDownloadDocx(approvedEdits)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700"
            >
              Download Revised DOCX ({approvedEdits.length} Applied)
            </button>
            <button
              onClick={onDownloadPdf}
              className="bg-slate-800 dark:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-900 dark:hover:bg-blue-700"
            >
              Download PDF Report
            </button>
            <button
              onClick={onClose}
              className="border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>

        {/* Ring Chart + Legend */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <ScoreRingChart
            categoryScores={report.category_scores}
            overallScore={report.overall_readiness_score}
          />
        </div>
        {/* Objective ML & Deterministic Checks (TF-IDF + Cosine Similarity) */}
        {report.ml_insights && (
          <div className="bg-blue-50/50 dark:bg-blue-950/20 p-5 rounded-xl border border-blue-200 dark:border-blue-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Objective ML & ATS Signals
              </h3>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                {report.ml_insights.algorithm}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Word Count</p>
                <p className="font-bold text-base">{report.ml_insights.objective_checks.word_count}</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Contact Info</p>
                <p className="font-bold text-base">
                  {report.ml_insights.objective_checks.has_email ? "Email ✓" : "No Email"} •{" "}
                  {report.ml_insights.objective_checks.has_phone ? "Phone ✓" : "No Phone"}
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Metrics Detected</p>
                <p className="font-bold text-base">{report.ml_insights.objective_checks.quantified_metrics_found}</p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Sections Found</p>
                <p className="font-semibold text-xs mt-0.5">
                  {report.ml_insights.objective_checks.detected_sections.join(", ") || "None"}
                </p>
              </div>
            </div>

            {/* ML Role Ranking */}
            {report.ml_insights.ml_role_ranking?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  TF-IDF Cosine Similarity — Top Role Fits
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {report.ml_insights.ml_role_ranking.map((role) => (
                    <div
                      key={role.family}
                      className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm"
                    >
                      <span className="font-medium">{role.family}</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        {role.similarity_pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ML Job Description Similarity */}
            {report.ml_insights.ml_jd_match && (
              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">ML Job Description Cosine Match</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {report.ml_insights.ml_jd_match.cosine_similarity_pct}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Matched Terms:</strong>{" "}
                  {report.ml_insights.ml_jd_match.matched_keywords.join(", ") || "None"}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong>Missing JD Terms:</strong>{" "}
                  {report.ml_insights.ml_jd_match.missing_keywords.join(", ") || "None"}
                </p>
              </div>
            )}
          </div>
        )}
        
        {/* Top 5 Actions */}
        {report.top_five_actions?.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold">Top Priority Actions</h3>
            <div className="grid gap-3">
              {report.top_five_actions.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-800 text-sm">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">[{item.priority}] </span>
                  <span className="font-medium">{item.action}</span>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Writing & Structure Issues */}
        {report.issues?.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Interactive Improvement Plan</h3>
              <span className="text-xs text-slate-500">
                Approve, edit, or dismiss suggestions before exporting DOCX
              </span>
            </div>

            <div className="grid gap-3">
              {report.issues.map((issue, idx) => {
                const state = issueStates[idx];
                const isDismissed = state?.status === "dismissed";
                const isApplied = state?.status === "applied";
                const displaySuggestion = state?.text ?? issue.suggested_text;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-sm space-y-2 transition ${
                      isDismissed
                        ? "opacity-50 bg-slate-100 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800"
                        : isApplied
                        ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800"
                        : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        [{issue.priority}] {issue.section} — {issue.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStatus(idx, "applied")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                            isApplied
                              ? "bg-emerald-600 text-white"
                              : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-emerald-50"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {isApplied ? "Applied" : "Apply"}
                        </button>
                        <button
                          onClick={() => {
                            setEditingIdx(idx);
                            setDraftText(displaySuggestion);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleStatus(idx, "dismissed")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-red-50 hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                          Dismiss
                        </button>
                      </div>
                    </div>

                    <p className="text-red-600 dark:text-red-400 line-through">{issue.original_text}</p>

                    {editingIdx === idx ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={draftText}
                          onChange={(e) => setDraftText(e.target.value)}
                          className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg p-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              handleStatus(idx, "applied", draftText);
                              setEditingIdx(null);
                            }}
                            className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-semibold"
                          >
                            Save & Apply
                          </button>
                          <button
                            onClick={() => setEditingIdx(null)}
                            className="px-3 py-1 border rounded-md text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Suggested: {displaySuggestion}
                      </p>
                    )}

                    <p className="text-slate-600 dark:text-slate-400">{issue.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Job Family Recommendations */}
        {report.job_family_recommendations?.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold">Recommended Job Families</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {report.job_family_recommendations.map((job, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-800 text-sm">
                  <div className="font-semibold">{job.family} ({job.confidence} Confidence)</div>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">Roles: {job.example_roles?.join(", ")}</p>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">Next Step: {job.next_step}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Job Description Match */}
        {report.job_description_match && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
            <h3 className="text-lg font-bold">Job Description Match</h3>
            <p><strong>Matched:</strong> {report.job_description_match.matched_requirements?.join(", ") || "None"}</p>
            <p><strong>Partial:</strong> {report.job_description_match.partial_matches?.join(", ") || "None"}</p>
            <p><strong>Missing:</strong> {report.job_description_match.not_found_or_unclear?.join(", ") || "None"}</p>
          </div>
        )}

        {report.disclaimer && (
          <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
            {report.disclaimer}
          </p>
        )}
      </div>
    </div>
  );
}