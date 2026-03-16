import { memo } from "react";
import { COLORS } from "../utils/constants";

function ConfidenceMeterComponent({ value }) {
  const numValue = Number(value) || 0;
  const clampedValue = Math.max(0, Math.min(100, numValue));
  const color = clampedValue >= 80 ? COLORS.GREEN : clampedValue >= 60 ? COLORS.YELLOW : COLORS.RED;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }} role="meter" aria-valuenow={clampedValue} aria-valuemin={0} aria-valuemax={100} aria-label={`Confidence: ${clampedValue}%`}>
      <div style={{ flex: 1, height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
        <div
          style={{
            width: `${clampedValue}%`,
            height: "100%",
            background: color,
            borderRadius: 3,
            transition: "width 0.8s ease",
          }}
        />
      </div>
      <span
        style={{
          color,
          fontWeight: 700,
          fontSize: 13,
          fontFamily: "'JetBrains Mono', monospace",
          minWidth: 36,
        }}
      >
        {clampedValue}%
      </span>
    </div>
  );
}

export const ConfidenceMeter = memo(ConfidenceMeterComponent);
