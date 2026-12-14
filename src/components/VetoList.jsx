import { useState } from "react";
import { motion } from "framer-motion";
import { CATEGORY_META, getPlaceImage } from "../data/placesData";
import { formatPeople, formatPrice } from "../utils/filterPlaces";
import { triggerHaptic } from "../utils/sound";

export default function VetoList({
  candidates,
  totalMatchedCount,
  vetoedIds,
  onToggleVeto,
  onRestoreAllVetos,
  onShuffleBatch,
  onBack,
  onProceedToWheel,
  onLockSingleWinner,
  onQuickAddPlace,
  onOpenAddModal,
}) {
  const [quickName, setQuickName] = useState("");
  const vetoSet = new Set(vetoedIds);
  const remainingPlaces = candidates.filter((item) => !vetoSet.has(item.id));
  const remainingCount = remainingPlaces.length;
  const vetoCount = candidates.length - remainingCount;

  const handleQuickAddSubmit = (e) => {
    e.preventDefault();
    const trimmed = quickName.trim();
    if (!trimmed) return;
    onQuickAddPlace(trimmed);
    setQuickName("");
    triggerHaptic(30);
  };

  const handleCardToggle = (id) => {
    triggerHaptic(25);
    onToggleVeto(id);
  };

  return (
    <>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-lg px-gutter-lg py-gutter-xl pb-28">
        {/* Top Control Bar */}
        <section className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-headline-sm"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span className="font-label text-label-md">Tiêu chí</span>
            </button>

            <span
              role="status"
              className="inline-flex min-h-touch-min items-center rounded-full bg-light-secondary-container px-gutter-md font-label text-label-md tabular-nums text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
            >
              Còn {remainingCount}/{candidates.length} lựa chọn
            </span>
          </div>

          {totalMatchedCount > candidates.length && (
            <button
              type="button"
              onClick={onShuffleBatch}
              className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-headline-sm text-coral"
                aria-hidden="true"
              >
                autorenew
              </span>
              <span className="font-label text-label-md">
                Đổi danh sách khác
              </span>
            </button>
          )}
        </section>

        {/* Group Quick Add Area */}
        <section className="flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <div className="flex flex-col items-stretch gap-gutter-sm sm:flex-row sm:items-center">
            <form
              onSubmit={handleQuickAddSubmit}
              className="flex flex-1 items-center gap-gutter-sm"
            >
              <input
                type="text"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="Thêm nhanh tên quán của nhóm..."
                className="min-h-touch-min flex-1 rounded-md border border-light-outline-variant bg-light-surface px-gutter-md font-body text-body-lg text-light-on-surface focus:border-coral focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
              />
              <button
                type="submit"
                disabled={!quickName.trim()}
                className="inline-flex min-h-touch-min shrink-0 items-center justify-center rounded-md bg-light-primary px-gutter-lg font-label text-label-lg text-light-on-primary transition-transform hover:opacity-95 active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                Thêm nhanh
              </button>
            </form>

            <button
              type="button"
              onClick={onOpenAddModal}
              data-component-id="button-with-icon"
              data-component-type="button"
              data-component-variant="with-icon"
              className="inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg text-light-on-surface transition-colors hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-headline-sm text-coral"
                aria-hidden="true"
              >
                add_location_alt
              </span>
              <span className="font-label text-label-md">+ Thêm chi tiết</span>
            </button>
          </div>
        </section>

        {/* Veto Sub-status Bar */}
        {vetoCount > 0 && (
          <section className="flex items-center justify-between gap-gutter-sm rounded-lg bg-light-surface-container-low px-gutter-lg py-gutter-sm dark:bg-dark-surface-container">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Đã gạch {vetoCount} món
            </span>
            <button
              type="button"
              onClick={onRestoreAllVetos}
              className="min-h-touch-min px-gutter-md font-label text-label-md text-light-primary hover:underline dark:text-dark-primary"
            >
              Khôi phục tất cả
            </button>
          </section>
        )}

        {/* Suggestion Cards Grid (1 col Mobile / 2 col Desktop) */}
        <section
          aria-label="Danh sách địa điểm gợi ý"
          className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-2"
        >
          {candidates.map((place, index) => {
            const isVetoed = vetoSet.has(place.id);
            const meta = CATEGORY_META[place.category] || CATEGORY_META.eat;
            const imgSrc = getPlaceImage(place);

            return (
              <motion.article
                key={place.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: Math.min(index * 0.025, 0.2),
                }}
                onClick={() => handleCardToggle(place.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardToggle(place.id);
                  }
                }}
                aria-pressed={isVetoed}
                data-component-id="card-action"
                data-component-type="card"
                data-component-variant="action"
                className={`flex cursor-pointer select-none flex-col justify-between gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm transition-opacity duration-state-change dark:border-dark-outline-variant dark:bg-dark-surface-container-low ${
                  isVetoed
                    ? "opacity-50"
                    : "hover:border-light-primary dark:hover:border-dark-primary"
                }`}
              >
                <div className="relative h-40 w-full overflow-hidden rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container">
                  <img
                    src={imgSrc}
                    alt={place.name}
                    className={`h-full w-full object-cover ${
                      isVetoed ? "opacity-75 grayscale" : ""
                    }`}
                  />
                </div>

                <header className="flex items-start justify-between gap-gutter-md">
                  <div className="flex min-w-0 flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="rounded-full bg-light-tertiary-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container">
                        {meta.label}
                      </span>
                      {place.isCustom && (
                        <span className="rounded-full bg-light-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container">
                          Nhóm thêm
                        </span>
                      )}
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {place.area || "Hà Nội"}
                      </span>
                    </div>

                    <h3
                      className={`font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface ${
                        isVetoed ? "line-through" : ""
                      }`}
                    >
                      {place.name}
                    </h3>

                    {isVetoed && (
                      <span className="font-label text-label-sm text-light-error dark:text-dark-error">
                        Đã gạch • Chạm để hoàn tác
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardToggle(place.id);
                    }}
                    aria-label={
                      isVetoed
                        ? `Hoàn tác ${place.name}`
                        : `Gạch bỏ ${place.name}`
                    }
                    className={`inline-flex shrink-0 items-center justify-center transition-colors duration-state-change active:scale-90 ${
                      isVetoed
                        ? "h-touch-min rounded-full bg-light-surface-container px-gutter-md text-light-on-surface dark:bg-dark-surface-container-high dark:text-dark-on-surface"
                        : "h-touch-min w-touch-min rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {isVetoed ? (
                      <span className="font-label text-label-sm">Hoàn tác</span>
                    ) : (
                      <span
                        className="material-symbols-outlined text-headline-md"
                        aria-hidden="true"
                      >
                        close
                      </span>
                    )}
                  </button>
                </header>

                <div className="flex flex-col gap-gutter-sm">
                  <p
                    className={`font-body text-body-md text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant ${
                      isVetoed ? "line-through" : ""
                    }`}
                  >
                    {place.description || "Quán nhóm tự thêm."}
                  </p>

                  {Array.isArray(place.tags) && place.tags.length > 0 && (
                    <div className="flex flex-wrap gap-gutter-xs">
                      {place.tags.slice(0, 3).map((tag) => (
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

                <footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-sm dark:border-dark-outline-variant">
                  <span className="font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
                    {formatPrice(place.minPrice, place.maxPrice)} / người
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatPeople(place.minPeople, place.maxPeople)}
                  </span>
                </footer>
              </motion.article>
            );
          })}
        </section>
      </div>

      {/* Sticky Bottom Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-light-outline-variant bg-light-surface-container-lowest/95 pt-gutter-md pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md px-gutter-lg">
          <span className="min-w-0 truncate font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {remainingCount >= 2
              ? `Sẵn sàng quay với ${remainingCount} lựa chọn`
              : remainingCount === 1
              ? "Chỉ còn 1 quán duy nhất!"
              : "Hãy hoàn tác hoặc thêm quán mới"}
          </span>

          {remainingCount === 1 ? (
            <button
              type="button"
              onClick={() => onLockSingleWinner(remainingPlaces[0])}
              className="inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-xs rounded-md bg-success px-gutter-xl py-gutter-md text-white shadow-sm transition-transform duration-state-change hover:opacity-95 active:scale-95"
            >
              <span className="font-label text-label-lg">
                Chốt ngay kèo này!
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onProceedToWheel(remainingPlaces)}
              disabled={remainingCount < 2}
              data-component-id="button-primary"
              data-component-type="button"
              data-component-variant="primary"
              className="inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-xs rounded-md bg-light-primary px-gutter-xl py-gutter-md text-light-on-primary shadow-sm transition-transform duration-state-change ease-state-change hover:opacity-95 active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:bg-dark-primary dark:text-dark-on-primary"
            >
              <span className="font-label text-label-lg">
                {remainingCount === 0
                  ? "Chưa có lựa chọn"
                  : "Đưa vào Vòng Quay!"}
              </span>
            </button>
          )}
        </div>
      </footer>
    </>
  );
}
