
import { useState } from "react";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Overview from "./pages/Overview";
import Alerts from "./pages/Alerts";
import Placeholder from "./pages/Placeholder";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080e1a] text-slate-200">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:ml-64">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 md:p-6">

          <Routes>

            <Route
              path="/"
              element={<Overview />}
            />

            <Route
              path="/tracking"
              element={
                <Placeholder
                  title="Satellite Tracking"
                  description="Interactive 3D orbital surveillance and real catalogue propagation."
                  phase="9.3"
                />
              }
            />

            <Route
              path="/fusion"
              element={
                <Placeholder
                  title="Sensor Fusion"
                  description="LiDAR, radar and optical measurements with Extended Kalman Filter estimation."
                  phase="9.4"
                />
              }
            />

            <Route
              path="/conjunctions"
              element={
                <Placeholder
                  title="Conjunction Assessment"
                  description="Predictive close-approach screening and distance-based collision risk assessment."
                  phase="9.5"
                />
              }
            />

            <Route
              path="/anomalies"
              element={
                <Placeholder
                  title="AI Anomaly Detection"
                  description="Hybrid Isolation Forest and statistical residual analysis."
                  phase="9.6"
                />
              }
            />

            <Route
              path="/scheduler"
              element={
                <Placeholder
                  title="Sensor Scheduler"
                  description="Autonomous risk-prioritised observation planning."
                  phase="9.7"
                />
              }
            />

            <Route
              path="/alerts"
              element={<Alerts />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </main>

        <footer className="border-t border-slate-800 px-6 py-4 text-[10px] tracking-wide text-slate-500">

          COSMOTRACK v1.0.0 | SPACE DOMAIN AWARENESS |
          TECHNOLOGY DEMONSTRATOR

        </footer>

      </div>

    </div>
  );
}
