import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CheckIcon } from "@heroicons/react/20/solid";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { trackPackageSelect, trackPricingView } from "../analytics";

const plans = [
  {
    pkg: "Bronze",
    subtitle: "Essential Clean & Clear",
    color: "#D0A234",
    pricing: { small: "$200", medium: "$300", large: "$500" },
    includes: [
      "Complete floor sweeping & industrial vacuuming",
      "Cobweb & dust removal (walls, ceiling, corners)",
      "Basic surface wiping & debris removal",
      "Trash/recycling sorting & bagging",
      "Light item reorganization using existing storage",
      "Door track cleaning",
    ],
  },
  {
    pkg: "Silver",
    subtitle: "Deep Clean & Organize",
    color: "#BCC6CC",
    pricing: { small: "$400", medium: "$600", large: "$1,000" },
    includes: [
      "Everything in Bronze, plus:",
      "Pressure washing of entire garage floor",
      "Wall washing – spot cleaning & degreasing",
      "Window cleaning (interior & exterior)",
      "Light fixture deep cleaning",
      "Oil stain treatment with cleaners",
      "Basic organizing consultation",
      "Junk removal – up to 10–15 bags or small items",
      "Workbench/shelf surface cleaning",
    ],
  },
  {
    pkg: "Gold",
    subtitle: "Complete Transformation",
    color: "#EFBF04",
    pricing: { small: "$600", medium: "$900", large: "$1,500" },
    includes: [
      "Everything in Silver, plus:",
      "Ceiling deep clean – full washing & treatment",
      "Full wall pressure washing or degreasing",
      "All built-in storage detailed cleaning",
      "Professional organizing system installation (materials extra)",
      "Premium junk removal – up to full truck load",
      "Garage door interior/exterior cleaning",
      "Weatherstripping cleaning & inspection",
      "Before/after photo documentation",
    ],
  },
];

function PricingCard({
  pkg,
  subtitle,
  color,
  pricing,
  includes,
  onSelectPackage,
}: (typeof plans)[number] & { onSelectPackage?: (pkg: string) => void }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  // The first observer result is the initial state, not a scroll change, so
  // it is applied without the fade (e.g. Firefox restoring scroll on reload).
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    // rootMargin cannot use var(), so read --header-h and rebuild the
    // observer whenever the breakpoints that change it fire.
    const queries = [
      window.matchMedia("(min-width: 40rem)"),
      window.matchMedia("(max-height: 500px)"),
    ];
    let observer: IntersectionObserver | undefined;
    let initialised = false;
    let frame = 0;
    const build = () => {
      observer?.disconnect();
      const headerH =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-h",
          ),
        ) || 0;
      // The header sits one flex gap below the sentinel, so it pins when the
      // sentinel passes `gap` px above the --header-h line.
      const gap =
        parseFloat(getComputedStyle(sentinel.parentElement!).rowGap) || 0;
      const pinLine = headerH - gap;
      observer = new IntersectionObserver(
        ([entry]) => {
          // Stuck only when the sentinel is above the pinned line, never when
          // it is below the fold.
          const rootTop = entry.rootBounds?.top ?? pinLine;
          const next =
            !entry.isIntersecting && entry.boundingClientRect.top < rootTop;
          if (initialised) {
            setStuck(next);
            return;
          }
          initialised = true;
          // Commit before the next paint, and turn the transition on only
          // after a frame has rendered the initial state.
          flushSync(() => setStuck(next));
          frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setAnimate(true));
          });
        },
        // The huge bottom margin makes "below the viewport" count as
        // intersecting, so a jump straight from below the fold to above the
        // line (anchor, End key, scrollbar drag) still fires a callback.
        {
          rootMargin: `${-pinLine}px 0px 1000000px 0px`,
          threshold: 0,
        },
      );
      observer.observe(sentinel);
    };
    build();
    queries.forEach((mq) => mq.addEventListener("change", build));
    return () => {
      queries.forEach((mq) => mq.removeEventListener("change", build));
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <article
      aria-label={`${pkg} package`}
      style={{ borderTopColor: color }}
      className="flex flex-col gap-4 rounded-xl border border-gray-200 border-t-4 bg-brand-fff  shadow-xl"
    >
      <div className="flex flex-1 flex-col gap-4">
        {/* Sentinel – sits at the natural position of the header */}
        <div ref={sentinelRef} className="h-0" aria-hidden="true" />

        {/* Sticky header */}
        <div
          style={stuck ? { borderBottomColor: color } : undefined}
          className={`sticky top-[var(--header-h)] z-10 rounded-t-xl border-b-4 border-transparent bg-brand-fff/80 backdrop-blur-md px-6 pt-6 pb-2 ${
            animate ? "transition-[border-color,box-shadow] duration-200" : ""
          } ${stuck ? "shadow-sm" : ""}`}
        >
          <span className="text-2xl font-bold text-brand-green-btn">{pkg}</span>
          <p className="text-sm font-medium text-brand-grey">{subtitle}</p>
        </div>

        {/* Pricing table */}
        <div className="mx-6 rounded-lg bg-brand-fff p-8 text-sm">
          <p className="mb-2 font-semibold text-brand-black">
            Pricing by garage size
          </p>
          <ul className="flex flex-col gap-1 text-brand-grey">
            <li className="flex justify-between">
              <span>1–1.5 car</span>
              <span className="font-semibold text-brand-black">
                {pricing.small}
              </span>
            </li>
            <li className="flex justify-between">
              <span>2 car</span>
              <span className="font-semibold text-brand-black">
                {pricing.medium}
              </span>
            </li>
            <li className="flex justify-between">
              <span>3+ car</span>
              <span className="font-semibold text-brand-black">
                {pricing.large}
              </span>
            </li>
          </ul>
        </div>

        {/* Includes */}
        <ul
          className="mx-6 flex flex-col gap-2"
          aria-label={`What's included in ${pkg}`}
        >
          {includes.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 px-4 text-sm text-brand-grey"
            >
              <CheckIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-brand-green-btn"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto px-6 pb-6">
        <button
          type="button"
          onClick={() => {
            // Size is only known if the visitor already picked one in the form
            const size = (
              document.getElementById("garageSize") as HTMLSelectElement | null
            )?.value;
            trackPackageSelect(pkg, size);
            onSelectPackage?.(pkg);
            document
              .getElementById("contact")
              ?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "auto"
                  : "smooth",
              });
          }}
          className="block w-full rounded-lg bg-brand-green py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mt-1 scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Book {pkg}
        </button>
      </div>
    </article>
  );
}

export default function Pricing({
  id,
  onSelectPackage,
}: {
  id?: string;
  onSelectPackage?: (pkg: string) => void;
}) {
  const ref = useScrollReveal();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        trackPricingView();
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id={id} aria-labelledby="pricing-heading">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <span className="inline-block w-fit rounded-full border border-brand-black px-4 py-1 mb-2 text-sm leading-6 font-medium text-brand-black">
          Transparent Pricing
        </span>
        <h2
          id="pricing-heading"
          className="mt-4 text-3xl font-bold tracking-tight text-brand-black sm:text-4xl"
        >
          Choose Your <span className="text-brand-green-btn">Package</span>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-brand-grey">
          Every job is different — pick the level that fits your garage.
        </p>

        <div
          ref={ref}
          className="reveal mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {plans.map((plan) => (
            <PricingCard
              key={plan.pkg}
              {...plan}
              onSelectPackage={onSelectPackage}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
