export function formatCurrency(currency, amount) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString();

  // Map common USD marker to INR symbol if desired
  if (!currency) return `₹${formatted}`;
  if (currency === "$" || currency.toUpperCase() === "USD") {
    return `₹${formatted}`;
  }

  return `${currency}${formatted}`;
}
