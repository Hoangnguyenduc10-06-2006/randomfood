import { motion } from "framer-motion";
import {
  BUDGET_SLIDER,
  CATEGORY_OPTIONS,
  FOOD_STYLE_OPTIONS,
  PEOPLE_SLIDER,
} from "../data/placesData";
import { formatShortVnd } from "../utils/filterPlaces";

function getGroupTier(count) {
  if (!count || count <= 0) return "Mọi nhóm";
  if (count === 1) return "1 mình";
  if (count === 2) return "2 người (Cặp đôi)";
  if (count <= 5) return "Nhóm 3 - 5";
  return "Nhóm đông 6+";
}

const INSPIRATION_CARDS = [
  {
    id: "eat",
    label: "Ăn",
    icon: "restaurant",
    image: "/images/place_bun_cha.jpg",
    alt: "Ăn uống ngon Hà Nội",
  },
  {
    id: "drink",
    label: "Uống",
    icon: "local_bar",
    image: "/images/place_westlake_cafe.jpg",
    alt: "Đồ uống chill Hà Nội",
  },
  {
    id: "play",
    label: "Giải trí",
    icon: "sports_esports",
    image: "/images/place_boardgame.jpg",
    alt: "Giải trí tụ tập nhóm bạn",
  },
  {
    id: "vivu",
    label: "Vi vu",
    icon: "directions_bike",
    image: "/images/home_food_bg.jpg",
    alt: "Vi vu dạo phố Hà Nội",
  },
];

export default function FilterStep({
  filters,
  onChangeFilters,
  onResetFilters,
  areas,
  matchCount,
  onContinue,
  onQuickPick,
  onOpenAddModal,
}) {
  const updateFilter = (key, value) => {
    onChangeFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "category" && value !== "eat") {
        next.foodStyle = "all";
      }
      return next;
    });
  };

  const toggleFoodStyle = (styleId) => {
    onChangeFilters((prev) => ({
      ...prev,
      foodStyle: prev.foodStyle === styleId && styleId !== "all" ? "all" : styleId,
    }));
  };

  const budgetNumeric = typeof filters.budget === "number" ? filters.budget : 0;
  const peopleNumeric = typeof filters.people === "number" ? filters.people : 0;

  const stepPeople = (delta) => {
    const next = Math.max(
      0,
      Math.min(PEOPLE_SLIDER.max, peopleNumeric + delta)
    );
    updateFilter("people", next === 0 ? null : next);
  };

  const pillClass = (selected) =>
    selected
      ? "inline-flex items-center justify-center min-h-touch-min px-gutter-lg py-gutter-sm rounded-full border border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary transition-colors duration-state-change ease-state-change active:scale-95"
      : "inline-flex items-center justify-center min-h-touch-min px-gutter-lg py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change active:scale-95";

  return (
    <>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-gutter-lg py-gutter-xl pb-28">
        {/* Hero Banner + Lazy Mode (with vibrant food/hangout photography) */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          className="relative flex flex-col gap-gutter-lg overflow-hidden rounded-2xl border border-light-outline-variant p-gutter-xl shadow-md dark:border-dark-outline-variant lg:flex-row lg:items-center lg:justify-between"
        >
          <img
            src="/images/filter_hero_banner.jpg"
            alt="Bàn tiệc ăn uống và giải trí Hà Nội"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-dark-surface/95 via-dark-surface/80 to-dark-surface/55"
          />

          <div className="relative z-10 flex max-w-xl flex-col gap-gutter-sm">
            <span
              data-component-id="badge-status"
              data-component-type="badge"
              data-component-variant="status"
              className="inline-flex items-center gap-gutter-xs self-start rounded-full bg-light-secondary-container px-gutter-md py-gutter-xs text-light-on-secondary-container shadow-sm"
            >
              <span
                className="material-symbols-outlined text-body-md"
                aria-hidden="true"
              >
                bolt
              </span>
              <span className="font-label text-label-sm">
                Hà Nội • Chốt nhanh trong 30 giây
              </span>
            </span>

            <h1 className="font-headline text-display-lg-mobile text-balance text-dark-on-surface lg:text-display-lg">
              Hôm nay ăn gì, chơi gì?
            </h1>

            <p className="font-body text-body-md text-pretty text-dark-on-surface/90">
              Chọn nhanh vài tiêu chí bên dưới để lọc quán chuẩn gu cả nhóm, hoặc
              bấm nút lười để hệ thống chọn ngẫu nhiên ngay.
            </p>
          </div>

          <button
            type="button"
            onClick={onQuickPick}
            disabled={matchCount === 0}
            data-component-id="button-secondary"
            data-component-type="button"
            data-component-variant="secondary"
            className="relative z-10 inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-sm rounded-xl bg-light-secondary-container px-gutter-xl py-gutter-md text-light-on-secondary-container shadow-md transition-transform duration-state-change hover:opacity-95 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              shuffle
            </span>
            <span className="font-label text-label-lg">
              Bốc đại 1 kèo luôn!
            </span>
          </button>
        </motion.section>

        {/* Visual Category Inspiration Strip */}
        <section
          aria-label="Gợi ý nhanh theo không khí"
          className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-4 sm:gap-gutter-md"
        >
          {INSPIRATION_CARDS.map((card) => {
            const active = filters.category === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  updateFilter("category", active ? "all" : card.id)
                }
                className={`group relative h-24 overflow-hidden rounded-xl border text-left shadow-sm transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral sm:h-32 ${
                  active
                    ? "border-coral ring-2 ring-coral/60"
                    : "border-light-outline-variant dark:border-dark-outline-variant"
                }`}
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  className="h-full w-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-dark-surface/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-gutter-xs p-gutter-sm sm:p-gutter-md">
                  <span
                    className="material-symbols-outlined text-body-lg text-warm-yellow"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                  <span className="font-label text-label-sm text-dark-on-surface sm:text-label-md">
                    {card.label}
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Bento Filter Blocks (1 col Mobile / 2 col Desktop) */}
        <section
          aria-label="Bộ lọc tiêu chí"
          className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2"
        >
          {/* Block 1: Nhu cầu */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="relative flex flex-col gap-gutter-md overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-coral/10"
            />
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute -bottom-3 -right-3 text-[84px] text-coral/10"
            >
              restaurant
            </span>

            <header className="relative flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-coral/15 text-light-primary dark:text-dark-primary">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    restaurant
                  </span>
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Nhu cầu
                </h2>
              </div>
              <span className="rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
                Chạm 1 lần
              </span>
            </header>

            <div className="relative flex flex-wrap gap-gutter-sm">
              {CATEGORY_OPTIONS.map((opt) => {
                const selected = filters.category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateFilter("category", opt.id)}
                    className={pillClass(selected)}
                  >
                    <span className="font-label text-label-md">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Sub-card (chỉ hiện khi chọn Ăn): Kiểu ăn */}
          {filters.category === "eat" && (
            <motion.article
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.18 }}
              data-component-id="card-elevated"
              data-component-type="card"
              data-component-variant="elevated"
              className="relative flex flex-col gap-gutter-md overflow-hidden rounded-xl border border-coral/40 bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-coral/40 dark:bg-dark-surface-container-low"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-warm-yellow/15"
              />
              <span
                aria-hidden="true"
                className="material-symbols-outlined pointer-events-none absolute -bottom-3 -right-3 text-[84px] text-coral/10"
              >
                lunch_dining
              </span>

              <header className="relative flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm dark:border-dark-outline-variant/60">
                <div className="flex items-center gap-gutter-md">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-coral/15 text-light-primary dark:text-dark-primary">
                    <span
                      className="material-symbols-outlined text-headline-md"
                      aria-hidden="true"
                    >
                      lunch_dining
                    </span>
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                    Kiểu ăn
                  </h2>
                </div>
                <span className="rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
                  Chạm lại để bỏ lọc
                </span>
              </header>

              <div className="relative flex flex-wrap gap-gutter-sm">
                {FOOD_STYLE_OPTIONS.map((opt) => {
                  const selected = (filters.foodStyle || "all") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleFoodStyle(opt.id)}
                      className={pillClass(selected)}
                    >
                      <span className="font-label text-label-md">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.article>
          )}

          {/* Block 2: Ngân sách / người (Slider mỗi nấc 50k) */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="relative flex flex-col gap-gutter-md overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-warm-yellow/15"
            />
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute -bottom-3 -right-3 text-[84px] text-warm-yellow/15"
            >
              payments
            </span>

            <header className="relative flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-warm-yellow/20 text-light-secondary dark:text-dark-secondary">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    payments
                  </span>
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Ngân sách / người
                </h2>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
                Mỗi nấc 50k
              </span>
            </header>

            <div className="relative flex flex-col gap-gutter-md pt-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mức tối đa / người
                </span>
                <span className="rounded-full bg-warm-yellow/20 px-gutter-md py-gutter-xs font-mono text-label-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {budgetNumeric === 0
                    ? "Thoải mái"
                    : `≤ ${formatShortVnd(budgetNumeric)}`}
                </span>
              </div>

              <div className="flex min-h-touch-min items-center">
                <input
                  type="range"
                  min={0}
                  max={BUDGET_SLIDER.max}
                  step={BUDGET_SLIDER.step}
                  value={budgetNumeric}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateFilter("budget", val === 0 ? null : val);
                  }}
                  aria-label="Ngân sách tối đa mỗi người (bước 50k)"
                  className="h-2 w-full cursor-pointer rounded-full bg-light-surface-container-high accent-light-primary dark:bg-dark-surface-container-high dark:accent-dark-primary"
                />
              </div>

              <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>Thoải mái</span>
                <span>150k</span>
                <span>300k</span>
                <span>450k</span>
                <span>600k</span>
              </div>
            </div>
          </article>

          {/* Block 3: Số lượng người (Stepper 1 - 10) */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="relative flex flex-col gap-gutter-md overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-light-tertiary-container/60 dark:bg-dark-tertiary-container/40"
            />
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute -bottom-3 -right-3 text-[84px] text-light-tertiary/10 dark:text-dark-tertiary/10"
            >
              group
            </span>

            <header className="relative flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    group
                  </span>
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Số lượng người
                </h2>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
                {getGroupTier(peopleNumeric)}
              </span>
            </header>

            <div className="relative flex items-center justify-between gap-gutter-md pt-gutter-xs">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  {peopleNumeric === 0 ? "Bất kỳ" : `${peopleNumeric} người`}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Nhấn + / - để chỉnh số thành viên
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => stepPeople(-PEOPLE_SLIDER.step)}
                  disabled={peopleNumeric <= 0}
                  aria-label="Giảm số lượng người"
                  className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low active:scale-95 disabled:opacity-40 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
                >
                  <span
                    className="material-symbols-outlined text-headline-sm"
                    aria-hidden="true"
                  >
                    remove
                  </span>
                </button>

                <span className="min-w-[2.5rem] text-center font-mono text-headline-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {peopleNumeric}
                </span>

                <button
                  type="button"
                  onClick={() => stepPeople(PEOPLE_SLIDER.step)}
                  disabled={peopleNumeric >= PEOPLE_SLIDER.max}
                  aria-label="Tăng số lượng người"
                  className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-high active:scale-95 disabled:opacity-40 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
                >
                  <span
                    className="material-symbols-outlined text-headline-sm"
                    aria-hidden="true"
                  >
                    add
                  </span>
                </button>
              </div>
            </div>
          </article>

          {/* Block 4: Khu vực (Hà Nội) */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="relative flex flex-col gap-gutter-md overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-coral/10"
            />
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute -bottom-3 -right-3 text-[84px] text-coral/10"
            >
              location_on
            </span>

            <header className="relative flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-coral/15 text-light-primary dark:text-dark-primary">
                  <span
                    className="material-symbols-outlined text-headline-md"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Khu vực (Hà Nội)
                </h2>
              </div>
              <span className="rounded-full bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
                Tùy chọn
              </span>
            </header>

            <div className="relative flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                aria-pressed={filters.area === "all"}
                onClick={() => updateFilter("area", "all")}
                className={pillClass(filters.area === "all")}
              >
                <span className="font-label text-label-md">Tất cả</span>
              </button>
              {areas.map((area) => {
                const selected = filters.area === area;
                return (
                  <button
                    key={area}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateFilter("area", area)}
                    className={pillClass(selected)}
                  >
                    <span className="font-label text-label-md">{area}</span>
                  </button>
                );
              })}
            </div>
          </article>
        </section>

        {/* Empty State (0 results) */}
        {matchCount === 0 && (
          <motion.section
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-gutter-md rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container">
              <span
                className="material-symbols-outlined text-headline-lg"
                aria-hidden="true"
              >
                search_off
              </span>
            </span>

            <div className="flex max-w-md flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Không tìm thấy địa điểm khớp tiêu chí
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Hãy thử nới lỏng bộ lọc hoặc tự thêm quán ruột của nhóm vào danh
                sách ngay.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-sm text-light-on-surface hover:bg-light-surface-container-low active:scale-95 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  aria-hidden="true"
                >
                  restart_alt
                </span>
                <span className="font-label text-label-lg">Đặt lại bộ lọc</span>
              </button>

              <button
                type="button"
                onClick={onOpenAddModal}
                data-component-id="button-with-icon"
                data-component-type="button"
                data-component-variant="with-icon"
                className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-md bg-light-primary px-gutter-lg py-gutter-sm text-light-on-primary active:scale-95 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  aria-hidden="true"
                >
                  add_location_alt
                </span>
                <span className="font-label text-label-lg">
                  + Thêm quán của nhóm
                </span>
              </button>
            </div>
          </motion.section>
        )}
      </div>

      {/* Sticky Bottom Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-light-outline-variant bg-light-surface-container-lowest/95 pt-gutter-md pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md px-gutter-lg">
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-label text-label-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
              Tìm thấy {matchCount} lựa chọn phù hợp
            </span>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="self-start text-left font-label text-label-sm text-light-primary hover:underline dark:text-dark-primary"
            >
              + Thêm quán của nhóm
            </button>
          </div>

          <button
            type="button"
            onClick={onContinue}
            disabled={matchCount === 0}
            data-component-id="button-primary"
            data-component-type="button"
            data-component-variant="primary"
            className="inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-xs rounded-md bg-light-primary px-gutter-xl py-gutter-md text-light-on-primary shadow-sm transition-transform duration-state-change ease-state-change hover:opacity-95 active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:bg-dark-primary dark:text-dark-on-primary"
          >
            <span className="font-label text-label-lg">Tiếp tục lọc kèo →</span>
          </button>
        </div>
      </footer>
    </>
  );
}
