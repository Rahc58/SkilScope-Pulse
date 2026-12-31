import { useEffect, useState } from "react";
import { API_BASE_URL, formatApiError } from "../lib/api";
import {
  Search,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Compass,
  RotateCcw,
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

  const fetchJobs = async (customQuery, customLocation, customType, customDomain) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        query: customQuery !== undefined ? customQuery : query,
        domain: customDomain !== undefined ? customDomain : domain,
        job_type: customType !== undefined ? customType : jobType,
        location: customLocation !== undefined ? customLocation : location,
        skills: resumeSkills,
      });
      const res = await fetch(`${API_BASE_URL}/jobs/search?${params}`);
      if (!res.ok) throw new Error("Failed to fetch live job listings.");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(formatApiError(err, "Unable to reach job search service."));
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

  const handleResetFilters = () => {
    setQuery("");
    setLocation("");
    setJobType("all");
    setDomain("Software / IT");
    setTargetRole("");
    setLocationPreference("");
    fetchJobs("", "", "all", "Software / IT");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="heading-4 text-[var(--sp-text)]">
          Job Preferences &amp; Live Opportunities
        </h2>
        <p className="body-6 text-[var(--sp-text-muted)] mt-1">
          Search verified live jobs &amp; internships by domain, career stage, and your analyzed resume skills.
        </p>
      </div>

      {/* Preferences + Search Bar */}
      <form
        onSubmit={handleSearch}
        className="style-spatial p-5 rounded-2xl space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="jobs-domain"
              className="block caption-4 font-semibold mb-1 text-[var(--sp-text)]"
            >
              Domain / Career Field
            </label>
            <select
              id="jobs-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="style-neu-input w-full rounded-lg p-2.5 text-sm"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="jobs-type"
              className="block caption-4 font-semibold mb-1 text-[var(--sp-text)]"
            >
              Opportunity Type
            </label>
            <select
              id="jobs-type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="style-neu-input w-full rounded-lg p-2.5 text-sm"
            >
              <option value="all">All Opportunities</option>
              <option value="internship">Internships</option>
              <option value="entry_level">Entry-Level / Fresher</option>
              <option value="full_time">Full-Time Jobs</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="jobs-stage"
              className="block caption-4 font-semibold mb-1 text-[var(--sp-text)]"
            >
              Career Stage
            </label>
            <select
              id="jobs-stage"
              value={careerStage}
              onChange={(e) => setCareerStage(e.target.value)}
              className="style-neu-input w-full rounded-lg p-2.5 text-sm"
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
            <Search className="w-4 h-4 text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
            <input
              type="text"
              aria-label="Role or keyword"
              placeholder="Role or keyword (e.g. Software Engineer, Data Analyst)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-lg text-sm"
            />
          </div>
          <div className="md:w-56 relative">
            <MapPin className="w-4 h-4 text-[var(--sp-text-muted)] absolute left-3 top-3.5" />
            <input
              type="text"
              aria-label="Location"
              placeholder="Location (e.g. India, Remote)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="style-neu-input w-full pl-9 pr-3 py-2.5 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="style-skeuo-btn touch-target bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shrink-0"
          >
            {loading ? "Searching..." : "Find Real Jobs"}
          </button>
        </div>

        {resumeSkills && (
          <div className="flex items-center gap-2 text-xs text-[var(--sp-accent-text)] bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] px-3 py-2 rounded-lg font-medium">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Matching live listings against your resume skills automatically.
            </span>
          </div>
        )}
      </form>

      {/* Domain Career Guidance Card */}
      {data?.guide && (
        <div className="style-clay p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 font-bold text-[var(--sp-text)]">
            <Compass className="w-5 h-5 text-[var(--sp-accent-text)] shrink-0" />
            <span>Domain Career Guide: {data.domain}</span>
          </div>
          <p className="text-sm text-[var(--sp-text-muted)]">
            <strong className="text-[var(--sp-text)]">Available Roles:</strong>{" "}
            {data.guide.roles.join(" • ")}
          </p>
          <p className="text-sm text-[var(--sp-text-muted)]">
            <strong className="text-[var(--sp-text)]">Core Skills to Highlight:</strong>{" "}
            {data.guide.key_skills.join(", ")}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
            Tip: {data.guide.tip}
          </p>
        </div>
      )}

      {/* Error State with Retry */}
      {error && (
        <div
          role="alert"
          className="style-clay p-5 rounded-2xl border-red-300 dark:border-red-800 bg-red-50/90 dark:bg-red-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-red-800 dark:text-red-200">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="title-4">Could not load live job listings</p>
              <p className="caption-4 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchJobs()}
            className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--sp-surface)] border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 caption-3 hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry search</span>
          </button>
        </div>
      )}

      {/* Live Jobs List */}
      <div className="space-y-3" aria-busy={loading}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--sp-text)]">
            Live Openings ({data?.total ?? 0})
          </h3>
          <span className="text-xs text-[var(--sp-text-muted)]">
            Sources: Remotive &amp; Arbeitnow live feeds
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div role="status" aria-live="polite" className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="style-clay p-5 rounded-2xl animate-pulse space-y-2.5"
              >
                <div className="h-5 w-48 rounded bg-[var(--sp-surface-muted)]" />
                <div className="h-4 w-64 max-w-full rounded bg-[var(--sp-surface-muted)]" />
                <div className="h-4 w-36 rounded bg-[var(--sp-surface-muted)]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && data?.jobs?.length === 0 && (
          <div className="style-clay p-8 rounded-2xl text-center space-y-3">
            <p className="title-3 text-[var(--sp-text)]">No matching opportunities found</p>
            <p className="text-sm text-[var(--sp-text-muted)] max-w-md mx-auto">
              No live openings matched those exact filters. Try clearing your location or resetting filters to view all active openings.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--sp-border)] bg-[var(--sp-surface-muted)] text-[var(--sp-text)] caption-3 hover:bg-[var(--sp-surface)]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset filters</span>
            </button>
          </div>
        )}

        {!loading &&
          data?.jobs?.map((job) => (
            <div
              key={job.id}
              className="style-clay p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-bold text-[var(--sp-text)]">
                    {job.title}
                  </h4>
                  <span
                    title={job.status_reason}
                    className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      job.status_label === "Verified Active"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    {job.status_label === "Verified Active" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    {job.status_label}
                  </span>
                </div>

                <p className="text-sm text-[var(--sp-text-muted)]">
                  {job.company} • {job.location} • {job.type}
                </p>

                {job.matched_skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {job.matched_skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs bg-[var(--sp-surface-muted)] border border-[var(--sp-border)] text-[var(--sp-accent-text)] px-2.5 py-0.5 rounded-md font-semibold"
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
                className="style-skeuo-btn touch-target inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--sp-accent)] hover:bg-[var(--sp-accent-hover)] text-white text-sm font-semibold shrink-0 transition"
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
