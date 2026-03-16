import { memo } from "react";

function BadgeComponent({ color, bg, children }) {
  return (
    <span
      role="status"
      style={{
        background: bg,
        color,
        padding: "2px 10px",
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.5,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

export const Badge = memo(BadgeComponent);
