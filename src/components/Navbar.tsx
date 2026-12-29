import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { Bars3Icon } from "@heroicons/react/24/outline";

const navigation = [
  { name: "About", href: "#about" },
  { name: "Pricing", href: "#pricing" },
  { name: "Contact", href: "#contact" },
];

export default function NavBar() {
  return (
    <Disclosure
      as="nav"
      aria-label="Main navigation"
      className="relative border-b border-brand-black/10 bg-brand-fff"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          {/* Mobile: hamburger */}
          <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
            <DisclosureButton
              aria-label="Toggle navigation menu"
              className="group relative inline-flex items-center justify-center rounded-lg p-2 text-brand-grey outline-brand-black hover:bg-brand-black/5 hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Bars3Icon className="size-6" aria-hidden="true" />
            </DisclosureButton>
          </div>

          {/* Logo + desktop links */}
          <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
            <a
              href="#hero"
              aria-label="Go to top of page"
              className="flex shrink-0 items-center rounded-lg outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-0"
            >
              <img
                alt="Garage Rescue logo"
                src="/gr-logo.png"
                width={777}
                height={230}
                fetchPriority="high"
                className="h-14 w-auto object-contain"
              />
            </a>
            <div className="hidden sm:ml-8 sm:flex sm:items-center">
              <div className="flex items-center">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="rounded-lg px-4 py-2 text-sm leading-6 font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2"
                  >
                    {item.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden sm:flex sm:items-center">
            <a
              href="#contact"
              aria-label="Book a Rescue"
              className="rounded-lg bg-brand-green px-4 py-2 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Book a Rescue
            </a>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {/* Plain links, not DisclosureButton as="a": an in-panel DisclosureButton
          blocks Enter and Space, so the link would not follow. */}
      <DisclosurePanel className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] overflow-y-auto bg-brand-fff shadow-lg sm:hidden">
        {({ close }) => (
          <div className="border-t border-brand-black/10 px-4 pb-4 pt-4">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => close()}
                className="block rounded-lg px-2 py-2 text-base font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2"
              >
                {item.name}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => close()}
              className="mt-2 block rounded-lg bg-brand-green px-4 py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Book a Rescue
            </a>
          </div>
        )}
      </DisclosurePanel>
    </Disclosure>
  );
}
