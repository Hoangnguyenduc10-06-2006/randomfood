import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { placesData } from "./data/placesData";
import {
  filterPlaces,
  getUniqueAreas,
  pickRandomBatch,
} from "./utils/filterPlaces";
import {
  loadCustomPlaces,
  loadHistory,
  loadSoundEnabled,
  loadTheme,
  saveCustomPlaces,
  saveHistory,
  saveSoundEnabled,
  saveTheme,
} from "./utils/storage";
import { unlockAudio } from "./utils/sound";
import HomeScreen from "./components/HomeScreen";
import AppHeader from "./components/AppHeader";
import FilterStep from "./components/FilterStep";
import VetoList from "./components/VetoList";
import SpinWheel from "./components/SpinWheel";
import ResultModal from "./components/ResultModal";
import AddPlaceModal from "./components/AddPlaceModal";
import HistoryDrawer from "./components/HistoryDrawer";

export default function App() {
  const [step, setStep] = useState(0);
  const [filters, setFilters] = useState({
    category: "all",
    foodStyle: "all",
    budget: null,
    people: null,
    area: "all",
  });

  const [customPlaces, setCustomPlaces] = useState(() => loadCustomPlaces());
  const [history, setHistory] = useState(() => loadHistory());
  const [theme, setTheme] = useState(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState(() => loadSoundEnabled());

  const [roundCandidates, setRoundCandidates] = useState([]);
  const [vetoedIds, setVetoedIds] = useState([]);
  const [wheelCandidates, setWheelCandidates] = useState([]);

  const [resultState, setResultState] = useState(null);
  const [quickPickExcludedIds, setQuickPickExcludedIds] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Sync Dark/Light theme class & PWA theme-color meta
  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", isDark ? "#0F172A" : "#F8FAFC");
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveCustomPlaces(customPlaces);
  }, [customPlaces]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const allPlaces = useMemo(
    () => [...customPlaces, ...placesData],
    [customPlaces]
  );

  const areas = useMemo(() => getUniqueAreas(allPlaces), [allPlaces]);

  const matchedPlaces = useMemo(
    () => filterPlaces(allPlaces, filters),
    [allPlaces, filters]
  );

  const handleResetFilters = () => {
    setFilters({
      category: "all",
      foodStyle: "all",
      budget: null,
      people: null,
      area: "all",
    });
    showToast("Đã đặt lại toàn bộ bộ lọc");
  };

  const handleContinueFromFilter = () => {
    if (matchedPlaces.length === 0) return;
    unlockAudio();
    const batch = pickRandomBatch(matchedPlaces, 9);
    setRoundCandidates(batch);
    setVetoedIds([]);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleQuickPick = () => {
    if (matchedPlaces.length === 0) return;
    unlockAudio();
    const picked =
      matchedPlaces[Math.floor(Math.random() * matchedPlaces.length)];
    setQuickPickExcludedIds([picked.id]);
    setResultState({ place: picked, mode: "quick-pick", saved: false });
  };

  const handleToggleVeto = (placeId) => {
    const isCurrentlyVetoed = vetoedIds.includes(placeId);
    const nextVetoed = isCurrentlyVetoed
      ? vetoedIds.filter((id) => id !== placeId)
      : [...vetoedIds, placeId];

    setVetoedIds(nextVetoed);

    if (!isCurrentlyVetoed) {
      const remaining = roundCandidates.filter(
        (item) => !nextVetoed.includes(item.id)
      );
      if (remaining.length === 1) {
        setResultState({
          place: remaining[0],
          mode: "auto-lock",
          saved: false,
        });
      }
    }
  };

  const handleShuffleBatch = () => {
    const currentIds = new Set(roundCandidates.map((p) => p.id));
    const unseen = matchedPlaces.filter((p) => !currentIds.has(p.id));
    const nextBatch =
      unseen.length >= 4
        ? pickRandomBatch(unseen, 9)
        : pickRandomBatch(matchedPlaces, 9);
    setRoundCandidates(nextBatch);
    setVetoedIds([]);
    showToast("Đã đổi danh sách gợi ý mới!");
  };

  const handleAddPlace = (newPlace, persistToStorage) => {
    if (persistToStorage) {
      setCustomPlaces((prev) => [newPlace, ...prev]);
    }
    if (step >= 2) {
      setRoundCandidates((prev) => [newPlace, ...prev]);
      showToast(`Đã thêm "${newPlace.name}" vào vòng chọn!`);
      return;
    }
    setFilters({
      category: "all",
      foodStyle: "all",
      budget: null,
      people: null,
      area: "all",
    });
    showToast(`Đã thêm "${newPlace.name}" vào danh sách!`);
  };

  const handleQuickAddPlace = (name) => {
    const quickPlace = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category: filters.category !== "all" ? filters.category : "eat",
      minPrice: 50000,
      maxPrice: 150000,
      minPeople: 1,
      maxPeople: 12,
      area: filters.area !== "all" ? filters.area : "Hà Nội",
      tags: ["Quán nhóm", "Tự chọn"],
      description: "Quán ruột do thành viên nhóm vừa thêm vào.",
      isCustom: true,
    };
    setRoundCandidates((prev) => [quickPlace, ...prev]);
    setCustomPlaces((prev) => [quickPlace, ...prev]);
    showToast(`Đã thêm "${name}" và lưu cho lần sau!`);
  };

  const handleProceedToWheel = (remainingPlaces) => {
    if (remainingPlaces.length < 2) return;
    unlockAudio();
    setWheelCandidates(remainingPlaces);
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLockSingleWinner = (place) => {
    unlockAudio();
    setResultState({ place, mode: "auto-lock", saved: false });
  };

  const handleSpinResult = (winner) => {
    setResultState({ place: winner, mode: "spin", saved: false });
  };

  const handleSaveToHistory = () => {
    if (!resultState?.place || resultState.saved) return;
    const entry = {
      ...resultState.place,
      historyId: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 30));
    setResultState((prev) => (prev ? { ...prev, saved: true } : prev));
    showToast("Đã lưu kèo vào lịch sử!");
  };

  const canReroll = useMemo(() => {
    if (!resultState) return false;
    if (resultState.mode === "spin") {
      return wheelCandidates.length > 2;
    }
    if (resultState.mode === "quick-pick") {
      return matchedPlaces.some((p) => !quickPickExcludedIds.includes(p.id));
    }
    return false;
  }, [resultState, wheelCandidates.length, matchedPlaces, quickPickExcludedIds]);

  const handleRerollFromModal = () => {
    if (!resultState?.place) return;
    const rejectedId = resultState.place.id;

    if (resultState.mode === "spin") {
      const nextWheel = wheelCandidates.filter((p) => p.id !== rejectedId);
      setVetoedIds((prev) =>
        prev.includes(rejectedId) ? prev : [...prev, rejectedId]
      );
      if (nextWheel.length >= 2) {
        setWheelCandidates(nextWheel);
        setResultState(null);
        showToast("Đã loại kèo trước, quay lại thôi!");
      } else {
        setResultState(null);
        setStep(1);
        showToast("Hết lựa chọn trên vòng quay, chọn lại tiêu chí nhé!");
      }
      return;
    }

    if (resultState.mode === "quick-pick") {
      const nextExcluded = [...quickPickExcludedIds, rejectedId];
      const pool = matchedPlaces.filter((p) => !nextExcluded.includes(p.id));
      if (pool.length > 0) {
        const nextPick = pool[Math.floor(Math.random() * pool.length)];
        setQuickPickExcludedIds([...nextExcluded, nextPick.id]);
        setResultState({ place: nextPick, mode: "quick-pick", saved: false });
      } else {
        setResultState(null);
        showToast("Đã thử hết các kèo phù hợp rồi!");
      }
      return;
    }

    setResultState(null);
    setStep(1);
  };

  const handleStepClick = (targetStep) => {
    if (targetStep === 1) {
      setStep(1);
      return;
    }
    if (targetStep === 2 && roundCandidates.length > 0) {
      setStep(2);
      return;
    }
    if (targetStep === 3 && wheelCandidates.length >= 2) {
      setStep(3);
    }
  };

  if (step === 0) {
    return (
      <HomeScreen
        onStart={() => {
          unlockAudio();
          setStep(1);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="app-shell-root flex flex-col justify-between bg-light-surface font-body text-light-on-surface antialiased selection:bg-coral/20 dark:bg-dark-surface dark:text-dark-on-surface">
      <AppHeader
        step={step}
        canReachStep2={roundCandidates.length > 0}
        canReachStep3={wheelCandidates.length >= 2}
        soundEnabled={soundEnabled}
        theme={theme}
        historyCount={history.length}
        onGoHome={() => {
          setStep(0);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onStepClick={handleStepClick}
        onToggleSound={() => {
          setSoundEnabled((prev) => {
            const next = !prev;
            showToast(
              next ? "Đã bật âm thanh vòng quay" : "Đã tắt âm thanh vòng quay"
            );
            return next;
          });
        }}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      <main className="flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col"
            >
              <FilterStep
                filters={filters}
                onChangeFilters={setFilters}
                onResetFilters={handleResetFilters}
                areas={areas}
                matchCount={matchedPlaces.length}
                onContinue={handleContinueFromFilter}
                onQuickPick={handleQuickPick}
                onOpenAddModal={() => setIsAddModalOpen(true)}
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col"
            >
              <VetoList
                candidates={roundCandidates}
                totalMatchedCount={matchedPlaces.length}
                vetoedIds={vetoedIds}
                onToggleVeto={handleToggleVeto}
                onRestoreAllVetos={() => setVetoedIds([])}
                onShuffleBatch={handleShuffleBatch}
                onBack={() => setStep(1)}
                onProceedToWheel={handleProceedToWheel}
                onLockSingleWinner={handleLockSingleWinner}
                onQuickAddPlace={handleQuickAddPlace}
                onOpenAddModal={() => setIsAddModalOpen(true)}
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="flex flex-1 flex-col"
            >
              <SpinWheel
                items={wheelCandidates}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((prev) => !prev)}
                onBack={() => setStep(2)}
                onResult={handleSpinResult}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals & Drawers */}
      <AnimatePresence>
        {resultState && (
          <ResultModal
            resultState={resultState}
            soundEnabled={soundEnabled}
            canReroll={canReroll}
            onClose={() => setResultState(null)}
            onSaveHistory={handleSaveToHistory}
            onReroll={handleRerollFromModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddModalOpen && (
          <AddPlaceModal
            isOpen={isAddModalOpen}
            defaultArea={filters.area}
            defaultCategory={filters.category}
            onClose={() => setIsAddModalOpen(false)}
            onAddPlace={handleAddPlace}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isHistoryOpen && (
          <HistoryDrawer
            isOpen={isHistoryOpen}
            history={history}
            customPlaces={customPlaces}
            onClose={() => setIsHistoryOpen(false)}
            onDeleteHistoryItem={(historyId) =>
              setHistory((prev) =>
                prev.filter((item) => item.historyId !== historyId)
              )
            }
            onClearHistory={() => setHistory([])}
            onDeleteCustomPlace={(placeId) =>
              setCustomPlaces((prev) => prev.filter((p) => p.id !== placeId))
            }
          />
        )}
      </AnimatePresence>

      {/* Stitch Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2"
          >
            <div
              role="status"
              aria-live="polite"
              data-component-id="toast-success"
              data-component-type="toast"
              data-component-variant="success"
              className="pointer-events-auto inline-flex items-center gap-gutter-sm rounded-full bg-light-on-surface px-gutter-lg py-gutter-sm text-light-surface shadow-lg dark:bg-dark-on-surface dark:text-dark-surface"
            >
              <span
                className="material-symbols-outlined text-headline-md text-warm-yellow"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span className="whitespace-nowrap font-body text-body-md">
                {toast.message}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
