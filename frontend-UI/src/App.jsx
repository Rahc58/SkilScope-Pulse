import { useEffect, useState } from "react";
import {
  UploadCloud,
  Zap,
  Trash2,
  ExternalLink,
  X,
  ShieldCheck,
  Sparkles,
  FileSearch,
  BarChart3,
  Briefcase,
  ArrowRight,
  Users,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import ReportDashboard from "./components/ReportDashboard";
import JobsPortal from "./components/JobsPortal";

const API_URL = "http://localhost:8000";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [theme, setTheme] = useState("light");

  // Resume Upload & PDF-Blueprint Context State
  const [file, setFile] = useState(null);
  const [careerStage, setCareerStage] = useState("Fresher / Student");
  const [targetRole, setTargetRole] = useState("");
  const [locationPreference, setLocationPreference] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Entry / 0–1 yrs");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);

  // Persistent History & Auth State
  const [history, setHistory] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem("skilscop_token") || "");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [saveConsent, setSaveConsent] = useState(true);

  // Auth Modal State
  const [authMode, setAuthMode] = useState("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authInputName, setAuthInputName] = useState("");
  const [authConsent, setAuthConsent] = useState(true);
  const [authFormError, setAuthFormError] = useState("");
  const [authBannerError, setAuthBannerError] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const fetchHistory = async (authToken) => {
    const res = await fetch(`${API_URL}/history`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setHistory(await res.json());
    }
  };

  // Restore session on page refresh
  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Session expired");
        const user = await res.json();
        setUserName(user.name);
        setUserEmail(user.email);
        setSaveConsent(user.save_history_consent);
        setIsLoggedIn(true);
        await fetchHistory(token);
      } catch {
        localStorage.removeItem("skilscop_token");
        setToken("");
        setIsLoggedIn(false);
      }
    })();
  }, [token]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please select a PDF or DOCX file.");
    setError("");
    setAuthBannerError("");
    setLoading(true);
    setReport(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("career_stage", careerStage);
    formData.append("experience_level", experienceLevel);
    if (targetRole) formData.append("target_role", targetRole);
    if (locationPreference) formData.append("location_preference", locationPreference);
    if (jobDescription) formData.append("job_description", jobDescription);

    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers,
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");

      setReport(data);
      if (token && saveConsent) {
        await fetchHistory(token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    const res = await fetch(`${API_URL}/export-pdf`, {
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
    const res = await fetch(`${API_URL}/export-docx`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: report.resume_summary || "",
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

  const handleTabChange = (tabId) => {
    setAuthBannerError("");
    if (tabId === "dashboard") {
      if (!isLoggedIn) {
        setAuthBannerError("Please log in to view the Full Report Dashboard.");
        setShowAuthModal(true);
        return;
      }
      if (!report) {
        setAuthBannerError("Please analyze a resume first to open the Dashboard.");
        setActiveTab("analyze");
        return;
      }
    }
    if (tabId === "history" && !isLoggedIn) {
      setAuthBannerError("Please log in to view your saved analysis history.");
      setShowAuthModal(true);
      return;
    }
    setActiveTab(tabId);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthFormError("");
    const endpoint = authMode === "signup" ? "/auth/signup" : "/auth/login";
    const payload =
      authMode === "signup"
        ? {
            name: authInputName,
            email: authEmail,
            password: authPassword,
            save_history_consent: authConsent,
          }
        : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Authentication failed");

      localStorage.setItem("skilscop_token", data.token);
      setToken(data.token);
      setUserName(data.user.name);
      setUserEmail(data.user.email);
      setSaveConsent(data.user.save_history_consent);
      setIsLoggedIn(true);
      setShowAuthModal(false);
      setAuthBannerError("");
      setAuthPassword("");
      await fetchHistory(data.token);
    } catch (err) {
      setAuthFormError(err.message);
    }
  };

  const handleToggleConsent = async () => {
    if (!token) return;
    const nextValue = !saveConsent;
    const res = await fetch(`${API_URL}/auth/consent`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ save_history_consent: nextValue }),
    });
    if (res.ok) {
      const data = await res.json();
      setSaveConsent(data.save_history_consent);
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    const res = await fetch(`${API_URL}/history/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setHistory((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleClearHistory = async () => {
    const res = await fetch(`${API_URL}/history`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setHistory([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("skilscop_token");
    setToken("");
    setIsLoggedIn(false);
    setUserName("");
    setUserEmail("");
    setHistory([]);
    setAuthBannerError("");
    if (activeTab === "dashboard" || activeTab === "history") {
      setActiveTab("home");
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Fixed Left Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isLoggedIn={isLoggedIn}
        userName={userName}
        userEmail={userEmail}
        onOpenAuth={() => {
          setAuthFormError("");
          setShowAuthModal(true);
        }}
        onLogout={handleLogout}
        hasReport={!!report}
        historyCount={history.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Independently Scrollable Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-6 pb-10">
          {authBannerError && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 rounded-xl text-sm font-medium">
              {authBannerError}
            </div>
          )}

          {/* TAB 0: HOME LANDING PAGE */}
          {activeTab === "home" && (
            <div className="space-y-8">
              <section className="bg-gradient-to-br from-blue-600 to-[#0B2247] text-white rounded-3xl p-8 md:p-10 shadow-lg space-y-6">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>SkilScop-PulseAI • Smart Resume & Career Guidance</span>
                </div>

                <div className="space-y-3 max-w-2xl">
                  <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                    Evaluate & Improve Your CV in About Two Minutes.
                  </h2>
                  <p className="text-blue-100 text-sm md:text-base">
                    Get transparent, explainable feedback on writing quality, ATS readability,
                    achievement impact, and live job or internship matches tailored to your domain.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={() => setActiveTab("analyze")}
                    className="inline-flex items-center gap-2 bg-white text-[#0B2247] px-5 py-3 rounded-xl font-semibold text-sm hover:bg-blue-50 transition shadow"
                  >
                    <span>Analyze Your Resume</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab("jobs")}
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-5 py-3 rounded-xl font-semibold text-sm transition border border-white/20"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Explore Live Jobs & Internships</span>
                  </button>
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <FileSearch className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">1. Upload & Validate</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Upload PDF or DOCX (max 5MB). We extract text safely and warn you if pages are empty or scanned.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">2. Explainable Scorecard</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Review your readiness score, interactive RingChart breakdown, and approve or edit every suggestion.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">3. Real Job Matching</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Discover live internships, entry-level roles, and career openings matched to your skills and domain.
                  </p>
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 font-bold">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <h3>Who SkilScop-PulseAI Serves</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {[
                      "Freshers & Students",
                      "Graduates & Postgraduates",
                      "Experienced Professionals",
                      "Career Changers",
                      "Return-to-Work Candidates",
                    ].map((group) => (
                      <span
                        key={group}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 font-bold">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <h3>Transparent & Privacy-First</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Scores are guidance estimates—not hiring decisions. Your raw resume file is never saved in our database, and history is saved only with your consent.
                  </p>
                </div>
              </section>
            </div>
          )}

          {/* TAB 1: ANALYZE RESUME */}
          {activeTab === "analyze" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">
                  {isLoggedIn ? `Hello, ${userName}! 👋` : "Analyze Your Resume"}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Fast, explainable CV feedback — guidance only, not a hiring guarantee.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-5"
              >
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-xl p-6 cursor-pointer transition text-center">
                  <UploadCloud className="w-10 h-10 text-blue-600 dark:text-blue-400 mb-2" />
                  <span className="text-base font-semibold">
                    {file ? file.name : "Upload Your Resume"}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supported: PDF, DOCX (Max 5MB)
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.docx"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Career Stage (Optional)</label>
                    <select
                      value={careerStage}
                      onChange={(e) => setCareerStage(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                    >
                      <option>Fresher / Student</option>
                      <option>Graduate / Postgraduate</option>
                      <option>Experienced Professional</option>
                      <option>Career Changer</option>
                      <option>Return-to-Work Candidate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Experience Level (Optional)</label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                    >
                      <option>Entry / 0–1 yrs</option>
                      <option>Junior / 1–3 yrs</option>
                      <option>Mid-Level / 3–6 yrs</option>
                      <option>Senior / 6+ yrs</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Target Role (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Junior Data Analyst"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Location Preference (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Remote, New Delhi, Bangalore"
                      value={locationPreference}
                      onChange={(e) => setLocationPreference(e.target.value)}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Target Job Description (Optional)</label>
                  <textarea
                    rows={3}
                    placeholder="Paste a job description to compare required skills..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 py-2.5 px-4 rounded-lg">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    {isLoggedIn
                      ? saveConsent
                        ? "Consent active: report summary will be saved to your account history."
                        : "History saving is paused by your privacy preference."
                      : "Guest mode: files are processed temporarily and never stored."}
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
                    <Zap className="w-3.5 h-3.5" />
                    ~2 min analysis
                  </span>
                </div>

                {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition shadow-sm"
                >
                  {loading ? "Analyzing your resume..." : "Analyze Resume"}
                </button>
              </form>

              {report && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold">Analysis Complete</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {report.score_explanation}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        {report.overall_readiness_score !== null
                          ? `${report.overall_readiness_score}/100`
                          : "N/A"}
                      </span>
                      <p className="text-xs text-slate-500">Guidance Score</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={() => handleTabChange("dashboard")}
                      className="w-full bg-slate-900 dark:bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-slate-800 dark:hover:bg-blue-700 transition"
                    >
                      {isLoggedIn
                        ? "View Full Report Dashboard"
                        : "Log In to View Full Report"}
                    </button>
                    <button
                      onClick={() => setActiveTab("jobs")}
                      className="w-full border border-slate-200 dark:border-slate-700 py-3 rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      Find Matching Live Jobs →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: JOB PREFERENCES & LIVE JOBS */}
          {activeTab === "jobs" && (
            <JobsPortal
              careerStage={careerStage}
              setCareerStage={setCareerStage}
              targetRole={targetRole}
              setTargetRole={setTargetRole}
              locationPreference={locationPreference}
              setLocationPreference={setLocationPreference}
              report={report}
            />
          )}

          {/* TAB 3: MY HISTORY + CONSENT CONTROLS */}
          {activeTab === "history" && isLoggedIn && (
            <div className="space-y-4">
              {/* Consent Control Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base">History Saving Consent</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    When enabled, analysis reports (not raw resume files) are saved to your account.
                  </p>
                </div>
                <button
                  onClick={handleToggleConsent}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                    saveConsent
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {saveConsent ? "Consent Enabled ✓" : "Consent Paused (Click to Enable)"}
                </button>
              </div>

              {/* Saved History List */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">My Saved Analysis History</h3>
                  {history.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
                    >
                      Delete All History
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No saved analyses yet. Analyze a resume with consent enabled to store it here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700"
                      >
                        <div>
                          <p className="font-semibold">{item.fileName}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.date} • Target: {item.targetRole}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {item.score !== null ? `${item.score}/100` : "N/A"}
                          </span>
                          <button
                            onClick={() => {
                              setReport(item.report);
                              setActiveTab("dashboard");
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Open
                          </button>
                          <button
                            onClick={() => handleDeleteHistoryItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* FULL REPORT DASHBOARD MODAL (Only when logged in) */}
      {activeTab === "dashboard" && isLoggedIn && report && (
        <ReportDashboard
          report={report}
          onClose={() => setActiveTab("analyze")}
          onDownloadPdf={handleDownloadPdf}
          onDownloadDocx={handleDownloadDocx}
        />
      )}

      {/* REAL LOGIN / SIGN UP MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-full max-w-md rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-bold">SkilScop-PulseAI</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in to access your Full Report Dashboard & Saved History
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthFormError("");
                }}
                className={`py-2 rounded-lg text-sm font-semibold transition ${
                  authMode === "login"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthFormError("");
                }}
                className={`py-2 rounded-lg text-sm font-semibold transition ${
                  authMode === "signup"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authInputName}
                  onChange={(e) => setAuthInputName(e.target.value)}
                  required
                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
                />
              )}
              <input
                type="email"
                placeholder="Email Address"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                required
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
              />
              <input
                type="password"
                placeholder="Password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
              />

              {authMode === "signup" && (
                <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                  <input
                    type="checkbox"
                    checked={authConsent}
                    onChange={(e) => setAuthConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    I consent to saving my analysis reports to My History (raw CV files are never stored).
                  </span>
                </label>
              )}

              {authFormError && (
                <p className="text-red-600 dark:text-red-400 text-xs font-medium">
                  {authFormError}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition"
              >
                {authMode === "login" ? "Login" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}