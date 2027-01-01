import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  ChartDonut,
  ClockCounterClockwise,
  FileText,
  House,
  Lightning,
  Trash,
  ArrowSquareOut,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import { API_BASE_URL, formatApiError, wakeBackend } from "./lib/api";
import AppShell from "./components/AppShell";
import { SidebarFooter } from "./components/Sidebar";
import ReportDashboard from "./components/ReportDashboard";
import JobsPortal from "./components/JobsPortal";
import HomeView from "./components/HomeView";
import ResumeDropzone from "./components/ResumeDropzone";
import AnalysisProgress from "./components/AnalysisProgress";
import AppBackground from "./components/AppBackground";
import AuthPage from "./components/AuthPage";
import ReviewTemplatePreview from "./components/ReviewTemplatePreview";

const BASE_EASE = [0.22, 1, 0.36, 1];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const DOMAINS = [
  "Software / IT",
  "Data & Analytics",
  "Cybersecurity",
  "Design / UI-UX",
  "Marketing & Content",
  "Sales & Business Dev",
  "Finance & Operations",
  "HR & Recruitment",
  "Business & Product (Hybrid)",
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [returnTab, setReturnTab] = useState("home");
  const [theme, setTheme] = useState("light");

  // Single-container Resume Upload (Device + Google Drive + Photo/PDF/DOCX)
  const [sourceMode, setSourceMode] = useState("device");
  const [file, setFile] = useState(null);
  const [driveUrl, setDriveUrl] = useState("");
  const [filePreviewUrl, setFilePreviewUrl] = useState("");
  const [filePreviewType, setFilePreviewType] = useState("");

  // Optional Domain & Job Description fields
  const [domain, setDomain] = useState("Software / IT");
  const [careerStage, setCareerStage] = useState("Fresher / Student");
  const [targetRole, setTargetRole] = useState("");
  const [locationPreference, setLocationPreference] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Entry / 0–1 yrs");
  const [jobDescription, setJobDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [activeFileName, setActiveFileName] = useState("");

  // Supabase User & History State
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [saveConsent, setSaveConsent] = useState(true);
  const [authNotice, setAuthNotice] = useState("");
  const [authInitialMode, setAuthInitialMode] = useState("login");

  const isLoggedIn = !!user;
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const userEmail = user?.email || "";

  // Sync both class="dark" and data-theme="dark" on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Pre-warm Render backend when app opens so /analyze and /jobs respond faster
  useEffect(() => {
    wakeBackend();
  }, []);

  // Create object URL for live PDF or Photo preview in Resume Review Dashboard
  useEffect(() => {
    if (file && (file.name.toLowerCase().endsWith(".pdf") || file.type?.startsWith("image/"))) {
      const url = URL.createObjectURL(file);
      setFilePreviewUrl(url);
      setFilePreviewType(file.type?.startsWith("image/") ? "image" : "pdf");
      return () => URL.revokeObjectURL(url);
    }
    setFilePreviewUrl("");
    setFilePreviewType("");
  }, [file]);

  // Listen to Supabase Auth session & handle OAuth callback errors cleanly
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthErrDesc =
      searchParams.get("error_description") || hashParams.get("error_description");
    if (oauthErrDesc) {
      setAuthNotice(oauthErrDesc);
      setActiveTab("auth");
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "PASSWORD_RECOVERY") {
        setAuthNotice("");
        setAuthInitialMode("forgot-reset");
        setActiveTab("auth");
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Load user's saved analyses from Supabase when logged in
  useEffect(() => {
    if (!user || !isSupabaseConfigured) {
      setHistory([]);
      return;
    }
    fetchUserHistory(user.id);
  }, [user]);

  const fetchUserHistory = async (userId) => {
    if (!isSupabaseConfigured) return;
    const { data, error: dbError } = await supabase
      .from("analyses")
      .select("id, file_name, target_role, overall_score, report_json, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!dbError && data) {
      setHistory(
        data.map((row) => ({
          id: row.id,
          fileName: row.file_name,
          targetRole: row.target_role || "General",
          score: row.overall_score,
          date: new Date(row.created_at).toLocaleString(),
          report: row.report_json,
        }))
      );
    }
  };

  const saveAnalysisToSupabase = async (analysisReport, fileName) => {
    if (!user || !saveConsent || !isSupabaseConfigured) return;
    const { data, error: insertError } = await supabase
      .from("analyses")
      .insert({
        user_id: user.id,
        file_name: fileName,
        target_role: targetRole || domain || "General",
        career_stage: careerStage,
        overall_score: analysisReport.overall_readiness_score,
        report_json: analysisReport,
      })
      .select()
      .single();

    if (!insertError && data) {
      setHistory((prev) => [
        {
          id: data.id,
          fileName: data.file_name,
          targetRole: data.target_role,
          score: data.overall_score,
          date: new Date(data.created_at).toLocaleString(),
          report: data.report_json,
        },
        ...prev,
      ]);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const usingDrive = sourceMode === "drive";

    if (!usingDrive && !file) {
      setError("Please upload a PDF, DOCX, or resume photo.");
      return;
    }
    if (!usingDrive && file && file.size > MAX_FILE_BYTES) {
      setError("File exceeds 5MB limit. Please choose a smaller file.");
      return;
    }
    if (usingDrive && !driveUrl.trim()) {
      setError("Please paste a valid Google Drive link.");
      return;
    }

    setError("");
    setAuthNotice("");
    setLoading(true);
    setReport(null);

    const formData = new FormData();
    if (usingDrive) {
      formData.append("drive_url", driveUrl.trim());
    } else {
      formData.append("file", file);
    }
    formData.append("career_stage", careerStage);
    formData.append("experience_level", experienceLevel);
    formData.append("target_role", targetRole || domain);
    if (locationPreference) formData.append("location_preference", locationPreference);
    if (jobDescription) formData.append("job_description", jobDescription);

    const labelName = usingDrive ? "Google Drive Resume" : file.name;

    try {
      const res = await fetch(`${API_BASE_URL}/analyze`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");

      setReport(data);
      setActiveFileName(labelName);
      await saveAnalysisToSupabase(data, labelName);
    } catch (err) {
      setError(formatApiError(err, "Resume analysis failed."));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    try {
      const res = await fetch(`${API_BASE_URL}/export-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      if (!res.ok) throw new Error("PDF export failed.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "skilscop-pulseai-report.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, "PDF export failed."));
    }
  };

  const handleDownloadDocx = async (approvedEdits) => {
    if (!report) return;
    try {
      const res = await fetch(`${API_BASE_URL}/export-docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: report.resume_summary || report.score_explanation,
          skills: (report.skills_found || []).map((s) => s.skill),
          approved_edits: approvedEdits,
        }),
      });
      if (!res.ok) throw new Error("DOCX export failed.");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "skilscop-pulseai-revised-notes.docx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, "DOCX export failed."));
    }
  };

  const openAuthWindow = (notice = "", nextTab = activeTab) => {
    setReturnTab(nextTab === "auth" ? "home" : nextTab);
    setAuthNotice(notice);
    setActiveTab("auth");
  };

  const handleTabChange = (tabId) => {
    setAuthNotice("");
    if (tabId === "dashboard") {
      if (!isLoggedIn) {
        openAuthWindow("Please log in to open your Resume Review Dashboard.", "dashboard");
        return;
      }
      if (!report) {
        setAuthNotice("Please analyze a resume first to open the Dashboard.");
        setActiveTab("analyze");
        return;
      }
    }
    if (tabId === "history" && !isLoggedIn) {
      openAuthWindow("Please log in to view your saved analysis history.", "history");
      return;
    }
    setActiveTab(tabId);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAuthNotice("");
    if (activeTab === "dashboard" || activeTab === "history") {
      setActiveTab("home");
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    const { error: delErr } = await supabase.from("analyses").delete().eq("id", id);
    if (!delErr) {
      setHistory((prev) => prev.filter((h) => h.id !== id));
    }
  };

  const handleClearAllHistory = async () => {
    if (!user) return;
    const { error: delErr } = await supabase
      .from("analyses")
      .delete()
      .eq("user_id", user.id);
    if (!delErr) {
      setHistory([]);
    }
  };

  const navItems = [
    {
      id: "home",
      label: "Home",
      shortLabel: "Home",
      icon: House,
      active: activeTab === "home",
      onClick: () => handleTabChange("home"),
    },
    {
      id: "analyze",
      label: "Analyze resume",
      shortLabel: "Analyze",
      icon: FileText,
      active: activeTab === "analyze",
      onClick: () => handleTabChange("analyze"),
    },
    {
      id: "jobs",
      label: "Live job match",
      shortLabel: "Jobs",
      icon: Briefcase,
      active: activeTab === "jobs",
      onClick: () => handleTabChange("jobs"),
    },
    {
      id: "dashboard",
      label: "Dashboard",
      shortLabel: "Report",
      icon: ChartDonut,
      active: activeTab === "dashboard",
      badge: report ? "Ready" : null,
      locked: !isLoggedIn,
      onClick: () => handleTabChange("dashboard"),
    },
    {
      id: "history",
      label: "My history",
      shortLabel: "History",
      icon: ClockCounterClockwise,
      active: activeTab === "history",
      badge: isLoggedIn && history.length > 0 ? String(history.length) : null,
      locked: !isLoggedIn,
      onClick: () => handleTabChange("history"),
    },
  ];

  const mainContent = (
    <div className="max-w-5xl mx-auto space-y-6">
      {authNotice && activeTab !== "auth" && (
        <div
          role="status"
          className="p-4 bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-xl caption-1"
        >
          {authNotice}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* DEDICATED AUTH WINDOW */}
        {activeTab === "auth" && (
          <AuthPage
            key="auth"
            theme={theme}
            onToggleTheme={handleToggleTheme}
            initialError={authNotice}
            initialMode={authInitialMode}
            onBack={() => {
              setAuthNotice("");
              setAuthInitialMode("login");
              setActiveTab(returnTab === "dashboard" && !report ? "analyze" : returnTab);
            }}
            onAuthSuccess={() => {
              setAuthNotice("");
              setAuthInitialMode("login");
              setActiveTab(
                returnTab === "dashboard" && !report ? "analyze" : returnTab
              );
            }}
          />
        )}

            {/* TAB 0: HOME LANDING PAGE */}
            {activeTab === "home" && (
              <HomeView
                key="home"
                theme={theme}
                onStartAnalyze={() => setActiveTab("analyze")}
                onExploreJobs={() => setActiveTab("jobs")}
              />
            )}

            {/* TAB 1: ANALYZE RESUME (Single Box + Template Preview Below) */}
            {activeTab === "analyze" && (
              <motion.div
                key="analyze"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: BASE_EASE }}
                className="space-y-8"
              >
                <div>
                  <h2 className="heading-4 text-[var(--sp-text)]">
                    {isLoggedIn ? `Hello, ${userName}` : "Analyze your resume"}
                  </h2>
                  <p className="body-6 text-[var(--sp-text-muted)] mt-1">
                    Upload your CV from your device or Google Drive (PDF, DOCX, or photo) for fast, explainable feedback.
                  </p>
                </div>

                {/* Single Upload & Analyze Container */}
                <form
                  onSubmit={handleSubmit}
                  className="style-spatial p-6 md:p-8 rounded-2xl space-y-5"
                >
                  <ResumeDropzone
                    file={file}
                    onFileSelect={(chosen) => {
                      setFile(chosen);
                      setError("");
                    }}
                    driveUrl={driveUrl}
                    onDriveUrlChange={(val) => {
                      setDriveUrl(val);
                      setError("");
                    }}
                    sourceMode={sourceMode}
                    onSourceModeChange={(mode) => {
                      setSourceMode(mode);
                      setError("");
                    }}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block caption-1 mb-1">Domain / field (optional)</label>
                      <select
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="style-neu-input w-full rounded-lg p-2.5 body-6"
                      >
                        {DOMAINS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block caption-1 mb-1">Career stage (optional)</label>
                      <select
                        value={careerStage}
                        onChange={(e) => setCareerStage(e.target.value)}
                        className="style-neu-input w-full rounded-lg p-2.5 body-6"
                      >
                        <option>Fresher / Student</option>
                        <option>Graduate / Postgraduate</option>
                        <option>Experienced Professional</option>
                        <option>Career Changer</option>
                        <option>Return-to-Work Candidate</option>
                      </select>
                    </div>

                    <div>
                      <label className="block caption-1 mb-1">Experience level (optional)</label>
                      <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        className="style-neu-input w-full rounded-lg p-2.5 body-6"
                      >
                        <option>Entry / 0–1 yrs</option>
                        <option>Junior / 1–3 yrs</option>
                        <option>Mid-Level / 3–6 yrs</option>
                        <option>Senior / 6+ yrs</option>
                      </select>
                    </div>

                    <div>
                      <label className="block caption-1 mb-1">Target role (optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Junior Data Analyst"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="style-neu-input w-full rounded-lg p-2.5 body-6"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block caption-1 mb-1">Location preference (optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Remote, New Delhi, Bangalore"
                        value={locationPreference}
                        onChange={(e) => setLocationPreference(e.target.value)}
                        className="style-neu-input w-full rounded-lg p-2.5 body-6"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block caption-1 mb-1">
                      Target job description (optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Paste a job description to compare required skills and keywords..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="style-neu-input w-full rounded-lg p-2.5 body-6"
                    />
                  </div>

                  {isLoggedIn && (
                    <label className="flex items-center gap-2.5 min-h-[44px] caption-4 text-[var(--sp-text)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveConsent}
                        onChange={(e) => setSaveConsent(e.target.checked)}
                        className="w-4 h-4 rounded border-[var(--sp-border)]"
                      />
                      <span>
                        Save this analysis report privately under {userEmail} (raw file is never saved).
                      </span>
                    </label>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] caption-4 text-[var(--sp-text-muted)] py-2.5 px-4 rounded-xl">
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={16} weight="fill" className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                      Files are processed temporarily and never logged.
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-semibold">
                      <Lightning size={15} weight="fill" />
                      About 2 min analysis
                    </span>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 caption-1"
                    >
                      {error}
                    </div>
                  )}

                  <motion.button
                    whileHover={{ scale: loading ? 1 : 1.01 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="style-skeuo-btn w-full min-h-[48px] bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white py-2.5 px-4 rounded-xl button-md transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <Sparkle size={18} weight="fill" />
                    <span>{loading ? "Analyzing your resume..." : "Analyze resume"}</span>
                  </motion.button>
                </form>

                {/* Animated Multi-Step Progress Loader */}
                {loading && <AnalysisProgress />}

                {/* Real Result Summary Card */}
                {!loading && report && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: BASE_EASE }}
                    className="style-brutal bg-white dark:bg-[#181818] p-6 rounded-xl space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="heading-5 text-zinc-950 dark:text-white">
                          Analysis complete
                        </h3>
                        <p className="body-6 text-zinc-600 dark:text-zinc-400 mt-1">
                          {report.score_explanation}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="heading-4 font-mono text-blue-600 dark:text-blue-400">
                          {report.overall_readiness_score !== null
                            ? `${report.overall_readiness_score}/100`
                            : "N/A"}
                        </span>
                        <p className="caption-5 text-zinc-500">Guidance score</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleTabChange("dashboard")}
                        className="style-skeuo-btn w-full min-h-[48px] bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white py-2.5 px-4 rounded-xl button-md transition-colors duration-200"
                      >
                        {isLoggedIn
                          ? "Open full resume review dashboard"
                          : "Log in to open resume review dashboard"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("jobs")}
                        className="w-full min-h-[48px] border border-[var(--sp-border)] bg-[var(--sp-surface-muted)] text-[var(--sp-text)] py-2.5 px-4 rounded-xl button-md hover:bg-[var(--sp-surface)] transition-colors duration-200"
                      >
                        Find matching live jobs →
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Bottom Template Preview showing how the Review Dashboard will look */}
                <ReviewTemplatePreview />
              </motion.div>
            )}

            {/* TAB 2: JOB PREFERENCES & LIVE JOBS */}
            {activeTab === "jobs" && (
              <motion.div
                key="jobs"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: BASE_EASE }}
              >
                <JobsPortal
                  careerStage={careerStage}
                  setCareerStage={setCareerStage}
                  targetRole={targetRole}
                  setTargetRole={setTargetRole}
                  locationPreference={locationPreference}
                  setLocationPreference={setLocationPreference}
                  report={report}
                />
              </motion.div>
            )}

            {/* TAB 3: MY HISTORY */}
            {activeTab === "history" && isLoggedIn && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: BASE_EASE }}
                className="style-clay p-6 rounded-2xl space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="heading-5 text-[var(--sp-text)]">My analysis history</h3>
                    <p className="caption-5 text-[var(--sp-text-muted)]">
                      Stored privately under {userEmail}
                    </p>
                  </div>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllHistory}
                      className="touch-target px-3 py-2 rounded-xl caption-3 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      Delete all history
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="body-6 text-[var(--sp-text-muted)] py-6 text-center">
                    No saved analyses yet. Analyze a resume while logged in to save it here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {history.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04, ease: BASE_EASE }}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[var(--sp-surface-muted)] rounded-xl border border-[var(--sp-border)]"
                      >
                        <div className="min-w-0">
                          <p className="title-4 text-[var(--sp-text)] truncate">{item.fileName}</p>
                          <p className="caption-5 text-[var(--sp-text-muted)]">
                            {item.date} · Target: {item.targetRole}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="title-4 font-mono text-[var(--sp-accent-text)]">
                            {item.score !== null ? `${item.score}/100` : "N/A"}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setReport(item.report);
                              setActiveFileName(item.fileName);
                              setTargetRole(item.targetRole);
                              setActiveTab("dashboard");
                            }}
                            className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--sp-accent)] text-white rounded-xl caption-3 hover:bg-[var(--sp-accent-hover)]"
                          >
                            <ArrowSquareOut size={14} />
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            aria-label={`Delete ${item.fileName}`}
                            className="touch-target w-11 h-11 inline-flex items-center justify-center rounded-xl text-[var(--sp-text-muted)] hover:text-red-600 hover:bg-[var(--sp-surface)]"
                            title="Delete"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="relative min-h-screen text-zinc-900 dark:text-zinc-100 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <AppBackground />

      {activeTab === "auth" ? (
        <main className="main">{mainContent}</main>
      ) : (
        <AppShell
          items={navItems}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onBrandClick={() => handleTabChange("home")}
          footer={
            <SidebarFooter
              isLoggedIn={isLoggedIn}
              userName={userName}
              userEmail={userEmail}
              onOpenAuth={() => openAuthWindow("", activeTab)}
              onLogout={handleLogout}
              history={history}
              onOpenHistoryReport={(item) => {
                setReport(item.report);
                setActiveFileName(item.fileName);
                setTargetRole(item.targetRole);
                setActiveTab("dashboard");
              }}
              setActiveTab={handleTabChange}
              theme={theme}
              onToggleTheme={handleToggleTheme}
            />
          }
        >
          {mainContent}
        </AppShell>
      )}

      {/* FULL REPORT DASHBOARD MODAL */}
      <AnimatePresence>
        {activeTab === "dashboard" && isLoggedIn && report && (
          <ReportDashboard
            report={report}
            fileName={activeFileName || file?.name}
            filePreviewUrl={filePreviewUrl}
            filePreviewType={filePreviewType}
            targetRole={targetRole || domain}
            onClose={() => setActiveTab("analyze")}
            onDownloadPdf={handleDownloadPdf}
            onDownloadDocx={handleDownloadDocx}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
