import { ErrorBoundary } from "./components/ErrorBoundary";
import TradingAgent from "./components/TradingAgent";

function App() {
  return (
    <ErrorBoundary>
      <TradingAgent />
    </ErrorBoundary>
  );
}

export default App;
