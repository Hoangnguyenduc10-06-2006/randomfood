export function matchesBudget(place, budget) {
  if (budget === null || budget === undefined || budget === "any") return true;
  if (typeof budget === "number") {
    return place.minPrice <= budget;
  }
  return true;
}

export function matchesPeople(place, people) {
  if (people === null || people === undefined) return true;
  if (typeof people === "number") {
    return place.minPeople <= people && place.maxPeople >= people;
  }
  return true;
}

export function filterPlaces(places, filters) {
  const {
    category = "all",
    foodStyle = "all",
    budget = null,
    people = null,
    area = "all",
  } = filters || {};
  return places.filter((place) => {
    if (category !== "all" && place.category !== category) return false;
    if (
      category === "eat" &&
      foodStyle &&
      foodStyle !== "all" &&
      place.foodStyle &&
      place.foodStyle !== foodStyle
    ) {
      return false;
    }
    if (!matchesBudget(place, budget)) return false;
    if (!matchesPeople(place, people)) return false;
    if (area && area !== "all" && place.area !== area) return false;
    return true;
  });
}

export function pickRandomBatch(places, maxCount = 9) {
  if (!Array.isArray(places) || places.length === 0) return [];
  const copy = [...places];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, maxCount);
}

export function formatShortVnd(amount) {
  if (amount <= 0) return "0đ";
  if (amount >= 1000000) {
    const millions = amount / 1000000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}tr`;
  }
  if (amount >= 1000) {
    return `${Math.round(amount / 1000)}k`;
  }
  return `${amount}đ`;
}

export function formatPrice(minPrice, maxPrice) {
  if (minPrice === 0 && maxPrice <= 50000) {
    return `Miễn phí - ${formatShortVnd(maxPrice)}`;
  }
  if (minPrice === maxPrice) {
    return formatShortVnd(minPrice);
  }
  return `${formatShortVnd(minPrice)} - ${formatShortVnd(maxPrice)}`;
}

export function formatPeople(minPeople, maxPeople) {
  if (minPeople === maxPeople) {
    return `${minPeople} người`;
  }
  return `${minPeople} - ${maxPeople} người`;
}

export function buildGoogleMapsUrl(place) {
  const parts = [place.name];
  if (place.area && !place.name.toLowerCase().includes(place.area.toLowerCase())) {
    parts.push(place.area);
  }
  if (!place.name.toLowerCase().includes("hà nội")) {
    parts.push("Hà Nội");
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    parts.join(", ")
  )}`;
}

export function getUniqueAreas(places) {
  const set = new Set();
  for (const place of places) {
    if (place.area && place.area.trim()) {
      set.add(place.area.trim());
    }
  }
  return Array.from(set);
}
