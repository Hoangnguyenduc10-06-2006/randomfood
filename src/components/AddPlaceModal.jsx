import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CATEGORY_OPTIONS } from "../data/placesData";

const BUDGET_PRESETS = [
  { id: "under50", label: "Dưới 50k", minPrice: 25000, maxPrice: 50000 },
  { id: "50to150", label: "50k - 150k", minPrice: 50000, maxPrice: 150000 },
  { id: "150to300", label: "150k - 300k", minPrice: 150000, maxPrice: 300000 },
  { id: "over300", label: "Trên 300k", minPrice: 320000, maxPrice: 550000 },
];

const AREA_SUGGESTIONS = [
  "Hoàn Kiếm",
  "Đống Đa",
  "Cầu Giấy",
  "Ba Đình",
  "Tây Hồ",
  "Hai Bà Trưng",
  "Thanh Xuân",
];

export default function AddPlaceModal({
  isOpen,
  defaultArea,
  defaultCategory,
  onClose,
  onAddPlace,
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("eat");
  const [budgetId, setBudgetId] = useState("50to150");
  const [area, setArea] = useState("Hoàn Kiếm");
  const [description, setDescription] = useState("");
  const [saveToStorage, setSaveToStorage] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setCategory(
      defaultCategory && defaultCategory !== "all" ? defaultCategory : "eat"
    );
    setBudgetId("50to150");
    setArea(defaultArea && defaultArea !== "all" ? defaultArea : "Hoàn Kiếm");
    setDescription("");
    setSaveToStorage(true);
    setError("");
  }, [isOpen, defaultArea, defaultCategory]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pillClass = (selected) =>
    selected
      ? "inline-flex items-center justify-center min-h-touch-min px-gutter-lg py-gutter-sm rounded-full border border-light-primary bg-light-primary text-light-on-primary dark:border-dark-primary dark:bg-dark-primary dark:text-dark-on-primary transition-colors duration-state-change"
      : "inline-flex items-center justify-center min-h-touch-min px-gutter-lg py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container transition-colors duration-state-change";

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nhập tên quán hoặc hoạt động trước đã nhé!");
      return;
    }

    const budget =
      BUDGET_PRESETS.find((b) => b.id === budgetId) || BUDGET_PRESETS[1];

    const newPlace = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      category,
      minPrice: budget.minPrice,
      maxPrice: budget.maxPrice,
      minPeople: 1,
      maxPeople: 12,
      area: area.trim() || "Hà Nội",
      tags: ["Quán nhóm", area.trim() || "Hà Nội"],
      description: description.trim() || "Quán ruột do nhóm tự thêm.",
      isCustom: true,
    };

    onAddPlace(newPlace, saveToStorage);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-light-on-surface/60 backdrop-blur-xs sm:items-center sm:p-gutter-lg"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-place-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-light-on-surface shadow-2xl dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface sm:rounded-2xl"
      >
        <header className="mb-gutter-lg flex items-center justify-between gap-gutter-md">
          <h2 id="add-place-title" className="font-headline text-headline-md">
            Thêm quán của nhóm
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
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

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-gutter-md pb-[env(safe-area-inset-bottom)]"
        >
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="add-name"
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
            >
              Tên quán *
            </label>
            <input
              id="add-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="VD: Bún đậu Mẹt Hàng Khay"
              className="min-h-touch-min w-full rounded-md border border-light-outline-variant bg-light-surface px-gutter-md font-body text-body-lg text-light-on-surface focus:border-coral focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
            />
            {error && (
              <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Loại hình</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {CATEGORY_OPTIONS.filter((opt) => opt.id !== "all").map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={category === opt.id}
                  onClick={() => setCategory(opt.id)}
                  className={pillClass(category === opt.id)}
                >
                  <span className="font-label text-label-md">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">Mức giá nhanh</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={budgetId === preset.id}
                  onClick={() => setBudgetId(preset.id)}
                  className={pillClass(budgetId === preset.id)}
                >
                  <span className="font-label text-label-md">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="add-district" className="font-label text-label-md">
              Khu vực
            </label>
            <input
              id="add-district"
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Nhập hoặc chọn quận"
              className="min-h-touch-min w-full rounded-md border border-light-outline-variant bg-light-surface px-gutter-md font-body text-body-lg text-light-on-surface focus:border-coral focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
            />
            <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
              {AREA_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setArea(item)}
                  className={`rounded-full px-gutter-md py-gutter-xs font-label text-label-sm transition-colors ${
                    area === item
                      ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container dark:bg-dark-surface-container dark:text-dark-on-surface-variant"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="add-note" className="font-label text-label-md">
              Ghi chú ngắn (tùy chọn)
            </label>
            <input
              id="add-note"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: Có điều hòa, gửi xe miễn phí"
              className="min-h-touch-min w-full rounded-md border border-light-outline-variant bg-light-surface px-gutter-md font-body text-body-lg text-light-on-surface focus:border-coral focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
            />
          </div>

          <label className="inline-flex min-h-touch-min cursor-pointer items-center justify-between gap-gutter-md py-gutter-xs">
            <span className="font-body text-body-md">Lưu lại cho lần sau</span>
            <input
              type="checkbox"
              checked={saveToStorage}
              onChange={(e) => setSaveToStorage(e.target.checked)}
              className="h-5 w-5 rounded accent-coral"
            />
          </label>

          <button
            type="submit"
            className="min-h-touch-min w-full rounded-md bg-light-primary px-gutter-xl py-gutter-md font-label text-label-lg text-light-on-primary transition-transform hover:opacity-95 active:scale-95 dark:bg-dark-primary dark:text-dark-on-primary"
          >
            Thêm vào kèo ngay
          </button>
        </form>
      </motion.div>
    </div>
  );
}
