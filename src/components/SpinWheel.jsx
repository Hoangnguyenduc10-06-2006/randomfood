import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_META } from "../data/placesData";
import { playTick, triggerHaptic, unlockAudio } from "../utils/sound";

const SLICE_COLORS = [
  "#FF5A36",
  "#FFB800",
  "#008398",
  "#E11D48",
  "#16A34A",
  "#7C3AED",
  "#EA580C",
  "#0284C7",
  "#D97706",
];

function getSliceColors(count) {
  const colors = [];
  for (let i = 0; i < count; i += 1) {
    let color = SLICE_COLORS[i % SLICE_COLORS.length];
    if (i === count - 1 && count > 1 && color === colors[0]) {
      color = SLICE_COLORS[(i + 2) % SLICE_COLORS.length];
    }
    colors.push(color);
  }
  return colors;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function normalizeAngle(rad) {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

function truncateToFit(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 2 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export default function SpinWheel({
  items,
  soundEnabled,
  onToggleSound,
  onBack,
  onResult,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastSliceRef = useRef(-1);

  const [wheelSize, setWheelSize] = useState(340);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(false);

  const sliceColors = useMemo(() => getSliceColors(items.length), [items.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setWheelSize(Math.round(rect.width));
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const drawWheel = useCallback(
    (angleRad) => {
      const canvas = canvasRef.current;
      if (!canvas || items.length === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const size = wheelSize;
      const targetPx = Math.round(size * dpr);

      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const outerRadius = size / 2 - 4;
      const hubRadius = 48;
      const sliceCount = items.length;
      const sliceAngle = (Math.PI * 2) / sliceCount;

      for (let i = 0; i < sliceCount; i += 1) {
        const start = angleRad + i * sliceAngle;
        const end = start + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outerRadius, start, end);
        ctx.closePath();
        ctx.fillStyle = sliceColors[i];
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();

        const mid = start + sliceAngle / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(mid);

        const baseFont =
          size < 320
            ? sliceCount > 7
              ? 10.5
              : 11.5
            : sliceCount > 7
            ? 12
            : 13.5;
        ctx.font = `700 ${baseFont}px "Be Vietnam Pro", system-ui, sans-serif`;
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
        ctx.shadowBlur = 3;

        const textOuterEdge = outerRadius - 14;
        const maxTextWidth = Math.max(48, textOuterEdge - (hubRadius + 14));
        const label = truncateToFit(ctx, items[i].name, maxTextWidth);

        ctx.fillText(label, textOuterEdge, 0);
        ctx.restore();
      }

      ctx.restore();
    },
    [items, sliceColors, wheelSize]
  );

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const getIndexUnderPointer = (angleRad) => {
    if (items.length === 0) return 0;
    const sliceAngle = (Math.PI * 2) / items.length;
    const relative = normalizeAngle((Math.PI * 3) / 2 - angleRad);
    return Math.floor(relative / sliceAngle) % items.length;
  };

  const handleSpin = () => {
    if (isSpinning || items.length < 2) return;

    unlockAudio();
    triggerHaptic(50);

    const sliceCount = items.length;
    const sliceAngle = (Math.PI * 2) / sliceCount;

    const targetIndex = Math.floor(Math.random() * sliceCount);
    const interiorFraction = 0.18 + Math.random() * 0.64;
    const targetRelative = (targetIndex + interiorFraction) * sliceAngle;
    const desiredMod = normalizeAngle((Math.PI * 3) / 2 - targetRelative);

    const startRotation = rotationRef.current;
    const currentMod = normalizeAngle(startRotation);
    const deltaToDesired = normalizeAngle(desiredMod - currentMod);
    const extraTurns = (7 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const totalDelta = extraTurns + deltaToDesired;

    const duration = 4800;
    const startTime = performance.now();
    lastSliceRef.current = getIndexUnderPointer(startRotation);
    setIsSpinning(true);

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutQuart(progress);

      const currentAngle = startRotation + totalDelta * eased;
      rotationRef.current = currentAngle;
      drawWheel(currentAngle);

      const currentSlice = getIndexUnderPointer(currentAngle);
      if (currentSlice !== lastSliceRef.current) {
        lastSliceRef.current = currentSlice;
        if (soundEnabled) {
          playTick(1.15 - progress * 0.45);
        }
        setPointerKick(true);
        window.setTimeout(() => setPointerKick(false), 75);
      }

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsSpinning(false);
        triggerHaptic([40, 40, 70]);
        const finalIndex = getIndexUnderPointer(currentAngle);
        const winner = items[finalIndex] || items[targetIndex];
        onResult(winner);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  return (
    <>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-gutter-xl px-gutter-lg py-gutter-xl pb-28">
        {/* Top Control Bar */}
        <section className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onBack}
              disabled={isSpinning}
              className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md text-light-on-surface hover:bg-light-surface-container-low disabled:pointer-events-none disabled:opacity-40 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
            >
              <span
                className="material-symbols-outlined text-headline-sm"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span className="font-label text-label-md">Sửa danh sách</span>
            </button>

            <span className="inline-flex min-h-touch-min items-center rounded-full bg-light-secondary-container px-gutter-md font-label text-label-md tabular-nums text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container">
              {items.length} ứng viên
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex min-h-touch-min items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface"
          >
            <span
              className="material-symbols-outlined text-headline-sm text-coral"
              aria-hidden="true"
            >
              {soundEnabled ? "volume_up" : "volume_off"}
            </span>
            <span className="font-label text-label-md">
              {soundEnabled ? "Âm thanh: Bật" : "Âm thanh: Tắt"}
            </span>
          </button>
        </section>

        {/* Wheel + Legend Grid (1 col Mobile / 2 col Desktop) */}
        <section className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-2">
          {/* Wheel Container */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex aspect-square w-full max-w-[90vw] items-center justify-center sm:max-w-[400px]">
              {/* 12 o'clock Pointer */}
              <div
                className={`pointer-events-none absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-md transition-transform duration-75 ${
                  pointerKick ? "-rotate-12 scale-105" : "rotate-0"
                }`}
              >
                <svg
                  width="36"
                  height="40"
                  viewBox="0 0 36 40"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M18 38L4 10C2.5 7 4.7 3 8 3H28C31.3 3 33.5 7 32 10L18 38Z"
                    fill="#FF5A36"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                </svg>
              </div>

              {/* HiDPI Canvas Wheel */}
              <div
                ref={containerRef}
                className="h-full w-full overflow-hidden rounded-full border-4 border-light-surface-container-lowest shadow-xl dark:border-dark-surface-container-low"
              >
                <canvas
                  ref={canvasRef}
                  onClick={handleSpin}
                  className="block h-full w-full cursor-pointer"
                />
              </div>

              {/* Center Spin Button */}
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="absolute z-20 flex h-24 w-24 flex-col items-center justify-center gap-0.5 rounded-full border-4 border-coral bg-light-surface-container-lowest shadow-lg transition-transform duration-state-change hover:scale-105 active:scale-95 disabled:opacity-75 dark:bg-dark-surface-container-low"
              >
                <span className="px-1 text-center font-label text-label-md leading-tight text-light-primary dark:text-dark-primary">
                  {isSpinning ? "ĐANG QUAY" : "QUAY NGAY"}
                </span>
              </button>
            </div>
          </div>

          {/* Legend Card */}
          <article
            data-component-id="card-elevated"
            data-component-type="card"
            data-component-variant="elevated"
            className="flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Danh sách trên vòng quay
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tỷ lệ đều nhau
              </span>
            </header>

            <div className="flex flex-wrap gap-gutter-sm">
              {items.map((item, idx) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.eat;
                return (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs text-light-on-surface dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: sliceColors[idx] }}
                    />
                    <span className="max-w-[180px] truncate font-label text-label-sm">
                      {item.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      ({meta.label})
                    </span>
                  </span>
                );
              })}
            </div>
          </article>
        </section>
      </div>

      {/* Sticky Bottom Bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-light-outline-variant bg-light-surface-container-lowest/95 pt-gutter-md pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md px-gutter-lg">
          <span className="min-w-0 truncate font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isSpinning
              ? "Đang quay... chuẩn bị chốt kèo!"
              : "Chạm nút để tìm kèo hôm nay"}
          </span>

          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            data-component-id="button-primary"
            data-component-type="button"
            data-component-variant="primary"
            className="inline-flex min-h-touch-min shrink-0 items-center justify-center gap-gutter-xs rounded-md bg-light-primary px-gutter-xl py-gutter-md text-light-on-primary shadow-sm transition-transform duration-state-change hover:opacity-95 active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:bg-dark-primary dark:text-dark-on-primary"
          >
            <span
              className={`material-symbols-outlined text-headline-sm ${
                isSpinning ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            >
              {isSpinning ? "progress_activity" : "casino"}
            </span>
            <span className="font-label text-label-lg">
              {isSpinning ? "Đang quay..." : "QUAY NGAY!"}
            </span>
          </button>
        </div>
      </footer>
    </>
  );
}
