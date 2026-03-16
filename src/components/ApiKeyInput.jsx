import { memo, useState } from "react";
import { COLORS, LOCAL_STORAGE_KEYS } from "../utils/constants";
import { useLocalStorage } from "../hooks/useLocalStorage";

function ApiKeyInputComponent({ onKeySet }) {
  const [apiKey, setApiKey] = useLocalStorage(LOCAL_STORAGE_KEYS.API_KEY, "");
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState(!apiKey);

  const handleSave = () => {
    if (apiKey.trim()) {
      setApiKey(apiKey.trim());
      onKeySet?.(apiKey.trim());
      setEditing(false);
    }
  };

  const handleClear = () => {
    setApiKey("");
    onKeySet?.("");
    setEditing(true);
  };

  if (!editing && apiKey) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            background: COLORS.GREEN_DIM,
            border: `1px solid ${COLORS.GREEN}33`,
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 10,
            color: COLORS.GREEN,
            fontWeight: 700,
          }}
        >
          API KEY SET
        </div>
        <button
          onClick={() => setEditing(true)}
          style={{
            background: "transparent",
            border: `1px solid ${COLORS.CARD_BORDER}`,
            color: COLORS.TEXT_DIM,
            padding: "4px 8px",
            borderRadius: 4,
            fontSize: 10,
            cursor: "pointer",
          }}
        >
          EDIT
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
      <div>
        <label
          style={{ fontSize: 10, color: COLORS.TEXT_DIM, display: "block", marginBottom: 3, letterSpacing: 0.5 }}
          htmlFor="api-key-input"
        >
          ANTHROPIC API KEY
        </label>
        <div style={{ display: "flex", gap: 4 }}>
          <input
            id="api-key-input"
            type={visible ? "text" : "password"}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="sk-ant-..."
            autoComplete="off"
            style={{
              background: COLORS.CARD,
              border: `1px solid ${COLORS.CARD_BORDER}`,
              color: COLORS.TEXT,
              padding: "6px 10px",
              borderRadius: 6,
              width: 200,
              fontSize: 12,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
          <button
            onClick={() => setVisible(!visible)}
            title={visible ? "Hide key" : "Show key"}
            style={{
              background: COLORS.CARD,
              border: `1px solid ${COLORS.CARD_BORDER}`,
              color: COLORS.TEXT_DIM,
              padding: "4px 8px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            {visible ? "🙈" : "👁"}
          </button>
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={!apiKey.trim()}
        style={{
          background: apiKey.trim() ? COLORS.ACCENT : COLORS.CARD,
          color: apiKey.trim() ? COLORS.DARK : COLORS.TEXT_DIM,
          border: "none",
          padding: "6px 12px",
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          cursor: apiKey.trim() ? "pointer" : "not-allowed",
        }}
      >
        SAVE
      </button>
      {apiKey && (
        <button
          onClick={handleClear}
          style={{
            background: COLORS.RED_DIM,
            border: `1px solid ${COLORS.RED}33`,
            color: COLORS.RED,
            padding: "6px 12px",
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          CLEAR
        </button>
      )}
    </div>
  );
}

export const ApiKeyInput = memo(ApiKeyInputComponent);
