const STEPS = [
  { id: 1, label: "1. Tiêu chí" },
  { id: 2, label: "2. Gạch bỏ" },
  { id: 3, label: "3. Vòng quay" },
];

export default function AppHeader({
  step,
  canReachStep2,
  canReachStep3,
  soundEnabled,
  theme,
  historyCount,
  onGoHome,
  onStepClick,
  onToggleSound,
  onToggleTheme,
  onOpenHistory,
}) {
  const isStepReachable = (id) => {
    if (id === 1) return true;
    if (id === 2) return canReachStep2;
    if (id === 3) return canReachStep3;
    return false;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface-container-lowest/95 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low/95">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-gutter-md px-gutter-lg">
        {/* Left: Logo + App Name */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-touch-min items-center gap-gutter-sm rounded-full pr-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-coral text-light-on-primary shadow-sm">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              casino
            </span>
          </span>
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Chốt Kèo!
          </span>
        </button>

        {/* Center (Desktop): 3-Step Progress */}
        <nav
          aria-label="Tiến trình 3 bước"
          className="hidden items-center gap-gutter-sm lg:flex"
        >
          {STEPS.map((item, idx) => {
            const active = step === item.id;
            const reachable = isStepReachable(item.id);

            return (
              <div key={item.id} className="flex items-center gap-gutter-sm">
                {idx > 0 && (
                  <span
                    className="material-symbols-outlined text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                )}
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onStepClick(item.id)}
                  className={`inline-flex items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs transition-colors duration-state-change ${
                    active
                      ? "border border-light-primary/30 bg-light-primary/10 text-light-primary dark:border-dark-primary/30 dark:bg-dark-primary/15 dark:text-dark-primary"
                      : reachable
                      ? "bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                      : "cursor-not-allowed bg-light-surface-container-low text-light-on-surface-variant/50 dark:bg-dark-surface-container dark:text-dark-on-surface-variant/45"
                  }`}
                >
                  <span className="font-label text-label-md">{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>

        {/* Right: 3 Quick Utility Buttons (44x44px) */}
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Bật hoặc tắt âm thanh vòng quay"
            className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95 dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              {soundEnabled ? "volume_up" : "volume_off"}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Chuyển đổi giao diện Sáng hoặc Tối"
            className="inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95 dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              {theme === "dark" ? "light_mode" : "dark_mode"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label="Mở lịch sử chốt kèo"
            className="relative inline-flex h-touch-min w-touch-min items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95 dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:bg-dark-surface-container-high"
          >
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              history
            </span>
            {historyCount > 0 && (
              <span
                data-component-id="badge-numeric"
                data-component-type="badge"
                data-component-variant="numeric"
                role="status"
                className="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-light-primary/30 bg-light-primary px-gutter-xs tabular-nums text-light-on-primary dark:border-dark-primary/30 dark:bg-dark-primary dark:text-dark-on-primary"
              >
                <span className="font-label text-label-sm">{historyCount}</span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sub-bar: 3-Step Progress */}
      <div className="border-t border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container-low lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-xs px-gutter-lg py-gutter-sm">
          {STEPS.map((item, idx) => {
            const active = step === item.id;
            const reachable = isStepReachable(item.id);
            return (
              <div key={item.id} className="contents">
                {idx > 0 && (
                  <span
                    className="material-symbols-outlined text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                )}
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onStepClick(item.id)}
                  className={`inline-flex items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs transition-colors ${
                    active
                      ? "border border-light-primary/30 bg-light-primary/10 text-light-primary dark:border-dark-primary/30 dark:bg-dark-primary/15 dark:text-dark-primary"
                      : reachable
                      ? "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      : "cursor-not-allowed text-light-on-surface-variant/45 dark:text-dark-on-surface-variant/40"
                  }`}
                >
                  <span className="font-label text-label-sm">{item.label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
