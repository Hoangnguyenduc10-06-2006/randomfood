import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { CATEGORY_META } from "../data/placesData";
import {
  buildGoogleMapsUrl,
  formatPeople,
  formatPrice,
} from "../utils/filterPlaces";
import { playWinFanfare, triggerHaptic } from "../utils/sound";

export default function ResultModal({
  resultState,
  soundEnabled,
  canReroll,
  onClose,
  onSaveHistory,
  onReroll,
}) {
  const [shareFeedback, setShareFeedback] = useState("");

  const place = resultState?.place;
  const mode = resultState?.mode || "spin";
  const isSaved = Boolean(resultState?.saved);

  useEffect(() => {
    if (!place) return undefined;

    setShareFeedback("");
    triggerHaptic([60, 40, 80]);
    if (soundEnabled) {
      playWinFanfare();
    }

    try {
      confetti({
        particleCount: 85,
        spread: 72,
        origin: { y: 0.62 },
        colors: ["#FF5A36", "#FFB800", "#16A34A", "#006879", "#F43F5E"],
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0.1, y: 0.68 },
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 0.9, y: 0.68 },
        });
      }, 220);
    } catch {
      // Ignore confetti errors in non-DOM environments
    }

    return undefined;
  }, [place, soundEnabled]);

  useEffect(() => {
    if (!place) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [place, onClose]);

  if (!place) return null;

  const meta = CATEGORY_META[place.category] || CATEGORY_META.eat;
  const mapsUrl = buildGoogleMapsUrl(place);

  const modeBadge =
    mode === "auto-lock"
      ? "Còn đúng 1 lựa chọn — Tự động chốt!"
      : mode === "quick-pick"
      ? "Bốc đại"
      : "Kết quả vòng quay";

  const handleShare = async () => {
    const shareText = `Chốt kèo hôm nay: ${place.name} (${place.area} - ${formatPrice(
      place.minPrice,
      place.maxPrice
    )})! Xem bản đồ: ${mapsUrl}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Chốt Kèo: ${place.name}`,
          text: shareText,
          url: mapsUrl,
        });
        setShareFeedback("Đã chia sẻ cho nhóm! ✓");
        window.setTimeout(() => setShareFeedback(""), 2600);
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareFeedback("Đã sao chép kèo + link Maps! ✓");
    } catch {
      setShareFeedback("Mở link Maps ở nút bên trên nhé!");
    }

    window.setTimeout(() => setShareFeedback(""), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-light-on-surface/60 p-gutter-md backdrop-blur-xs sm:items-center sm:p-gutter-lg"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
    >
      <motion.div
        data-component-id="modal-standard"
        data-component-type="modal"
        data-component-variant="standard"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-light-on-surface shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
      >
        <header className="relative mb-gutter-lg flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="inline-flex items-center gap-gutter-xs self-start rounded-full bg-light-secondary-container px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container">
              {modeBadge}
            </span>

            <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="font-label text-label-md">{meta.label}</span>
              <span>•</span>
              <span className="font-label text-label-md">{place.area}</span>
            </div>

            <h2
              id="result-modal-title"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface"
            >
              {place.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng kết quả"
            className="inline-flex h-touch-min w-touch-min shrink-0 items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface transition-colors hover:bg-light-surface-container dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>

        <div className="relative mb-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="rounded-full bg-light-surface-container-low px-gutter-md py-gutter-xs font-mono text-mono-md tabular-nums text-light-primary dark:bg-dark-surface-container dark:text-dark-primary">
              {formatPrice(place.minPrice, place.maxPrice)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Phù hợp {formatPeople(place.minPeople, place.maxPeople)}
            </span>
          </div>

          {place.description && (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {place.description}
            </p>
          )}

          {Array.isArray(place.tags) && place.tags.length > 0 && (
            <div className="flex flex-wrap gap-gutter-xs">
              {place.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <footer className="relative grid grid-cols-1 gap-gutter-sm pb-[env(safe-area-inset-bottom)] sm:grid-cols-2">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md border border-light-outline-variant px-gutter-lg py-gutter-sm text-light-on-surface transition-colors hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-headline-sm text-coral"
              aria-hidden="true"
            >
              map
            </span>
            <span className="font-label text-label-lg">Mở Google Maps</span>
          </a>

          <button
            type="button"
            onClick={onSaveHistory}
            disabled={isSaved}
            className={`inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md px-gutter-lg py-gutter-sm transition-transform active:scale-95 ${
              isSaved
                ? "bg-success text-white"
                : "bg-light-primary text-light-on-primary hover:opacity-95 dark:bg-dark-primary dark:text-dark-on-primary"
            }`}
          >
            <span
              className="material-symbols-outlined text-headline-sm"
              aria-hidden="true"
            >
              {isSaved ? "check" : "bookmark_added"}
            </span>
            <span className="font-label text-label-lg">
              {isSaved ? "Đã chốt & lưu lịch sử ✓" : "Lưu & Chốt kèo"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md border border-light-outline-variant px-gutter-lg py-gutter-sm text-light-on-surface transition-colors hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-headline-sm"
              aria-hidden="true"
            >
              share
            </span>
            <span className="font-label text-label-lg">
              {shareFeedback || "Chia sẻ kèo cho nhóm"}
            </span>
          </button>

          <button
            type="button"
            onClick={onReroll}
            className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md bg-light-surface-container-low px-gutter-lg py-gutter-sm text-light-on-surface transition-colors hover:bg-light-surface-container active:scale-95 dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            <span
              className="material-symbols-outlined text-headline-sm"
              aria-hidden="true"
            >
              refresh
            </span>
            <span className="font-label text-label-lg">
              {canReroll ? "Quay lại" : "Chọn lại tiêu chí"}
            </span>
          </button>
        </footer>
      </motion.div>
    </div>
  );
}
