import { SUPPORTED_CURRENCIES } from "../constants/categories";

export function formatCurrency(amount, currencyCode = "TRY") {
  const currency = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = currency?.symbol ?? currencyCode;
  const formatted = new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  const sign = amount < 0 ? "-" : "";
  return `${sign}${symbol}${formatted}`;
}

export function formatDate(timestamp) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function formatDateRelative(timestamp) {
  const d = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) {
    return "BUGÜN";
  } else if (d.toDateString() === yesterday.toDateString()) {
    return "DÜN";
  }

  const formatted = formatDate(timestamp);
  return formatted.toUpperCase();
}

export function groupTransactionsByDate(transactions) {
  return transactions.reduce((groups, tx) => {
    const dateKey = formatDateRelative(tx.date);
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(tx);
    return groups;
  }, {});
}

