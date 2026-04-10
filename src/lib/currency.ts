export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "PHP", symbol: "₱", name: "Philippine Peso" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "KRW", symbol: "₩", name: "South Korean Won" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit" },
  { code: "THB", symbol: "฿", name: "Thai Baht" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah" },
  { code: "VND", symbol: "₫", name: "Vietnamese Dong" },
];

export const getCurrencyInfo = (code: string | null | undefined): CurrencyInfo => {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]; // fallback to PHP
};

export const formatCurrency = (
  amount: number,
  currencyCode: string | null | undefined,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number; showSign?: boolean }
): string => {
  const { symbol } = getCurrencyInfo(currencyCode);
  const min = options?.minimumFractionDigits ?? 2;
  const max = options?.maximumFractionDigits ?? min;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString(undefined, { minimumFractionDigits: min, maximumFractionDigits: max });

  const prefix = options?.showSign
    ? amount > 0
      ? "+"
      : amount < 0
      ? "-"
      : ""
    : amount < 0
    ? "-"
    : "";

  return `${prefix}${symbol}${formatted}`;
};
