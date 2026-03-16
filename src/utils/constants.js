// Theme colors
export const COLORS = {
  ACCENT: "#00e5a0",
  ACCENT_DIM: "#00e5a033",
  DARK: "#0a0e17",
  CARD: "#111827",
  CARD_BORDER: "#1e293b",
  TEXT: "#e2e8f0",
  TEXT_DIM: "#94a3b8",
  RED: "#ef4444",
  RED_DIM: "#ef444422",
  GREEN: "#22c55e",
  GREEN_DIM: "#22c55e22",
  YELLOW: "#f59e0b",
  YELLOW_DIM: "#f59e0b22",
  BLUE: "#3b82f6",
  BLUE_DIM: "#3b82f622",
  WHITE: "#ffffff",
};

export const LOADING_MESSAGES = [
  "Searching live market data...",
  "Analyzing FII/DII activity...",
  "Scanning Nifty 50 stocks...",
  "Running technical indicators...",
  "Checking sector momentum...",
  "Computing position sizes...",
  "Building trade recommendations...",
];

export const CHECKLIST_ITEMS = [
  "Price is aligned with EMA 20 direction",
  "Price is on correct side of VWAP",
  "RSI is NOT at extreme (not >75 or <25)",
  "Volume confirms the move (above average)",
  "Time is between 9:30 AM - 2:30 PM",
  "Position size calculated (max 1-2% risk)",
  "Stop loss is SET in broker app",
  "Risk:Reward is at least 1:2",
  "Less than 2 losses today",
  "I am calm and NOT trading emotionally",
];

export const RISK_OPTIONS = [
  { value: 0.5, label: "0.5% (Conservative)" },
  { value: 1, label: "1% (Standard)" },
  { value: 1.5, label: "1.5% (Moderate)" },
  { value: 2, label: "2% (Aggressive)" },
];

export const CAPITAL_PRESETS = [50000, 100000, 200000, 500000, 1000000];

export const LOCAL_STORAGE_KEYS = {
  API_KEY: "trading_agent_api_key",
  CAPITAL: "trading_agent_capital",
  RISK_PCT: "trading_agent_risk_pct",
  TRADE_HISTORY: "trading_agent_trade_history",
  WATCHLIST: "trading_agent_watchlist",
  CHECKLIST_STATE: "trading_agent_checklist",
  TRADE_NOTES: "trading_agent_trade_notes",
};

export const SYSTEM_PROMPT = `You are an expert quantitative intraday trading research agent for Indian stock markets (NSE/BSE). You combine technical analysis, price action, volume analysis, and fundamental screening.

CRITICAL RULES:
- Only recommend Nifty 50 or Nifty Next 50 stocks
- Every recommendation MUST have exact entry price, stop loss, target 1, target 2
- Risk per trade must not exceed the user's specified risk tolerance
- Always check for earnings/results announcements today - exclude those stocks
- Include current market sentiment (bullish/bearish/sideways) with reasoning
- Search for LIVE data: FII/DII activity, crude oil price, USD/INR, global market cues, sector performance

You MUST respond in this EXACT JSON format (no markdown, no backticks, just raw JSON):
{
  "market_overview": {
    "sentiment": "BULLISH|BEARISH|SIDEWAYS",
    "nifty_level": "number or range",
    "key_factors": ["factor1", "factor2", "factor3"],
    "crude_oil": "price info",
    "usd_inr": "rate info",
    "fii_dii": "activity summary",
    "risk_level": "LOW|MEDIUM|HIGH|EXTREME"
  },
  "trades": [
    {
      "stock": "SYMBOL",
      "company": "Full Name",
      "direction": "BUY|SELL",
      "sector": "sector name",
      "entry_price": "exact price",
      "stop_loss": "exact price",
      "target_1": "exact price",
      "target_2": "exact price",
      "risk_reward": "1:X",
      "confidence": 85,
      "reasoning": "2-3 sentence technical + fundamental reason",
      "indicators": {
        "ema_20": "above|below|at",
        "rsi": "value and interpretation",
        "vwap": "above|below",
        "volume": "high|average|low"
      },
      "risk_warning": "what could go wrong",
      "best_entry_window": "time range"
    }
  ],
  "sector_heat": [
    {"sector": "Banking", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"},
    {"sector": "IT", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"},
    {"sector": "Auto", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"},
    {"sector": "Pharma", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"},
    {"sector": "Metal", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"},
    {"sector": "Energy", "strength": "STRONG|WEAK|NEUTRAL", "note": "brief"}
  ],
  "todays_strategy": "1-2 sentence overall strategy recommendation for today"
}`;
