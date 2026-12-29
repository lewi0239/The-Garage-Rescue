import { ArrowDownIcon } from "@heroicons/react/20/solid";

// Fixed heights (h-12 / sm:h-14) feed --header-h in src/index.css.
// If this banner's height changes or it is removed, update --header-h too.
export default function SpringBanner() {
  return (
    <section
      aria-label="Booking announcement"
      className="bg-brand-black text-brand-fff"
    >
      <div className="mx-auto flex h-12 max-w-7xl flex-nowrap items-center justify-center gap-x-3 whitespace-nowrap px-4 text-sm sm:h-14 sm:gap-x-4 sm:px-6 sm:text-base lg:px-8 lg:text-lg">
        <span>
          Now booking<span className="hidden sm:inline"> for</span>{" "}
          <strong className="font-semibold">Spring 2027</strong>
        </span>
        <a
          href="#contact"
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-brand-green px-2.5 py-1 text-sm font-semibold text-brand-green outline-brand-fff transition-[color,background-color,border-color] hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:py-1.5 lg:text-base"
        >
          <span className="sm:hidden">Book now</span>
          <span className="hidden sm:inline">Book a Rescue</span>
          <ArrowDownIcon
            aria-hidden="true"
            className="hidden! size-4 shrink-0 sm:block! lg:size-5"
          />
        </a>
      </div>
    </section>
  );
}
