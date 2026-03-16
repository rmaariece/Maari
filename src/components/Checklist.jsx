import { memo } from "react";
import { COLORS, CHECKLIST_ITEMS, LOCAL_STORAGE_KEYS } from "../utils/constants";
import { Badge } from "./Badge";
import { useLocalStorage } from "../hooks/useLocalStorage";

function ChecklistComponent() {
  const [checks, setChecks] = useLocalStorage(LOCAL_STORAGE_KEYS.CHECKLIST_STATE, {});

  const toggle = (i) => setChecks((prev) => ({ ...prev, [i]: !prev[i] }));
  const checked = Object.values(checks).filter(Boolean).length;
  const allGreen = checked === CHECKLIST_ITEMS.length;

  const resetChecklist = () => setChecks({});

  return (
    <div
      style={{
        background: COLORS.CARD,
        border: `1px solid ${COLORS.CARD_BORDER}`,
        borderRadius: 12,
        padding: 20,
      }}
      role="region"
      aria-label="Pre-trade checklist"
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.TEXT, letterSpacing: 0.5 }}>PRE-TRADE CHECKLIST</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Badge
            color={allGreen ? COLORS.GREEN : checked >= 7 ? COLORS.YELLOW : COLORS.RED}
            bg={allGreen ? COLORS.GREEN_DIM : checked >= 7 ? COLORS.YELLOW_DIM : COLORS.RED_DIM}
          >
            {checked}/{CHECKLIST_ITEMS.length} {allGreen ? "GO!" : checked >= 7 ? "ALMOST" : "NOT READY"}
          </Badge>
          {checked > 0 && (
            <button
              onClick={resetChecklist}
              aria-label="Reset checklist"
              style={{
                background: "transparent",
                border: `1px solid ${COLORS.CARD_BORDER}`,
                color: COLORS.TEXT_DIM,
                padding: "2px 8px",
                borderRadius: 4,
                fontSize: 10,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              RESET
            </button>
          )}
        </div>
      </div>

      {CHECKLIST_ITEMS.map((item, i) => (
        <div
          key={i}
          onClick={() => toggle(i)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle(i);
            }
          }}
          role="checkbox"
          aria-checked={!!checks[i]}
          tabIndex={0}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "7px 0",
            cursor: "pointer",
            borderBottom: i < CHECKLIST_ITEMS.length - 1 ? `1px solid ${COLORS.CARD_BORDER}` : "none",
          }}
        >
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: 4,
              border: `2px solid ${checks[i] ? COLORS.GREEN : COLORS.TEXT_DIM}`,
              background: checks[i] ? COLORS.GREEN : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              color: COLORS.DARK,
              fontWeight: 700,
              transition: "all 0.2s",
              flexShrink: 0,
            }}
          >
            {checks[i] && "✓"}
          </div>
          <span
            style={{
              fontSize: 12,
              color: checks[i] ? COLORS.TEXT : COLORS.TEXT_DIM,
              textDecoration: checks[i] ? "line-through" : "none",
              transition: "all 0.2s",
            }}
          >
            {item}
          </span>
        </div>
      ))}

      {allGreen && (
        <div
          style={{
            marginTop: 14,
            background: COLORS.GREEN_DIM,
            border: `1px solid ${COLORS.GREEN}44`,
            borderRadius: 8,
            padding: 12,
            textAlign: "center",
          }}
          role="alert"
        >
          <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.GREEN }}>
            ALL CLEAR — EXECUTE TRADE
          </div>
        </div>
      )}
    </div>
  );
}

export const Checklist = memo(ChecklistComponent);
