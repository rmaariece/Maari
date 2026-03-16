import { memo } from "react";
import { COLORS } from "../utils/constants";

function SectorHeatComponent({ sectors }) {
  if (!sectors || sectors.length === 0) {
    return (
      <div style={{ color: COLORS.TEXT_DIM, fontSize: 13, textAlign: "center", padding: 20 }}>
        No sector data available
      </div>
    );
  }

  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6 }}
      role="list"
      aria-label="Sector strength heat map"
    >
      {sectors.map((s, i) => {
        const color = s.strength === "STRONG" ? COLORS.GREEN : s.strength === "WEAK" ? COLORS.RED : COLORS.YELLOW;
        const bg = s.strength === "STRONG" ? COLORS.GREEN_DIM : s.strength === "WEAK" ? COLORS.RED_DIM : COLORS.YELLOW_DIM;
        return (
          <div
            key={i}
            role="listitem"
            style={{
              background: bg,
              border: `1px solid ${color}22`,
              borderRadius: 6,
              padding: "8px 10px",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color }}>{s.sector}</div>
            <div style={{ fontSize: 10, color: COLORS.TEXT_DIM, marginTop: 2 }}>{s.note}</div>
          </div>
        );
      })}
    </div>
  );
}

export const SectorHeat = memo(SectorHeatComponent);
