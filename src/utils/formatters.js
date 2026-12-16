export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatSalary(amount) {
  const salary = Number(amount);

  if (!Number.isFinite(salary)) {
    return "Not disclosed";
  }

  if (salary >= 100000) {
    return `₹${(salary / 100000).toFixed(2)} LPA`;
  }

  return `${formatCurrency(salary)} / year`;
}

export function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}