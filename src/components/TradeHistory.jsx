import { memo } from "react";
import { COLORS, LOCAL_STORAGE_KEYS } from "../utils/constants";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { formatTimestamp } from "../utils/helpers";
import { Badge } from "./Badge";

function TradeHistoryComponent({ onLoadHistory }) {
  const [history, , clearHistory] = useLocalStorage(LOCAL_STORAGE_KEYS.TRADE_HISTORY, []);

  if (!history || history.length === 0) {
    return (
      <div
        style={{
          background: COLORS.CARD,
          border: `1px solid ${COLORS.CARD_BORDER}`,
          borderRadius: 12,
          padding: 40,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
        <div style={{ fontSize: 14, color: COLORS.TEXT_DIM }}>No scan history yet</div>
        <div style={{ fontSize: 11, color: COLORS.TEXT_DIM, marginTop: 4 }}>
          Run a scan to start building your history
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: COLORS.CARD,
        border: `1px solid ${COLORS.CARD_BORDER}`,
        borderRadius: 12,
        padding: 20,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.TEXT, letterSpacing: 0.5 }}>
          SCAN HISTORY ({history.length})
        </div>
        <button
          onClick={() => {
            if (window.confirm("Clear all scan history?")) {
              clearHistory();
            }
          }}
          style={{
            background: "transparent",
            border: `1px solid ${COLORS.RED}44`,
            color: COLORS.RED,
            padding: "4px 12px",
            borderRadius: 6,
            fontSize: 10,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          CLEAR ALL
        </button>
      </div>

      <div style={{ maxHeight: 400, overflowY: "auto" }}>
        {history.map((entry) => {
          const sentiment = entry.market_overview?.sentiment;
          const sentimentColor = sentiment === "BULLISH" ? COLORS.GREEN : sentiment === "BEARISH" ? COLORS.RED : COLORS.YELLOW;
          const tradeCount = entry.trades?.length || 0;

          return (
            <div
              key={entry.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 0",
                borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: COLORS.TEXT, fontWeight: 600 }}>
                  {formatTimestamp(entry.timestamp)}
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  <Badge color={sentimentColor} bg={sentimentColor + "22"}>
                    {sentiment || "N/A"}
                  </Badge>
                  <span style={{ fontSize: 10, color: COLORS.TEXT_DIM }}>
                    {tradeCount} trade{tradeCount !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onLoadHistory(entry)}
                style={{
                  background: COLORS.ACCENT_DIM,
                  border: `1px solid ${COLORS.ACCENT}33`,
                  color: COLORS.ACCENT,
                  padding: "4px 12px",
                  borderRadius: 6,
                  fontSize: 10,
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                VIEW
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const TradeHistory = memo(TradeHistoryComponent);
