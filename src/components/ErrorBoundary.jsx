import { Component } from "react";
import { COLORS } from "../utils/constants";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: "100vh",
            background: COLORS.DARK,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
          }}
        >
          <div
            style={{
              background: COLORS.CARD,
              border: `1px solid ${COLORS.RED}44`,
              borderRadius: 12,
              padding: 32,
              maxWidth: 500,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ color: COLORS.RED, fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
              Something went wrong
            </h2>
            <p style={{ color: COLORS.TEXT_DIM, fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
              The application encountered an unexpected error. Please try refreshing the page.
            </p>
            <p style={{ color: COLORS.TEXT_DIM, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", marginBottom: 20 }}>
              {this.state.error?.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                background: COLORS.ACCENT,
                color: COLORS.DARK,
                border: "none",
                padding: "10px 24px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
