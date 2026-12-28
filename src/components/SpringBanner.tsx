export default function SpringBanner() {
  return (
    <aside
      aria-label="Booking announcement"
      className="bg-brand-black text-brand-fff"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-sm sm:px-6 lg:px-8">
        <span>
          Now booking for <strong className="font-semibold">Spring 2027</strong>
        </span>
        <a
          href="#contact"
          className="inline-flex min-h-6 items-center gap-1 rounded-sm font-semibold text-brand-green underline underline-offset-4 transition-colors hover:text-brand-fff focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          Book a Rescue
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </aside>
  );
}
