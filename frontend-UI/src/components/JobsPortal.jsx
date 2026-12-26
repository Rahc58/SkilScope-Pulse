import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Compass,
} from "lucide-react";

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

export default function JobsPortal({
  careerStage,
  setCareerStage,
  targetRole,
  setTargetRole,
  locationPreference,
  setLocationPreference,
  report,
}) {
  const [domain, setDomain] = useState("Software / IT");
  const [jobType, setJobType] = useState("all");
  const [query, setQuery] = useState(targetRole || "");
  const [location, setLocation] = useState(locationPreference || "");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const resumeSkills =
    report?.skills_found?.map((s) => s.skill).join(",") || "";

  const fetchJobs = async (customQuery) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        query: customQuery !== undefined ? customQuery : query,
        domain,
        job_type: jobType,
        location,
        skills: resumeSkills,
      });
      const res = await fetch(`http://localhost:8000/jobs/search?${params}`);
      if (!res.ok) throw new Error("Failed to fetch live job listings.");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [domain, jobType]);

  const handleSearch = (e) => {
    e.preventDefault();
    setTargetRole(query);
    setLocationPreference(location);
    fetchJobs(query);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Job Preferences & Live Opportunities
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Search verified live jobs & internships by domain, career stage, and your analyzed resume skills.
        </p>
      </div>

      {/* Preferences + Search Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1 text-slate-600 dark:text-slate-400">
              Domain / Career Field
            </label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-slate-600 dark:text-slate-400">
              Opportunity Type
            </label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg p-2.5 text-sm"
            >
              <option value="all">All Opportunities</option>
              <option value="internship">Internships</option>
              <option value="entry_level">Entry-Level / Fresher</option>
              <option value="full_time">Full-Time Jobs</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-slate-600 dark:text-slate-400">
              Career Stage
            </label>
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
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Role or keyword (e.g. Software Engineer, Data Analyst)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm"
            />
          </div>
          <div className="md:w-56 relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Location (e.g. India, Remote)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition disabled:opacity-50"
          >
            {loading ? "Searching..." : "Find Real Jobs"}
          </button>
        </div>

        {resumeSkills && (
          <div className="flex items-center gap-2 text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-3 py-2 rounded-lg">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Matching live listings against your resume skills automatically.
            </span>
          </div>
        )}
      </form>

      {/* Domain Career Guidance Card */}
      {data?.guide && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Compass className="w-5 h-5 text-blue-600" />
            <span>Domain Career Guide: {data.domain}</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <strong>Available Roles:</strong> {data.guide.roles.join(" • ")}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <strong>Core Skills to Highlight:</strong> {data.guide.key_skills.join(", ")}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            Tip: {data.guide.tip}
          </p>
        </div>
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {/* Live Jobs List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Live Openings ({data?.total ?? 0})
          </h3>
          <span className="text-xs text-slate-500">
            Sources: Remotive & Arbeitnow live feeds
          </span>
        </div>

        {!loading && data?.jobs?.length === 0 && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
            No live openings matched those exact filters. Try clearing location or switching Opportunity Type to "All".
          </div>
        )}

        {data?.jobs?.map((job) => (
          <div
            key={job.id}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  {job.title}
                </h4>
                <span
                  title={job.status_reason}
                  className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    job.status_label === "Verified Active"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                  }`}
                >
                  {job.status_label === "Verified Active" ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <AlertCircle className="w-3 h-3" />
                  )}
                  {job.status_label}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                {job.company} • {job.location} • {job.type}
              </p>

              {job.matched_skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.matched_skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md font-medium"
                    >
                      Matched: {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <a
              href={job.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shrink-0 transition"
            >
              <span>Apply</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}