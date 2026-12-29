import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Lightning,
  List,
  Moon,
  Sun,
  Trash,
  ArrowSquareOut,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { supabase } from "./lib/supabase";
import Sidebar from "./components/Sidebar";
import BrandLogo from "./components/BrandLogo";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const isLoggedIn = !!user;
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const userEmail = user?.email || "";

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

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

  // Listen to Supabase Auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Load user's saved analyses from Supabase when logged in
  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    fetchUserHistory(user.id);
  }, [user]);

  const fetchUserHistory = async (userId) => {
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
    if (!user || !saveConsent) return;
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
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");

      setReport(data);
      setActiveFileName(labelName);
      await saveAnalysisToSupabase(data, labelName);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    const res = await fetch("http://localhost:8000/export-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skilscop-pulseai-report.pdf";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDownloadDocx = async (approvedEdits) => {
    if (!report) return;
    const res = await fetch("http://localhost:8000/export-docx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: report.resume_summary || report.score_explanation,
        skills: (report.skills_found || []).map((s) => s.skill),
        approved_edits: approvedEdits,
      }),
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skilscop-pulseai-revised-notes.docx";
    a.click();
    window.URL.revokeObjectURL(url);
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

  return (
    <div className="relative min-h-screen text-zinc-900 dark:text-zinc-100 flex transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <AppBackground />

      {activeTab !== "auth" && (
        <>
          {/* Desktop Persistent Sidebar */}
          <div className="hidden lg:block relative z-20 shrink-0">
            <Sidebar
              activeTab={activeTab}
              setActiveTab={handleTabChange}
              isLoggedIn={isLoggedIn}
              userName={userName}
              userEmail={userEmail}
              onOpenAuth={() => openAuthWindow("", activeTab)}
              onLogout={handleLogout}
              hasReport={!!report}
              history={history}
              historyCount={history.length}
              onOpenHistoryReport={(item) => {
                setReport(item.report);
                setActiveFileName(item.fileName);
                setTargetRole(item.targetRole);
                setActiveTab("dashboard");
              }}
              theme={theme}
              onToggleTheme={handleToggleTheme}
            />
          </div>

          {/* Mobile & Tablet Slide-Over Sidebar Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="lg:hidden fixed inset-0 z-50 flex">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                />
                <motion.div
                  initial={{ x: -272 }}
                  animate={{ x: 0 }}
                  exit={{ x: -272 }}
                  transition={{ duration: 0.3, ease: BASE_EASE }}
                  className="relative z-10 h-full"
                >
                  <Sidebar
                    activeTab={activeTab}
                    setActiveTab={handleTabChange}
                    isLoggedIn={isLoggedIn}
                    userName={userName}
                    userEmail={userEmail}
                    onOpenAuth={() => {
                      setMobileMenuOpen(false);
                      openAuthWindow("", activeTab);
                    }}
                    onLogout={handleLogout}
                    hasReport={!!report}
                    history={history}
                    historyCount={history.length}
                    onOpenHistoryReport={(item) => {
                      setMobileMenuOpen(false);
                      setReport(item.report);
                      setActiveFileName(item.fileName);
                      setTargetRole(item.targetRole);
                      setActiveTab("dashboard");
                    }}
                    theme={theme}
                    onToggleTheme={handleToggleTheme}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                  />
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 min-w-0 p-4 sm:p-6 lg:p-10 overflow-x-hidden">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Mobile & Tablet Top Bar */}
          {activeTab !== "auth" && (
            <div className="style-glass lg:hidden flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] text-zinc-800 dark:text-zinc-200"
                >
                  <List size={18} weight="bold" />
                </button>
                <div className="flex items-center gap-2 min-w-0">
                  <BrandLogo size={28} />
                  <span className="title-4 text-zinc-950 dark:text-white truncate">
                    SkilScop PulseAI
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] text-zinc-700 dark:text-zinc-200 shrink-0"
              >
                {theme === "dark" ? (
                  <Moon size={16} weight="fill" className="text-blue-400" />
                ) : (
                  <Sun size={16} weight="fill" className="text-amber-500" />
                )}
              </button>
            </div>
          )}
          {authNotice && activeTab !== "auth" && (
            <div className="p-4 bg-amber-50 dark:bg-[#1F1F1F] border border-amber-200 dark:border-[#272727] text-amber-800 dark:text-amber-300 rounded-xl caption-1">
              {authNotice}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* DEDICATED AUTH WINDOW */}
            {activeTab === "auth" && (
              <AuthPage
                key="auth"
                theme={theme}
                initialError={authNotice}
                onBack={() => {
                  setAuthNotice("");
                  setActiveTab(returnTab === "dashboard" && !report ? "analyze" : returnTab);
                }}
                onAuthSuccess={() => {
                  setAuthNotice("");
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
                  <h2 className="heading-4 text-zinc-950 dark:text-white">
                    {isLoggedIn ? `Hello, ${userName}` : "Analyze your resume"}
                  </h2>
                  <p className="body-6 text-zinc-600 dark:text-zinc-400">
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
                    <label className="flex items-center gap-2 caption-4 text-zinc-600 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveConsent}
                        onChange={(e) => setSaveConsent(e.target.checked)}
                        className="rounded border-zinc-300"
                      />
                      <span>
                        Save this analysis report privately under {userEmail} (raw file is never saved).
                      </span>
                    </label>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-zinc-50 dark:bg-[#1F1F1F] border border-zinc-200 dark:border-[#272727] caption-4 text-zinc-600 dark:text-zinc-300 py-2.5 px-4 rounded-xl">
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={16} weight="fill" className="text-emerald-600 shrink-0" />
                      Files are processed temporarily and never logged.
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                      <Lightning size={15} weight="fill" />
                      About 2 min analysis
                    </span>
                  </div>

                  {error && (
                    <p className="caption-1 text-red-600 dark:text-red-400">{error}</p>
                  )}

                  <motion.button
                    whileHover={{ scale: loading ? 1 : 1.01 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="style-skeuo-btn w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-3 rounded-lg button-md disabled:opacity-50 transition-colors duration-300 flex items-center justify-center gap-2"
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
                        className="style-skeuo-btn w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-3 rounded-lg button-md transition-colors duration-300"
                      >
                        {isLoggedIn
                          ? "Open full resume review dashboard"
                          : "Log in to open resume review dashboard"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("jobs")}
                        className="w-full border border-zinc-200 dark:border-[#272727] bg-zinc-50 dark:bg-[#1F1F1F] py-2.5 px-3 rounded-lg button-md hover:bg-zinc-100 dark:hover:bg-[#272727] transition-colors duration-300"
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
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="heading-5">My analysis history</h3>
                    <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                      Stored privately under {userEmail}
                    </p>
                  </div>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllHistory}
                      className="caption-3 text-red-600 dark:text-red-400 hover:underline"
                    >
                      Delete all history
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="body-6 text-zinc-500 py-6 text-center">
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
                        className="flex flex-wrap items-center justify-between gap-4 p-4 bg-zinc-50 dark:bg-[#1F1F1F] rounded-xl border border-zinc-200 dark:border-[#272727]"
                      >
                        <div>
                          <p className="title-4">{item.fileName}</p>
                          <p className="caption-5 text-zinc-500 dark:text-zinc-400">
                            {item.date} · Target: {item.targetRole}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="title-4 font-mono text-blue-600 dark:text-blue-400">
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
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg caption-3 hover:bg-blue-700"
                          >
                            <ArrowSquareOut size={14} />
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-600"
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
      </main>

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
