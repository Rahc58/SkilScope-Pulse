import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Loader2, Clock } from "lucide-react";

const STEPS = [
  { label: "Validating file & extracting text", detail: "Checking PDF/DOCX structure and readability" },
  { label: "Inspecting ATS headings & formatting", detail: "Checking sections, dates, and extraction order" },
  { label: "Evaluating language, impact & skills", detail: "Identifying vague bullets and skill evidence" },
  { label: "Generating scorecard & role guidance", detail: "Preparing prioritized fixes and recommendations" },
];

export default function AnalysisProgress() {
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 3200);

    const clockTimer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(stepTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const progressPct = Math.min(92, ((currentStep + 1) / STEPS.length) * 85 + (elapsed % 4) * 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-blue-200 dark:border-blue-800/60 shadow-sm space-y-5"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            <span>Analyzing Your Resume...</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {elapsed > 25
              ? "Still analyzing — detailed reviews can take up to ~2 minutes."
              : "Usually completes in under a minute."}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full">
          <Clock className="w-3.5 h-3.5" />
          {elapsed}s
        </span>
      </div>

      {/* Smooth Animated Progress Bar */}
      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 rounded-full"
          initial={{ width: "8%" }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>

      {/* Multi-Step Checklist */}
      <div className="space-y-2.5">
        {STEPS.map((step, index) => {
          const isDone = index < currentStep;
          const isActive = index === currentStep;
          return (
            <motion.div
              key={step.label}
              initial={{ opacity: 0.5, x: -4 }}
              animate={{
                opacity: isDone || isActive ? 1 : 0.45,
                x: 0,
              }}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                isActive
                  ? "bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800"
                  : isDone
                  ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/50"
                  : "bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/60 dark:border-slate-800"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : isActive ? (
                  <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {step.label}
                </p>
                {isActive && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {step.detail}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
