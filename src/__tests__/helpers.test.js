import { describe, it, expect } from "vitest";
import {
  parsePrice,
  calculatePositionSize,
  formatINR,
  getIndicatorStatus,
  validateCapital,
  parseAgentResponse,
  formatTimestamp,
} from "../utils/helpers";

describe("parsePrice", () => {
  it("parses numeric values", () => {
    expect(parsePrice(123.45)).toBe(123.45);
  });

  it("parses string prices with currency symbols", () => {
    expect(parsePrice("₹1234.56")).toBe(1234.56);
  });

  it("parses string prices with commas", () => {
    expect(parsePrice("1,234.56")).toBe(1234.56);
  });

  it("returns 0 for invalid input", () => {
    expect(parsePrice("abc")).toBe(0);
    expect(parsePrice(null)).toBe(0);
    expect(parsePrice(undefined)).toBe(0);
  });
});

describe("calculatePositionSize", () => {
  it("calculates correct position size", () => {
    const result = calculatePositionSize(100000, 1, 100, 95);
    expect(result.qty).toBe(200); // 1000 / 5 = 200
    expect(result.totalInvest).toBe(20000);
    expect(result.potentialLoss).toBe(1000);
    expect(result.maxRisk).toBe(1000);
    expect(result.riskPerShare).toBe(5);
  });

  it("returns 0 qty when stop loss equals entry", () => {
    const result = calculatePositionSize(100000, 1, 100, 100);
    expect(result.qty).toBe(0);
  });

  it("handles sell direction (SL above entry)", () => {
    const result = calculatePositionSize(100000, 1, 100, 105);
    expect(result.qty).toBe(200);
    expect(result.riskPerShare).toBe(5);
  });
});

describe("formatINR", () => {
  it("formats with rupee symbol", () => {
    const result = formatINR(100000);
    expect(result).toContain("₹");
    expect(result).toContain("1,00,000");
  });

  it("handles zero", () => {
    expect(formatINR(0)).toBe("₹0");
  });
});

describe("getIndicatorStatus", () => {
  it("detects bullish status", () => {
    expect(getIndicatorStatus("Price is above EMA", "above", "below")).toBe("bullish");
  });

  it("detects bearish status", () => {
    expect(getIndicatorStatus("Trading below support", "above", "below")).toBe("bearish");
  });

  it("returns neutral for ambiguous values", () => {
    expect(getIndicatorStatus("at level", "above", "below")).toBe("neutral");
  });

  it("returns neutral for null/undefined", () => {
    expect(getIndicatorStatus(null, "above", "below")).toBe("neutral");
    expect(getIndicatorStatus(undefined, "above", "below")).toBe("neutral");
  });
});

describe("validateCapital", () => {
  it("accepts valid capital", () => {
    expect(validateCapital(100000)).toEqual({ valid: true, error: null });
  });

  it("rejects capital below minimum", () => {
    const result = validateCapital(500);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("1,000");
  });

  it("rejects capital above maximum", () => {
    const result = validateCapital(200000000);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("10 Crore");
  });

  it("rejects non-finite values", () => {
    expect(validateCapital(NaN).valid).toBe(false);
    expect(validateCapital(Infinity).valid).toBe(false);
  });
});

describe("parseAgentResponse", () => {
  it("parses clean JSON", () => {
    const json = '{"market_overview": {"sentiment": "BULLISH"}, "trades": []}';
    const result = parseAgentResponse(json);
    expect(result.market_overview.sentiment).toBe("BULLISH");
  });

  it("parses JSON wrapped in markdown code fences", () => {
    const text = '```json\n{"market_overview": {"sentiment": "BEARISH"}, "trades": []}\n```';
    const result = parseAgentResponse(text);
    expect(result.market_overview.sentiment).toBe("BEARISH");
  });

  it("extracts JSON from mixed text", () => {
    const text = 'Here is the analysis:\n{"market_overview": {"sentiment": "SIDEWAYS"}, "trades": []}\nEnd.';
    const result = parseAgentResponse(text);
    expect(result.market_overview.sentiment).toBe("SIDEWAYS");
  });

  it("throws on invalid JSON", () => {
    expect(() => parseAgentResponse("not json at all")).toThrow();
  });
});

describe("formatTimestamp", () => {
  it("formats ISO string to readable date", () => {
    const result = formatTimestamp("2024-01-15T10:30:00.000Z");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});
