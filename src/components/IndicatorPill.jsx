import { memo } from "react";
import { COLORS } from "../utils/constants";

function IndicatorPillComponent({ label, value, status }) {
  const color = status === "bullish" ? COLORS.GREEN : status === "bearish" ? COLORS.RED : COLORS.YELLOW;
  const bg = status === "bullish" ? COLORS.GREEN_DIM : status === "bearish" ? COLORS.RED_DIM : COLORS.YELLOW_DIM;

  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${color}33`,
        borderRadius: 6,
        padding: "4px 10px",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 11,
      }}
      aria-label={`${label}: ${value} (${status})`}
    >
      <span style={{ color: COLORS.TEXT_DIM, fontWeight: 600 }}>{label}</span>
      <span style={{ color, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

export const IndicatorPill = memo(IndicatorPillComponent);
