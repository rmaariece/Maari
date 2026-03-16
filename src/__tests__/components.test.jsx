import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Badge } from "../components/Badge";
import { ConfidenceMeter } from "../components/ConfidenceMeter";
import { IndicatorPill } from "../components/IndicatorPill";
import { SectorHeat } from "../components/SectorHeat";
import { Checklist } from "../components/Checklist";
import { ErrorBoundary } from "../components/ErrorBoundary";

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => { store[key] = String(value); }),
    removeItem: vi.fn((key) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
  vi.clearAllMocks();
});

describe("Badge", () => {
  it("renders children text", () => {
    render(<Badge color="#fff" bg="#000">TEST</Badge>);
    expect(screen.getByText("TEST")).toBeInTheDocument();
  });

  it("applies correct styles", () => {
    render(<Badge color="#ff0000" bg="#ff000022">BULLISH</Badge>);
    const badge = screen.getByText("BULLISH");
    expect(badge.style.color).toBe("rgb(255, 0, 0)");
  });
});

describe("ConfidenceMeter", () => {
  it("renders percentage value", () => {
    render(<ConfidenceMeter value={85} />);
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("clamps value to 0-100 range", () => {
    render(<ConfidenceMeter value={150} />);
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("handles non-numeric value", () => {
    render(<ConfidenceMeter value="abc" />);
    expect(screen.getByText("0%")).toBeInTheDocument();
  });

  it("has correct aria attributes", () => {
    render(<ConfidenceMeter value={75} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "75");
  });
});

describe("IndicatorPill", () => {
  it("renders label and value", () => {
    render(<IndicatorPill label="RSI" value="65" status="neutral" />);
    expect(screen.getByText("RSI")).toBeInTheDocument();
    expect(screen.getByText("65")).toBeInTheDocument();
  });
});

describe("SectorHeat", () => {
  it("renders sector data", () => {
    const sectors = [
      { sector: "Banking", strength: "STRONG", note: "FII buying" },
      { sector: "IT", strength: "WEAK", note: "Global headwinds" },
    ];
    render(<SectorHeat sectors={sectors} />);
    expect(screen.getByText("Banking")).toBeInTheDocument();
    expect(screen.getByText("IT")).toBeInTheDocument();
  });

  it("handles empty sectors", () => {
    render(<SectorHeat sectors={[]} />);
    expect(screen.getByText("No sector data available")).toBeInTheDocument();
  });

  it("handles null sectors", () => {
    render(<SectorHeat sectors={null} />);
    expect(screen.getByText("No sector data available")).toBeInTheDocument();
  });
});

describe("Checklist", () => {
  it("renders all checklist items", () => {
    render(<Checklist />);
    expect(screen.getByText("PRE-TRADE CHECKLIST")).toBeInTheDocument();
    expect(screen.getByText(/EMA 20/)).toBeInTheDocument();
    expect(screen.getByText(/VWAP/)).toBeInTheDocument();
  });

  it("toggles checklist items on click", () => {
    render(<Checklist />);
    const firstItem = screen.getByText("Price is aligned with EMA 20 direction");
    fireEvent.click(firstItem);
    // After clicking, the checkbox should be checked
    const checkbox = screen.getAllByRole("checkbox")[0];
    expect(checkbox).toHaveAttribute("aria-checked", "true");
  });

  it("supports keyboard interaction", () => {
    render(<Checklist />);
    const firstCheckbox = screen.getAllByRole("checkbox")[0];
    fireEvent.keyDown(firstCheckbox, { key: "Enter" });
    expect(firstCheckbox).toHaveAttribute("aria-checked", "true");
  });

  it("shows reset button when items are checked", () => {
    render(<Checklist />);
    const firstItem = screen.getByText("Price is aligned with EMA 20 direction");
    fireEvent.click(firstItem);
    expect(screen.getByText("RESET")).toBeInTheDocument();
  });
});

describe("ErrorBoundary", () => {
  it("renders children when no error", () => {
    render(
      <ErrorBoundary>
        <div>Test Content</div>
      </ErrorBoundary>
    );
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("renders error UI when child throws", () => {
    const ThrowingComponent = () => {
      throw new Error("Test error");
    };

    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Test error")).toBeInTheDocument();
    expect(screen.getByText("Reload Application")).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
