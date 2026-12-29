import { useEffect, useRef, useState } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal";
import {
  trackFormStart,
  trackSubmitError,
  trackSubmitSuccess,
} from "../analytics";

const packages = ["Bronze", "Silver", "Gold"];
const garageSizes = ["1–1.5 Car", "2 Car", "3+ Car"];
const REQUIRED_PHOTOS = 3;
const MAX_PHOTO_DIMENSION = 1600;

// Resize + re-encode as JPEG so three phone photos stay under the
// serverless request body limit (~4.5MB on Vercel).
async function compressPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_PHOTO_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
  return {
    filename: file.name.replace(/\.[^.]+$/, "") + ".jpg",
    content: dataUrl.split(",")[1],
  };
}

export default function Contact({
  id,
  selectedPackage = "",
}: {
  id?: string;
  selectedPackage?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [packageValue, setPackageValue] = useState(selectedPackage);
  const [photos, setPhotos] = useState<File[]>([]);
  const revealRef = useScrollReveal();

  const addPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    setPhotos((prev) => [...prev, ...selected].slice(0, REQUIRED_PHOTOS));
    // Clear the input so re-selecting the same file still fires onChange
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    setPackageValue(selectedPackage);
  }, [selectedPackage]);

  // Cancels the pending visibility check for the previously focused control
  const cancelFieldCheck = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancelFieldCheck.current?.(), []);

  // Browsers don't scroll a focused control that is already partly visible,
  // so on Shift+Tab a control (or its label) can stay under the pinned
  // header, and on Tab the bottom of a tall control can stay below the fold.
  // Nudge it so the label clears --header-h by 8px and the control's bottom
  // is on screen. Runs after the browser's own focus scroll, which may be
  // smooth, so check again when that scroll ends. A field that is already
  // fully visible never moves.
  const keepFieldVisible = (target: HTMLElement) => {
    cancelFieldCheck.current?.();

    const check = () => {
      if (document.activeElement !== target) return;
      const headerH =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-h",
          ),
        ) || 0;
      const rect = target.getBoundingClientRect();
      // Only correct a partly visible control: one fully above the header or
      // below the fold is still being scrolled to by the browser.
      if (rect.bottom <= headerH || rect.top >= window.innerHeight) return;
      const label = (target as HTMLInputElement).labels?.[0];
      const top = Math.min(
        label?.getBoundingClientRect().top ?? Infinity,
        rect.top,
      );
      // Whole pixels, rounded towards "more visible": engines snap scroll
      // offsets, which could otherwise leave the label a fraction short.
      const room = top - (headerH + 8);
      const mb = parseFloat(getComputedStyle(target).scrollMarginBottom) || 0;
      const overflow = rect.bottom + mb - window.innerHeight;
      let delta = 0;
      if (room < 0) delta = Math.floor(room);
      else if (overflow > 0) {
        delta = Math.min(Math.ceil(overflow), Math.floor(room));
      }
      if (delta !== 0) window.scrollBy({ top: delta, behavior: "instant" });
    };

    const frame = requestAnimationFrame(check);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hasScrollEnd = "onscrollend" in window;
    if (hasScrollEnd) {
      window.addEventListener("scrollend", check, { once: true });
    } else {
      timer = setTimeout(check, 600);
    }
    // If the visitor starts scrolling themselves, stop correcting.
    const userScroll = () => cancelFieldCheck.current?.();
    window.addEventListener("wheel", userScroll, { passive: true });
    window.addEventListener("touchstart", userScroll, { passive: true });

    cancelFieldCheck.current = () => {
      cancelAnimationFrame(frame);
      if (hasScrollEnd) window.removeEventListener("scrollend", check);
      clearTimeout(timer);
      window.removeEventListener("wheel", userScroll);
      window.removeEventListener("touchstart", userScroll);
      cancelFieldCheck.current = undefined;
    };
  };

  const sendEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsError(false);
    setIsRateLimited(false);
    setValidationError("");

    const formData = new FormData(formRef.current!);
    const phone = String(formData.get("phone") ?? "").trim();

    // Same rule as the server: 10 digits, or 11 with a leading 1
    const phoneDigits = phone.replace(/\D/g, "");
    const isValidPhone =
      phoneDigits.length === 10 ||
      (phoneDigits.length === 11 && phoneDigits.startsWith("1"));
    if (!isValidPhone) {
      trackSubmitError("validation");
      setValidationError(
        "Please enter a valid 10-digit phone number, e.g. (613) 555-0123.",
      );
      return;
    }
    if (photos.length !== REQUIRED_PHOTOS) {
      trackSubmitError("validation");
      setValidationError(
        `Please attach exactly ${REQUIRED_PHOTOS} photos of your garage.`,
      );
      return;
    }

    setIsLoading(true);

    // Tracks which step failed so the error event gets a generic category
    let stage: "client" | "network" = "client";
    try {
      const compressedPhotos = await Promise.all(photos.map(compressPhoto));

      stage = "network";
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone,
          photos: compressedPhotos,
          package: formData.get("package"),
          garageSize: formData.get("garageSize"),
          message: formData.get("message"),
        }),
      });

      if (res.status === 429) {
        trackSubmitError("rate_limited");
        setIsRateLimited(true);
        return;
      }
      if (!res.ok) {
        trackSubmitError(res.status === 400 ? "validation" : "server");
        setIsError(true);
        return;
      }

      trackSubmitSuccess(formData.get("package"));
      setIsSent(true);
      formRef.current?.reset();
      setPhotos([]);
    } catch {
      trackSubmitError(stage);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id={id} aria-labelledby="contact-heading">
      <div className="mx-auto max-w-3xl px-6 py-16 lg:px-8">
        <span className="inline-block w-fit rounded-full border border-brand-green-btn px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black">
          Get in Touch
        </span>
        <h2
          id="contact-heading"
          className="mt-4 text-3xl font-bold tracking-tight text-brand-black sm:text-4xl"
        >
          Book Your <span className="text-brand-green-btn">Rescue</span>
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-brand-grey">
          Fill out the form below and we'll get back to you within 24 hours.
        </p>

        <form
          ref={formRef}
          onSubmit={sendEmail}
          onFocus={(e) => {
            if (e.target.matches("input, select, textarea")) trackFormStart();
            if (e.target.matches("input, select, textarea, button")) {
              keepFieldVisible(e.target as HTMLElement);
            }
          }}
          aria-label="Contact form"
          className="mt-10 flex flex-col gap-6"
          noValidate
        >
          <div ref={revealRef} className="reveal flex flex-col gap-6">
            {/* Name + Email */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-brand-black"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Jane Smith"
                  autoComplete="name"
                  aria-required="true"
                  required
                  className="rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-brand-black"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="jane@email.com"
                  autoComplete="email"
                  aria-required="true"
                  required
                  className="rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="phone"
                className="text-sm font-medium text-brand-black"
              >
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="(613) 555-0123"
                autoComplete="tel"
                aria-required="true"
                required
                className="rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
              />
            </div>

            {/* Package + Garage Size */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="package"
                  className="text-sm font-medium text-brand-black"
                >
                  Package
                </label>
                <div className="relative">
                  <select
                    id="package"
                    name="package"
                    value={packageValue}
                    onChange={(e) => setPackageValue(e.target.value)}
                    aria-required="true"
                    required
                    className="w-full appearance-none rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 pr-10 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <option value="">Select a package...</option>
                    {packages.map((pkg) => (
                      <option key={pkg} value={pkg}>
                        {pkg}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-grey"
                    width="32"
                    height="32"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="garageSize"
                  className="text-sm font-medium text-brand-black"
                >
                  Garage Size
                </label>
                <div className="relative">
                  <select
                    id="garageSize"
                    name="garageSize"
                    aria-required="true"
                    required
                    className="w-full appearance-none rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 pr-10 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <option value="">Select a size...</option>
                    {garageSizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-grey"
                    width="32"
                    height="32"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="message"
                className="text-sm font-medium text-brand-black"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                autoComplete="off"
                placeholder="Tell us about your garage..."
                aria-required="true"
                required
                className="rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2"
              />
            </div>

            {/* Photos */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="photos"
                className="text-sm font-medium text-brand-black"
              >
                Garage Photos ({photos.length}/{REQUIRED_PHOTOS})
              </label>
              <input
                id="photos"
                type="file"
                accept="image/*"
                multiple
                onChange={addPhotos}
                disabled={photos.length >= REQUIRED_PHOTOS}
                aria-required="true"
                aria-describedby="photos-hint"
                className="rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 file:mr-4 file:rounded-md file:border-0 file:bg-brand-green file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-black"
              />
              <p id="photos-hint" className="text-xs text-brand-grey">
                Add {REQUIRED_PHOTOS} photos showing different angles of your
                garage.
              </p>
              {photos.length > 0 && (
                <ul className="mt-1 flex flex-col gap-2">
                  {photos.map((photo, i) => (
                    <li
                      key={`${photo.name}-${photo.lastModified}-${i}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-2 text-sm text-brand-black"
                    >
                      <span className="truncate">{photo.name}</span>
                      <button
                        type="button"
                        onClick={() => removePhoto(i)}
                        aria-label={`Remove ${photo.name}`}
                        className="-m-1 shrink-0 rounded p-1 text-xs font-medium text-red-700 outline-brand-black scroll-mb-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            aria-label="Book a Rescue"
            className="self-start rounded-lg bg-brand-green px-8 py-3 text-sm font-semibold text-brand-black outline-brand-black scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
          >
            {isLoading ? "Sending..." : "Book a Rescue"}
          </button>

          {isSent && (
            <p
              role="status"
              className="rounded-lg bg-green-50 px-6 py-3 text-sm text-green-800"
            >
              Thanks! We'll be in touch within 24 hours.
            </p>
          )}
          {validationError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-6 py-3 text-sm text-red-700"
            >
              {validationError}
            </p>
          )}
          {isRateLimited && (
            <p
              role="alert"
              className="rounded-lg bg-yellow-50 px-6 py-3 text-sm text-yellow-800"
            >
              Too many submissions. Please wait a few minutes and try again.
            </p>
          )}
          {isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-6 py-3 text-sm text-red-700"
            >
              Something went wrong. Please try again or call us directly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
