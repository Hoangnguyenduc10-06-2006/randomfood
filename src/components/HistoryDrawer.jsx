import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CATEGORY_META } from "../data/placesData";
import { buildGoogleMapsUrl, formatPrice } from "../utils/filterPlaces";

function formatDateTime(isoString) {
  try {
    const date = new Date(isoString);
    const time = date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const day = date.toLocaleDateString("vi-VN");
    return `${time} • ${day}`;
  } catch {
    return "";
  }
}

export default function HistoryDrawer({
  isOpen,
  history,
  customPlaces,
  onClose,
  onDeleteHistoryItem,
  onClearHistory,
  onDeleteCustomPlace,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return undefined;
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-light-on-surface/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <motion.aside
        data-component-id="drawer-right"
        data-component-type="drawer"
        data-component-variant="right"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl pt-[max(20px,env(safe-area-inset-top))] text-light-on-surface shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
      >
        <header className="mb-gutter-lg flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md dark:border-dark-outline-variant">
          <h2 id="history-drawer-title" className="font-headline text-headline-md">
            Lịch sử chốt kèo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch sử"
            className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container dark:bg-dark-surface-container dark:text-dark-on-surface"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-gutter-xl overflow-y-auto pb-[max(24px,env(safe-area-inset-bottom))]">
          {/* Section 1: Saved History */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-sm">Các kèo đã chốt</h3>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (!confirmClear) {
                      setConfirmClear(true);
                      return;
                    }
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-touch-min px-gutter-sm font-label text-label-sm text-light-error hover:underline dark:text-dark-error"
                >
                  {confirmClear ? "Chạm lần nữa để xóa" : "Xóa tất cả"}
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="py-gutter-md font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Chưa có kèo nào được lưu. Hãy quay hoặc bốc đại 1 kèo nhé!
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {history.map((item) => {
                  const meta = CATEGORY_META[item.category] || CATEGORY_META.eat;
                  return (
                    <div
                      key={item.historyId}
                      className="flex items-start justify-between gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface"
                    >
                      <div className="flex min-w-0 flex-col gap-gutter-xs">
                        <span className="truncate font-headline text-headline-sm">
                          {item.name}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {meta.label} • {item.area || "Hà Nội"} •{" "}
                          {formatPrice(item.minPrice, item.maxPrice)}
                        </span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {formatDateTime(item.savedAt)}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-gutter-xs">
                        <a
                          href={buildGoogleMapsUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Mở Google Maps cho ${item.name}`}
                          className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-coral hover:bg-light-surface-container dark:bg-dark-surface-container"
                        >
                          <span
                            className="material-symbols-outlined text-headline-sm"
                            aria-hidden="true"
                          >
                            map
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteHistoryItem(item.historyId)}
                          aria-label={`Xóa ${item.name} khỏi lịch sử`}
                          className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                        >
                          <span
                            className="material-symbols-outlined text-headline-sm"
                            aria-hidden="true"
                          >
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 2: Saved Custom Places */}
          <section className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-md dark:border-dark-outline-variant">
            <h3 className="font-headline text-headline-sm">Quán nhóm đã lưu</h3>
            {customPlaces.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Chưa có quán tự thêm nào.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {customPlaces.map((place) => {
                  const meta = CATEGORY_META[place.category] || CATEGORY_META.eat;
                  return (
                    <div
                      key={place.id}
                      className="flex items-center justify-between gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md dark:border-dark-outline-variant dark:bg-dark-surface"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-label text-label-lg">
                          {place.name}
                        </span>
                        <span className="truncate font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {meta.label} • {place.area} •{" "}
                          {formatPrice(place.minPrice, place.maxPrice)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteCustomPlace(place.id)}
                        aria-label={`Xóa quán ${place.name}`}
                        className="inline-flex h-touch-min w-touch-min shrink-0 items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                      >
                        <span
                          className="material-symbols-outlined text-headline-sm"
                          aria-hidden="true"
                        >
                          delete
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </motion.aside>
    </div>
  );
}
