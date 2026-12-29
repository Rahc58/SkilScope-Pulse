import { motion, useReducedMotion } from "motion/react";

const BASE_EASE = [0.22, 1, 0.36, 1];

export default function AppBackground() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="ui-app-bg pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#f4f8ff] dark:bg-[#000000] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Soft ambient glass orbs (give Glassmorphism & Spatial cards depth to blur) */}
      <div>
        <div className="absolute -top-24 left-1/4 w-[28rem] h-[28rem] rounded-full bg-blue-400/25 dark:bg-blue-600/20 blur-3xl" />
        <div className="absolute top-1/3 right-12 w-[24rem] h-[24rem] rounded-full bg-cyan-300/25 dark:bg-cyan-500/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-[26rem] h-[26rem] rounded-full bg-indigo-300/20 dark:bg-violet-600/20 blur-3xl" />
      </div>
      {/* Flat architectural line grid (light blue tint in light mode, charcoal in dark mode) */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(147,197,253,0.42) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.42) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        className="hidden dark:block absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(49,49,49,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(49,49,49,0.65) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Precision flat geometric frames animated strictly on transform and opacity */}
      {!prefersReduced && (
        <>
          <motion.div
            animate={{
              opacity: [0.5, 0.9, 0.5],
              scale: [0.97, 1.04, 0.97],
              y: [0, -24, 0],
              x: [0, -14, 0],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: BASE_EASE }}
            className="absolute -top-20 right-16 w-[26rem] h-[26rem] rounded-full border-2 border-blue-300/75 dark:border-[#272727]"
          />

          <motion.div
            animate={{
              opacity: [0.45, 0.85, 0.45],
              scale: [1.03, 0.96, 1.03],
              y: [0, 20, 0],
              x: [0, 18, 0],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: BASE_EASE, delay: 1 }}
            className="absolute bottom-10 left-1/4 w-[22rem] h-[22rem] rounded-full border border-dashed border-sky-400/70 dark:border-[#313131]"
          />

          <motion.div
            animate={{
              opacity: [0.4, 0.8, 0.4],
              rotate: [0, 12, 0],
              y: [0, -16, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: BASE_EASE, delay: 2 }}
            className="absolute top-1/3 right-1/4 w-64 h-64 rounded-2xl border border-blue-300/80 dark:border-[#272727]"
          />

          {/* Subtle floating light-blue accent nodes */}
          <motion.div
            animate={{ y: [0, -18, 0], opacity: [0.5, 0.95, 0.5] }}
            transition={{ duration: 6, repeat: Infinity, ease: BASE_EASE }}
            className="absolute top-28 left-1/3 w-3.5 h-3.5 rounded-full bg-blue-400/50 dark:bg-blue-400/30"
          />
          <motion.div
            animate={{ y: [0, 22, 0], opacity: [0.45, 0.9, 0.45] }}
            transition={{ duration: 8, repeat: Infinity, ease: BASE_EASE, delay: 1.2 }}
            className="absolute bottom-36 right-1/3 w-3 h-3 rounded-full bg-sky-400/55 dark:bg-emerald-400/30"
          />
        </>
      )}
    </div>
  );
}
