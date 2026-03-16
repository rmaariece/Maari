import { useState, useEffect, useCallback, useRef } from "react";
import { COLORS, LOADING_MESSAGES, RISK_OPTIONS, CAPITAL_PRESETS, LOCAL_STORAGE_KEYS, SYSTEM_PROMPT } from "../utils/constants";
import { validateCapital, parseAgentResponse, exportTradesToCSV, saveToTradeHistory, formatINR } from "../utils/helpers";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Badge } from "./Badge";
import { TradeCard } from "./TradeCard";
import { Checklist } from "./Checklist";
import { SectorHeat } from "./SectorHeat";
import { MarketOverview } from "./MarketOverview";
import { TradeHistory } from "./TradeHistory";
import { ApiKeyInput } from "./ApiKeyInput";

export default function TradingAgent() {
  const [capital, setCapital] = useLocalStorage(LOCAL_STORAGE_KEYS.CAPITAL, 100000);
  const [riskPct, setRiskPct] = useLocalStorage(LOCAL_STORAGE_KEYS.RISK_PCT, 1);
  const [apiKey, setApiKey] = useLocalStorage(LOCAL_STORAGE_KEYS.API_KEY, "");
  const [watchlist, setWatchlist] = useLocalStorage(LOCAL_STORAGE_KEYS.WATCHLIST, []);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("trades");
  const [dots, setDots] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [capitalError, setCapitalError] = useState(null);
  const [scanTimestamp, setScanTimestamp] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(15);
  const [countdown, setCountdown] = useState(0);
  const abortControllerRef = useRef(null);
  const autoRefreshTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);

  // Loading animation
  useEffect(() => {
    if (!loading) return;
    let idx = 0;
    const interval = setInterval(() => {
      setStatusMsg(LOADING_MESSAGES[idx % LOADING_MESSAGES.length]);
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
      idx++;
    }, 2000);
    return () => clearInterval(interval);
  }, [loading]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh || loading) {
      clearInterval(autoRefreshTimerRef.current);
      clearInterval(countdownTimerRef.current);
      return;
    }

    setCountdown(autoRefreshInterval * 60);
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) return autoRefreshInterval * 60;
        return prev - 1;
      });
    }, 1000);

    autoRefreshTimerRef.current = setInterval(() => {
      runAgent();
    }, autoRefreshInterval * 60 * 1000);

    return () => {
      clearInterval(autoRefreshTimerRef.current);
      clearInterval(countdownTimerRef.current);
    };
  }, [autoRefresh, autoRefreshInterval, loading]);

  const handleCapitalChange = (value) => {
    const num = Number(value);
    setCapital(num);
    const validation = validateCapital(num);
    setCapitalError(validation.valid ? null : validation.error);
  };

  const toggleWatchlist = useCallback(
    (symbol) => {
      setWatchlist((prev) =>
        prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
      );
    },
    [setWatchlist]
  );

  const cancelScan = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setStatusMsg("");
  }, []);

  const runAgent = useCallback(async () => {
    if (!apiKey) {
      setError("Please set your Anthropic API key first.");
      return;
    }

    const validation = validateCapital(capital);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    abortControllerRef.current = new AbortController();
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const userMsg = `Today is ${today}. My trading capital is ${formatINR(capital)}. My risk tolerance is ${riskPct}% per trade (max loss ${formatINR(capital * riskPct / 100)} per trade).

Run full intraday research:
1. Search for today's Nifty 50 level, Bank Nifty, India VIX, crude oil price, USD/INR rate, FII/DII data
2. Identify sector trends (banking, IT, auto, pharma, metal, energy)
3. Screen and recommend 3-4 high-probability intraday trades from Nifty 50 stocks
4. For each trade: exact entry, stop loss, targets, indicators, risk-reward, confidence score
5. Provide position sizing for my capital

Return ONLY valid JSON in the exact format specified. No markdown, no backticks, no explanation outside JSON.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userMsg }],
          tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API returned ${response.status}: ${errorBody}`);
      }

      const result = await response.json();
      const textBlocks = result.content?.filter((b) => b.type === "text").map((b) => b.text).join("\n") || "";

      if (!textBlocks.trim()) {
        throw new Error("No text response received from the API. The model may need more interaction turns.");
      }

      const parsed = parseAgentResponse(textBlocks);

      // Validate the response structure
      if (!parsed.market_overview || !parsed.trades) {
        throw new Error("Invalid response structure: missing market_overview or trades");
      }

      setData(parsed);
      setScanTimestamp(new Date().toISOString());
      saveToTradeHistory(parsed);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("Scan was cancelled.");
      } else {
        console.error("Agent error:", err);
        setError(`Agent encountered an error: ${err.message}. This may be due to API limits or network issues. Try again in a moment.`);
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [capital, riskPct, apiKey]);

  const handleLoadHistory = useCallback((entry) => {
    setData({
      market_overview: entry.market_overview,
      trades: entry.trades,
      sector_heat: entry.sector_heat,
      todays_strategy: entry.todays_strategy,
    });
    setScanTimestamp(entry.timestamp);
    setActiveTab("trades");
  }, []);

  const handleExport = useCallback(() => {
    if (data?.trades) {
      exportTradesToCSV(data.trades, data.market_overview, scanTimestamp);
    }
  }, [data, scanTimestamp]);

  const tabs = [
    { id: "trades", label: `TRADE SIGNALS (${data?.trades?.length || 0})` },
    { id: "sectors", label: "SECTOR HEAT MAP" },
    { id: "checklist", label: "PRE-TRADE CHECKLIST" },
    { id: "history", label: "SCAN HISTORY" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.DARK, color: COLORS.TEXT, fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700;800&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <header
        style={{
          background: `linear-gradient(135deg, ${COLORS.DARK} 0%, #0f1729 100%)`,
          borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
          padding: "16px 24px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: loading ? COLORS.YELLOW : data ? COLORS.GREEN : COLORS.TEXT_DIM,
                  boxShadow: loading ? `0 0 8px ${COLORS.YELLOW}` : data ? `0 0 8px ${COLORS.GREEN}` : "none",
                  animation: loading ? "pulse 1.5s infinite" : "none",
                }}
                aria-hidden="true"
              />
              <span style={{ fontSize: 18, fontWeight: 900, color: COLORS.TEXT, letterSpacing: -0.5, fontFamily: "'JetBrains Mono', monospace" }}>
                TRADING AGENT
              </span>
              <span style={{ fontSize: 10, color: COLORS.ACCENT, fontWeight: 600, background: COLORS.ACCENT_DIM, padding: "2px 8px", borderRadius: 4 }}>
                NSE INTRADAY
              </span>
              {autoRefresh && (
                <span style={{ fontSize: 10, color: COLORS.BLUE, fontWeight: 600, background: COLORS.BLUE_DIM, padding: "2px 8px", borderRadius: 4 }}>
                  AUTO {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, "0")}
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: COLORS.TEXT_DIM, marginTop: 4 }}>
              Autonomous research agent powered by Claude AI + Live Web Search
            </div>
          </div>

          <ApiKeyInput onKeySet={setApiKey} />
        </div>

        {/* Controls */}
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap", marginTop: 12 }}>
          <div>
            <label htmlFor="capital-input" style={{ fontSize: 10, color: COLORS.TEXT_DIM, display: "block", marginBottom: 3, letterSpacing: 0.5 }}>
              CAPITAL (₹)
            </label>
            <input
              id="capital-input"
              type="number"
              value={capital}
              onChange={(e) => handleCapitalChange(e.target.value)}
              min={1000}
              max={100000000}
              aria-invalid={!!capitalError}
              aria-describedby={capitalError ? "capital-error" : undefined}
              style={{
                background: COLORS.CARD,
                border: `1px solid ${capitalError ? COLORS.RED : COLORS.CARD_BORDER}`,
                color: COLORS.TEXT,
                padding: "6px 10px",
                borderRadius: 6,
                width: 130,
                fontSize: 13,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700,
              }}
            />
            {capitalError && (
              <div id="capital-error" style={{ fontSize: 10, color: COLORS.RED, marginTop: 2 }}>
                {capitalError}
              </div>
            )}
          </div>

          {/* Capital presets */}
          <div style={{ display: "flex", gap: 4, alignItems: "flex-end", paddingBottom: 1 }}>
            {CAPITAL_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => handleCapitalChange(preset)}
                style={{
                  background: capital === preset ? COLORS.ACCENT_DIM : COLORS.CARD,
                  border: `1px solid ${capital === preset ? COLORS.ACCENT : COLORS.CARD_BORDER}`,
                  color: capital === preset ? COLORS.ACCENT : COLORS.TEXT_DIM,
                  padding: "4px 8px",
                  borderRadius: 4,
                  fontSize: 9,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {preset >= 100000 ? `${preset / 100000}L` : `${preset / 1000}K`}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="risk-select" style={{ fontSize: 10, color: COLORS.TEXT_DIM, display: "block", marginBottom: 3, letterSpacing: 0.5 }}>
              RISK %
            </label>
            <select
              id="risk-select"
              value={riskPct}
              onChange={(e) => setRiskPct(Number(e.target.value))}
              style={{
                background: COLORS.CARD,
                border: `1px solid ${COLORS.CARD_BORDER}`,
                color: COLORS.TEXT,
                padding: "6px 10px",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {RISK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Auto-refresh */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                style={{ accentColor: COLORS.ACCENT }}
              />
              <span style={{ fontSize: 10, color: COLORS.TEXT_DIM, fontWeight: 600 }}>AUTO</span>
            </label>
            {autoRefresh && (
              <select
                value={autoRefreshInterval}
                onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                style={{
                  background: COLORS.CARD,
                  border: `1px solid ${COLORS.CARD_BORDER}`,
                  color: COLORS.TEXT,
                  padding: "4px 6px",
                  borderRadius: 4,
                  fontSize: 10,
                }}
              >
                <option value={5}>5m</option>
                <option value={10}>10m</option>
                <option value={15}>15m</option>
                <option value={30}>30m</option>
              </select>
            )}
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={loading ? cancelScan : runAgent}
              disabled={!apiKey && !loading}
              aria-label={loading ? "Cancel scan" : data ? "Re-scan markets" : "Run trading agent"}
              style={{
                background: loading ? COLORS.RED : !apiKey ? COLORS.CARD : `linear-gradient(135deg, ${COLORS.ACCENT}, #00b880)`,
                color: loading ? COLORS.WHITE : !apiKey ? COLORS.TEXT_DIM : COLORS.DARK,
                border: "none",
                padding: "8px 24px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 800,
                cursor: !apiKey && !loading ? "not-allowed" : "pointer",
                letterSpacing: 0.5,
                transition: "all 0.2s",
                boxShadow: loading || !apiKey ? "none" : `0 0 20px ${COLORS.ACCENT}44`,
              }}
            >
              {loading ? `■ CANCEL` : data ? "↻ RE-SCAN" : "▶ RUN AGENT"}
            </button>

            {data && (
              <button
                onClick={handleExport}
                aria-label="Export trades to CSV"
                title="Export trades to CSV"
                style={{
                  background: COLORS.CARD,
                  border: `1px solid ${COLORS.CARD_BORDER}`,
                  color: COLORS.TEXT_DIM,
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                ⬇ CSV
              </button>
            )}
          </div>
        </div>

        {/* Watchlist */}
        {watchlist.length > 0 && (
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 10, color: COLORS.YELLOW, fontWeight: 700 }}>★ WATCHLIST:</span>
            {watchlist.map((symbol) => (
              <span
                key={symbol}
                style={{
                  fontSize: 10,
                  color: COLORS.YELLOW,
                  background: COLORS.YELLOW_DIM,
                  padding: "2px 8px",
                  borderRadius: 4,
                  fontWeight: 700,
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {symbol}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px" }} role="status" aria-live="polite">
          <div
            style={{
              width: 48,
              height: 48,
              border: `3px solid ${COLORS.CARD_BORDER}`,
              borderTopColor: COLORS.ACCENT,
              borderRadius: "50%",
              margin: "0 auto 16px",
              animation: "spin 1s linear infinite",
            }}
            aria-hidden="true"
          />
          <div style={{ fontSize: 14, color: COLORS.ACCENT, fontWeight: 600, marginBottom: 6 }}>{statusMsg}</div>
          <div style={{ fontSize: 11, color: COLORS.TEXT_DIM }}>
            Claude is searching live data, analyzing stocks, and building your trade plan...
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div
          style={{ margin: 20, background: COLORS.RED_DIM, border: `1px solid ${COLORS.RED}44`, borderRadius: 12, padding: 20 }}
          role="alert"
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.RED, marginBottom: 6 }}>Agent Error</div>
          <div style={{ fontSize: 12, color: COLORS.TEXT_DIM }}>{error}</div>
          <button
            onClick={runAgent}
            style={{
              marginTop: 12,
              background: COLORS.RED,
              color: COLORS.WHITE,
              border: "none",
              padding: "6px 16px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Results */}
      {data && !loading && (
        <main style={{ padding: "16px 24px 40px" }}>
          {/* Scan timestamp */}
          {scanTimestamp && (
            <div style={{ fontSize: 10, color: COLORS.TEXT_DIM, marginBottom: 8, textAlign: "right" }}>
              Last scan: {new Date(scanTimestamp).toLocaleString("en-IN")}
            </div>
          )}

          <MarketOverview data={data} />

          {/* Tabs */}
          <nav style={{ display: "flex", gap: 4, marginBottom: 16, flexWrap: "wrap" }} role="tablist" aria-label="Results tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`tabpanel-${tab.id}`}
                style={{
                  background: activeTab === tab.id ? COLORS.ACCENT : COLORS.CARD,
                  color: activeTab === tab.id ? COLORS.DARK : COLORS.TEXT_DIM,
                  border: `1px solid ${activeTab === tab.id ? COLORS.ACCENT : COLORS.CARD_BORDER}`,
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  letterSpacing: 0.5,
                  transition: "all 0.2s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div role="tabpanel" id={`tabpanel-${activeTab}`} aria-label={tabs.find((t) => t.id === activeTab)?.label}>
            {activeTab === "trades" && (
              <div>
                {data.trades?.length > 0 ? (
                  data.trades.map((trade, i) => (
                    <TradeCard
                      key={`${trade.stock}-${i}`}
                      trade={trade}
                      capital={capital}
                      riskPct={riskPct}
                      onAddToWatchlist={toggleWatchlist}
                      isWatchlisted={watchlist.includes(trade.stock)}
                    />
                  ))
                ) : (
                  <div style={{ background: COLORS.CARD, borderRadius: 12, padding: 40, textAlign: "center" }}>
                    <div style={{ fontSize: 14, color: COLORS.TEXT_DIM }}>
                      No trade signals generated. Market conditions may not be favorable.
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "sectors" && (
              <div style={{ background: COLORS.CARD, border: `1px solid ${COLORS.CARD_BORDER}`, borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.TEXT, marginBottom: 14, letterSpacing: 0.5 }}>
                  SECTOR STRENGTH TODAY
                </div>
                <SectorHeat sectors={data.sector_heat} />
              </div>
            )}

            {activeTab === "checklist" && <Checklist />}

            {activeTab === "history" && <TradeHistory onLoadHistory={handleLoadHistory} />}
          </div>

          {/* Disclaimer */}
          <div
            style={{
              marginTop: 20,
              padding: "10px 14px",
              background: `${COLORS.RED}08`,
              border: `1px solid ${COLORS.RED}22`,
              borderRadius: 8,
            }}
            role="note"
          >
            <div style={{ fontSize: 9, color: COLORS.TEXT_DIM, lineHeight: 1.5 }}>
              <strong style={{ color: COLORS.RED }}>DISCLAIMER:</strong> This tool is for educational/research purposes
              only. NOT financial advice. AI cannot predict markets. Always verify on TradingView before trading. Use
              paper trading for 2-3 weeks first. Markets are risky — only trade with money you can afford to lose. Not
              SEBI registered.
            </div>
          </div>
        </main>
      )}

      {/* Empty State */}
      {!data && !loading && !error && (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }} aria-hidden="true">📊</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.TEXT, marginBottom: 8 }}>Ready to Scan Markets</div>
          <div style={{ fontSize: 12, color: COLORS.TEXT_DIM, maxWidth: 450, margin: "0 auto", lineHeight: 1.6 }}>
            {!apiKey ? (
              <>
                Set your <strong style={{ color: COLORS.YELLOW }}>Anthropic API key</strong> above to get started. Then
                configure your capital and risk tolerance, and hit{" "}
                <strong style={{ color: COLORS.ACCENT }}>RUN AGENT</strong>.
              </>
            ) : (
              <>
                Set your capital and risk tolerance above, then hit{" "}
                <strong style={{ color: COLORS.ACCENT }}>RUN AGENT</strong>. The agent will search live market data,
                analyze Nifty 50 stocks, and generate trade recommendations with exact entry/exit levels.
              </>
            )}
          </div>
          <div style={{ marginTop: 24, display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
            {["Live Market Data", "Technical Indicators", "Risk Management", "Position Sizing", "Trade History", "CSV Export"].map((f, i) => (
              <span key={i} style={{ fontSize: 10, color: COLORS.ACCENT, background: COLORS.ACCENT_DIM, padding: "4px 12px", borderRadius: 4, fontWeight: 600 }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.4 } }
        input:focus, select:focus, button:focus-visible { outline: 2px solid ${COLORS.ACCENT}; outline-offset: 2px; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.CARD_BORDER}; border-radius: 3px; }
        ::-webkit-scrollbar-track { background: ${COLORS.DARK}; }
        @media (max-width: 768px) {
          header > div { flex-direction: column; }
        }
      `}</style>
    </div>
  );
}
