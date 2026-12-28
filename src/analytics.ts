import { track, type BeforeSendEvent } from "@vercel/analytics";

// Privacy rule: event data may only ever hold a package name, a garage-size
// key, or a generic error category. Never pass anything the user typed.

const PACKAGES = ["Bronze", "Silver", "Gold"] as const;
type PackageName = (typeof PACKAGES)[number];

// Contact form option label -> pricing key used in Pricing.tsx
const SIZE_KEYS: Record<string, "small" | "medium" | "large"> = {
  "1–1.5 Car": "small",
  "2 Car": "medium",
  "3+ Car": "large",
};

export type SubmitErrorReason =
  | "validation"
  | "rate_limited"
  | "network"
  | "server"
  | "client";

function toPackage(value: unknown): PackageName | undefined {
  return PACKAGES.find((p) => p === value);
}

export function toSizeKey(value: unknown) {
  return typeof value === "string" ? SIZE_KEYS[value] : undefined;
}

// Module-level flags so "once per page load" holds across StrictMode
// double-mounts and re-renders.
const fired = new Set<string>();
function trackOnce(name: string) {
  if (fired.has(name)) return;
  fired.add(name);
  track(name);
}

export const trackPricingView = () => trackOnce("pricing_view");

export const trackFormStart = () => trackOnce("form_start");

export function trackPackageSelect(pkg: string, size?: string) {
  const name = toPackage(pkg);
  if (!name) return;
  const sizeKey = toSizeKey(size);
  track(
    "package_select",
    sizeKey ? { package: name, size: sizeKey } : { package: name },
  );
}

export function trackSubmitSuccess(pkg: unknown) {
  const name = toPackage(pkg);
  track("form_submit_success", name ? { package: name } : undefined);
}

export function trackSubmitError(reason: SubmitErrorReason) {
  track("form_submit_error", { reason });
}

// The site never puts form data in the URL today, but drop query strings
// anyway so nothing personal can reach analytics if that ever changes.
export function stripQuery(event: BeforeSendEvent): BeforeSendEvent {
  try {
    const url = new URL(event.url);
    url.search = "";
    return { ...event, url: url.toString() };
  } catch {
    return { ...event, url: event.url.split("?")[0] };
  }
}
