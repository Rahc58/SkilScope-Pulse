import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

function Word({ text, index, prefersReduced }) {
  const ref = useRef(null);
  const [active, setActive] = useState(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setActive(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -18% 0px",
        threshold: 0.4,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced]);

  return (
    <span
      ref={ref}
      style={{
        transitionProperty: "opacity, transform",
        transitionDuration: "500ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: prefersReduced ? "0ms" : `${Math.min(index * 45, 360)}ms`,
      }}
      className={`inline-block mr-2 ${
        active
          ? "opacity-100 translate-y-0 text-zinc-950 dark:text-white"
          : "opacity-25 translate-y-1 text-zinc-950 dark:text-white"
      }`}
    >
      {text}
    </span>
  );
}

export default function TaglineReveal() {
  const prefersReduced = useReducedMotion();
  const lineOne = ["Clear", "feedback", "on", "every", "section."];
  const lineTwo = ["Verified", "job", "directions", "without", "guesswork."];

  return (
    <section
      aria-label="Core benefit statement"
      className="py-12 md:py-16 px-4"
    >
      <div className="max-w-[680px] mx-auto">
        <p className="heading-2 leading-tight">
          <span className="block">
            {lineOne.map((word, idx) => (
              <Word
                key={`l1-${idx}`}
                text={word}
                index={idx}
                prefersReduced={prefersReduced}
              />
            ))}
          </span>
          <span className="block mt-2">
            {lineTwo.map((word, idx) => (
              <Word
                key={`l2-${idx}`}
                text={word}
                index={lineOne.length + idx}
                prefersReduced={prefersReduced}
              />
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
