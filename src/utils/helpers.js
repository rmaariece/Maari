import { LOCAL_STORAGE_KEYS } from "./constants";

/**
 * Safely parse a price string to a number.
 */
export function parsePrice(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;
  const cleaned = value.replace(/[^\d.]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Calculate position sizing based on capital, risk %, entry, and stop loss.
 */
export function calculatePositionSize(capital, riskPct, entry, stopLoss) {
  const riskPerShare = Math.abs(entry - stopLoss);
  const maxRisk = capital * (riskPct / 100);
  const qty = riskPerShare > 0 ? Math.floor(maxRisk / riskPerShare) : 0;
  const totalInvest = qty * entry;
  const potentialLoss = qty * riskPerShare;

  return { qty, totalInvest, potentialLoss, maxRisk, riskPerShare };
}

/**
 * Format currency in Indian locale.
 */
export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

/**
 * Determine indicator status from text value.
 */
export function getIndicatorStatus(value, bullishKeyword, bearishKeyword) {
  if (!value) return "neutral";
  const lower = value.toLowerCase();
  if (lower.includes(bullishKeyword)) return "bullish";
  if (lower.includes(bearishKeyword)) return "bearish";
  return "neutral";
}

/**
 * Safe localStorage getter with fallback.
 */
export function getStoredValue(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback;
    return JSON.parse(stored);
  } catch {
    return fallback;
  }
}

/**
 * Safe localStorage setter.
 */
export function setStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage may be full or disabled
  }
}

/**
 * Export trade data to CSV and trigger download.
 */
export function exportTradesToCSV(trades, marketOverview, timestamp) {
  if (!trades || trades.length === 0) return;

  const headers = [
    "Timestamp",
    "Stock",
    "Company",
    "Direction",
    "Sector",
    "Entry Price",
    "Stop Loss",
    "Target 1",
    "Target 2",
    "Risk:Reward",
    "Confidence",
    "Reasoning",
    "Risk Warning",
    "Best Entry Window",
    "Market Sentiment",
  ];

  const rows = trades.map((t) => [
    timestamp || new Date().toISOString(),
    t.stock,
    t.company,
    t.direction,
    t.sector,
    t.entry_price,
    t.stop_loss,
    t.target_1,
    t.target_2,
    t.risk_reward,
    t.confidence,
    `"${(t.reasoning || "").replace(/"/g, '""')}"`,
    `"${(t.risk_warning || "").replace(/"/g, '""')}"`,
    t.best_entry_window,
    marketOverview?.sentiment || "N/A",
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `trades_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Get trade history from localStorage.
 */
export function getTradeHistory() {
  return getStoredValue(LOCAL_STORAGE_KEYS.TRADE_HISTORY, []);
}

/**
 * Save a scan result to trade history.
 */
export function saveToTradeHistory(data) {
  const history = getTradeHistory();
  const entry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    market_overview: data.market_overview,
    trades: data.trades,
    sector_heat: data.sector_heat,
    todays_strategy: data.todays_strategy,
  };
  // Keep last 30 entries
  const updated = [entry, ...history].slice(0, 30);
  setStoredValue(LOCAL_STORAGE_KEYS.TRADE_HISTORY, updated);
  return updated;
}

/**
 * Validate capital input.
 */
export function validateCapital(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1000) {
    return { valid: false, error: "Capital must be at least ₹1,000" };
  }
  if (num > 100000000) {
    return { valid: false, error: "Capital cannot exceed ₹10 Crore" };
  }
  return { valid: true, error: null };
}

/**
 * Parse JSON response from API, handling markdown code fences.
 */
export function parseAgentResponse(textBlocks) {
  let jsonStr = textBlocks.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

  const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    jsonStr = jsonMatch[0];
  }

  return JSON.parse(jsonStr);
}

/**
 * Format timestamp for display.
 */
export function formatTimestamp(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
