import { memo, useState } from "react";
import { COLORS } from "../utils/constants";
import { Badge } from "./Badge";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { IndicatorPill } from "./IndicatorPill";
import { parsePrice, calculatePositionSize, formatINR, getIndicatorStatus } from "../utils/helpers";

function TradeCardComponent({ trade, capital, riskPct, onAddToWatchlist, isWatchlisted }) {
  const [showNotes, setShowNotes] = useState(false);
  const [note, setNote] = useState("");

  const isBuy = trade.direction === "BUY";
  const dirColor = isBuy ? COLORS.GREEN : COLORS.RED;
  const dirBg = isBuy ? COLORS.GREEN_DIM : COLORS.RED_DIM;

  const entry = parsePrice(trade.entry_price);
  const sl = parsePrice(trade.stop_loss);
  const t1 = parsePrice(trade.target_1);
  const t2 = parsePrice(trade.target_2);

  const { qty, totalInvest, potentialLoss } = calculatePositionSize(capital, riskPct, entry, sl);
  const potentialGainT1 = qty * Math.abs(t1 - entry);
  const potentialGainT2 = qty * Math.abs(t2 - entry);

  const emaStatus = getIndicatorStatus(trade.indicators?.ema_20, "above", "below");
  const vwapStatus = getIndicatorStatus(trade.indicators?.vwap, "above", "below");
  const volStatus = getIndicatorStatus(trade.indicators?.volume, "high", "low");

  const priceItems = [
    { label: "ENTRY", value: `₹${trade.entry_price}`, color: COLORS.TEXT },
    { label: "STOP LOSS", value: `₹${trade.stop_loss}`, color: COLORS.RED },
    { label: "TARGET 1", value: `₹${trade.target_1}`, color: COLORS.GREEN },
    { label: "TARGET 2", value: `₹${trade.target_2}`, color: COLORS.ACCENT },
  ];

  return (
    <article
      style={{
        background: COLORS.CARD,
        border: `1px solid ${COLORS.CARD_BORDER}`,
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
      }}
      aria-label={`Trade recommendation: ${trade.direction} ${trade.stock}`}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: COLORS.TEXT, fontFamily: "'JetBrains Mono', monospace" }}>
              {trade.stock}
            </span>
            <Badge color={dirColor} bg={dirBg}>{trade.direction}</Badge>
            <Badge color={COLORS.BLUE} bg={COLORS.BLUE_DIM}>{trade.sector}</Badge>
          </div>
          <div style={{ fontSize: 12, color: COLORS.TEXT_DIM }}>{trade.company}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {onAddToWatchlist && (
            <button
              onClick={() => onAddToWatchlist(trade.stock)}
              title={isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
              aria-label={isWatchlisted ? `Remove ${trade.stock} from watchlist` : `Add ${trade.stock} to watchlist`}
              style={{
                background: isWatchlisted ? COLORS.YELLOW_DIM : "transparent",
                border: `1px solid ${isWatchlisted ? COLORS.YELLOW : COLORS.CARD_BORDER}`,
                color: isWatchlisted ? COLORS.YELLOW : COLORS.TEXT_DIM,
                borderRadius: 6,
                padding: "4px 8px",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              {isWatchlisted ? "★" : "☆"}
            </button>
          )}
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: COLORS.TEXT_DIM, marginBottom: 2 }}>Confidence</div>
            <div style={{ width: 120 }}>
              <ConfidenceMeter value={trade.confidence} />
            </div>
          </div>
        </div>
      </div>

      {/* Price levels */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 8, marginBottom: 14 }}>
        {priceItems.map((item, i) => (
          <div key={i} style={{ background: COLORS.DARK, borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 10, color: COLORS.TEXT_DIM, marginBottom: 2, letterSpacing: 0.5 }}>{item.label}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: item.color, fontFamily: "'JetBrains Mono', monospace" }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Indicators */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        <IndicatorPill label="EMA 20" value={trade.indicators?.ema_20 || "N/A"} status={emaStatus} />
        <IndicatorPill label="RSI" value={trade.indicators?.rsi || "N/A"} status="neutral" />
        <IndicatorPill label="VWAP" value={trade.indicators?.vwap || "N/A"} status={vwapStatus} />
        <IndicatorPill label="VOL" value={trade.indicators?.volume || "N/A"} status={volStatus} />
      </div>

      {/* Reasoning */}
      <div style={{ background: COLORS.DARK, borderRadius: 8, padding: 12, marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.ACCENT, marginBottom: 4, letterSpacing: 0.5 }}>REASONING</div>
        <div style={{ fontSize: 12, color: COLORS.TEXT, lineHeight: 1.5 }}>{trade.reasoning}</div>
      </div>

      {/* Risk Warning + Entry Window */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <div style={{ background: COLORS.RED_DIM, borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 10, color: COLORS.RED, fontWeight: 700, marginBottom: 2 }}>⚠ RISK WARNING</div>
          <div style={{ fontSize: 11, color: COLORS.TEXT_DIM }}>{trade.risk_warning}</div>
        </div>
        <div style={{ background: COLORS.BLUE_DIM, borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 10, color: COLORS.BLUE, fontWeight: 700, marginBottom: 2 }}>⏰ BEST ENTRY WINDOW</div>
          <div style={{ fontSize: 11, color: COLORS.TEXT_DIM }}>{trade.best_entry_window}</div>
        </div>
      </div>

      {/* Position Sizing */}
      {capital > 0 && (
        <div style={{ background: `${COLORS.ACCENT}11`, border: `1px solid ${COLORS.ACCENT}33`, borderRadius: 8, padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.ACCENT, marginBottom: 6, letterSpacing: 0.5 }}>
            POSITION SIZING (for {formatINR(capital)} capital, {riskPct}% risk)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8, fontSize: 12 }}>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>Qty: </span>
              <span style={{ color: COLORS.TEXT, fontWeight: 700 }}>{qty} shares</span>
            </div>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>Investment: </span>
              <span style={{ color: COLORS.TEXT, fontWeight: 700 }}>{formatINR(totalInvest)}</span>
            </div>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>R:R: </span>
              <span style={{ color: COLORS.ACCENT, fontWeight: 700 }}>{trade.risk_reward}</span>
            </div>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>Max Loss: </span>
              <span style={{ color: COLORS.RED, fontWeight: 700 }}>{formatINR(potentialLoss)}</span>
            </div>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>Gain (T1): </span>
              <span style={{ color: COLORS.GREEN, fontWeight: 700 }}>{formatINR(potentialGainT1)}</span>
            </div>
            <div>
              <span style={{ color: COLORS.TEXT_DIM }}>Gain (T2): </span>
              <span style={{ color: COLORS.ACCENT, fontWeight: 700 }}>{formatINR(potentialGainT2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Notes toggle */}
      <button
        onClick={() => setShowNotes(!showNotes)}
        style={{
          background: "transparent",
          border: `1px solid ${COLORS.CARD_BORDER}`,
          color: COLORS.TEXT_DIM,
          padding: "4px 12px",
          borderRadius: 6,
          fontSize: 11,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {showNotes ? "Hide Notes" : "Add Notes"}
      </button>
      {showNotes && (
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add your trade notes here..."
          aria-label={`Notes for ${trade.stock} trade`}
          style={{
            width: "100%",
            marginTop: 8,
            background: COLORS.DARK,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            borderRadius: 8,
            color: COLORS.TEXT,
            padding: 10,
            fontSize: 12,
            minHeight: 60,
            resize: "vertical",
            fontFamily: "inherit",
          }}
        />
      )}
    </article>
  );
}

export const TradeCard = memo(TradeCardComponent);
