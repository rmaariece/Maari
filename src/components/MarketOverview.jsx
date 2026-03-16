import { memo } from "react";
import { COLORS } from "../utils/constants";
import { Badge } from "./Badge";

function MarketOverviewComponent({ data }) {
  if (!data?.market_overview) return null;

  const overview = data.market_overview;
  const sentimentColor = overview.sentiment === "BULLISH" ? COLORS.GREEN : overview.sentiment === "BEARISH" ? COLORS.RED : COLORS.YELLOW;
  const riskColor = overview.risk_level === "LOW" ? COLORS.GREEN : overview.risk_level === "EXTREME" || overview.risk_level === "HIGH" ? COLORS.RED : COLORS.YELLOW;

  const infoItems = [
    { label: "Crude Oil", value: overview.crude_oil },
    { label: "USD/INR", value: overview.usd_inr },
    { label: "FII/DII", value: overview.fii_dii },
  ];

  return (
    <div
      style={{
        background: COLORS.CARD,
        border: `1px solid ${COLORS.CARD_BORDER}`,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
      }}
      role="region"
      aria-label="Market overview"
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.TEXT, letterSpacing: 0.5 }}>MARKET PULSE</div>
          <Badge color={sentimentColor} bg={sentimentColor + "22"}>{overview.sentiment || "N/A"}</Badge>
          <Badge color={riskColor} bg={riskColor + "22"}>RISK: {overview.risk_level || "N/A"}</Badge>
        </div>
        <div style={{ fontSize: 11, color: COLORS.TEXT_DIM }}>
          Nifty:{" "}
          <span style={{ color: COLORS.TEXT, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {overview.nifty_level}
          </span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8, marginBottom: 12 }}>
        {infoItems.map((item, i) => (
          <div key={i} style={{ background: COLORS.DARK, borderRadius: 6, padding: "6px 10px" }}>
            <div style={{ fontSize: 10, color: COLORS.TEXT_DIM, letterSpacing: 0.5 }}>{item.label}</div>
            <div style={{ fontSize: 11, color: COLORS.TEXT, fontWeight: 600, marginTop: 2 }}>{item.value}</div>
          </div>
        ))}
      </div>

      {overview.key_factors?.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {overview.key_factors.map((f, i) => (
            <span
              key={i}
              style={{
                fontSize: 10,
                color: COLORS.TEXT_DIM,
                background: COLORS.DARK,
                padding: "3px 8px",
                borderRadius: 4,
                border: `1px solid ${COLORS.CARD_BORDER}`,
              }}
            >
              {f}
            </span>
          ))}
        </div>
      )}

      {data.todays_strategy && (
        <div
          style={{
            marginTop: 10,
            background: COLORS.ACCENT_DIM,
            border: `1px solid ${COLORS.ACCENT}33`,
            borderRadius: 6,
            padding: "8px 12px",
          }}
        >
          <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.ACCENT, marginRight: 8 }}>TODAY'S STRATEGY:</span>
          <span style={{ fontSize: 11, color: COLORS.TEXT }}>{data.todays_strategy}</span>
        </div>
      )}
    </div>
  );
}

export const MarketOverview = memo(MarketOverviewComponent);
