import { useRef } from "react";
import { motion } from "framer-motion";

export default function HomeScreen({ onStart }) {
  const stageRef = useRef(null);
  const bgLayerRef = useRef(null);

  const handleTilt = (clientX, clientY) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const stage = stageRef.current;
    const bgLayer = bgLayerRef.current;
    if (!stage || !bgLayer) return;

    const rect = stage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    const rotateY = (x * 10).toFixed(2);
    const rotateX = (-y * 10).toFixed(2);
    bgLayer.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  };

  const resetTilt = () => {
    if (bgLayerRef.current) {
      bgLayerRef.current.style.transform =
        "rotateX(0deg) rotateY(0deg) scale(1)";
    }
  };

  return (
    <div
      id="home-stage"
      ref={stageRef}
      onMouseMove={(e) => handleTilt(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches?.[0]) {
          handleTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onMouseLeave={resetTilt}
      className="home-root relative flex flex-col justify-between overflow-hidden bg-dark-surface font-body text-dark-on-surface antialiased selection:bg-coral/30"
    >
      {/* 3D Background Food Image + Floating Depth Cards + Contrast Scrim */}
      <div
        id="bg-3d-layer"
        ref={bgLayerRef}
        className="bg-3d-stage pointer-events-none absolute inset-0"
      >
        <img
          src="/images/home_food_bg.jpg"
          alt="Mâm đồ ăn đường phố Hà Nội hấp dẫn"
          className="bg-3d-auto h-full w-full object-cover"
        />

        {/* Floating 3D Depth Food Cards */}
        <div
          aria-hidden="true"
          className="card-3d-float-1 absolute right-8 top-24 hidden h-24 w-36 overflow-hidden rounded-xl border-2 border-dark-on-surface/30 opacity-85 shadow-2xl sm:block lg:right-20"
        >
          <img
            src="/images/place_bun_cha.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="card-3d-float-2 absolute right-5 top-28 h-20 w-28 overflow-hidden rounded-xl border-2 border-warm-yellow/60 opacity-85 shadow-2xl sm:right-28 sm:top-56 sm:h-24 sm:w-32 lg:right-44"
        >
          <img
            src="/images/place_pho.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/75 to-dark-surface/40"
      />

      {/* Top Brand Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-gutter-lg py-gutter-lg pt-[max(16px,env(safe-area-inset-top))]">
        <div className="inline-flex min-h-touch-min items-center gap-gutter-sm">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-coral text-light-on-primary shadow-md">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              casino
            </span>
          </span>
          <span className="font-headline text-headline-md text-dark-on-surface">
            Chốt Kèo!
          </span>
        </div>

        <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dark-outline-variant bg-dark-surface-container-low/90 px-gutter-md py-gutter-xs text-dark-on-surface">
          <span
            className="material-symbols-outlined text-body-md text-warm-yellow"
            aria-hidden="true"
          >
            location_on
          </span>
          <span className="font-label text-label-sm">Hà Nội</span>
        </span>
      </header>

      {/* Bottom-Anchored Hero Content (Mobile-first 1-hand reach) */}
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-gutter-xl px-gutter-lg pt-section pb-[max(28px,env(safe-area-inset-bottom))]"
      >
        <div className="flex max-w-xl flex-col gap-gutter-md">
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
              restaurant
            </span>
            <span className="font-label text-label-sm">Ăn gì cũng được</span>
          </span>

          <h1 className="font-headline text-display-lg-mobile text-balance text-dark-on-surface lg:text-display-lg">
            Ăn gì cũng được, miễn là chốt nhanh!
          </h1>

          <p className="font-body text-body-lg text-pretty text-dark-on-surface/90">
            Hết cảnh cả nhóm nhìn nhau không biết ăn gì, chơi gì. Chọn nhanh tiêu
            chí, gạch món ghét và quay một phát ăn ngay.
          </p>
        </div>

        {/* Quick Highlights */}
        <div className="flex flex-wrap gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dark-outline-variant bg-dark-surface-container-low/90 px-gutter-md py-gutter-xs text-dark-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-warm-yellow"
              aria-hidden="true"
            >
              tune
            </span>
            <span className="font-label text-label-md">
              Lọc theo ví &amp; số người
            </span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dark-outline-variant bg-dark-surface-container-low/90 px-gutter-md py-gutter-xs text-dark-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-warm-yellow"
              aria-hidden="true"
            >
              casino
            </span>
            <span className="font-label text-label-md">
              Vòng quay công bằng
            </span>
          </span>
        </div>

        {/* Primary CTA: Luôn và ngay */}
        <div className="flex flex-col items-stretch gap-gutter-md pt-gutter-xs sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onStart}
            data-component-id="button-primary"
            data-component-type="button"
            data-component-variant="primary"
            className="inline-flex min-h-touch-min items-center justify-center gap-gutter-sm rounded-xl bg-light-primary px-gutter-xl py-gutter-lg text-light-on-primary shadow-lg transition-transform duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-yellow active:scale-95"
          >
            <span className="font-label text-label-lg">Luôn và ngay</span>
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
        </div>
      </motion.main>
    </div>
  );
}
