export function cleanDisplayName(value = "") {
  return String(value ?? "")
    .replace(/\[demo\]|\(demo\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatSalary(amount) {
  if (amount == null || amount === "") {
    return "Not disclosed";
  }

  const salary = Number(amount);

  if (!Number.isFinite(salary)) {
    return "Not disclosed";
  }

  if (salary >= 100000) {
    return `\u20B9${(salary / 100000).toFixed(2)} LPA`;
  }

  return `${formatCurrency(salary)} / year`;
}

export function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(String(value).replace(" ", "T"));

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
  return (
    cleanDisplayName(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "C"
  );
}