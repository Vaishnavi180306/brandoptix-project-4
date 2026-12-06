export function formatCategory(slug) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatPrice(value, decimals = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

// Shown for products added through the form (the API does not store images)
export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23efecff'/%3E%3Cpath d='M22 54l12-14 9 10 6-7 9 11z' fill='%237357ff' opacity='.6'/%3E%3Ccircle cx='54' cy='28' r='6' fill='%237357ff' opacity='.6'/%3E%3C/svg%3E";
