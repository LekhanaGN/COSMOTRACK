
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
import Conjunctions from "./pages/Conjunctions";
import Anomalies from "./pages/Anomalies";
import Scheduler from "./pages/Scheduler";
import Tracking from "./pages/Tracking";
import Fusion from "./pages/Fusion";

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
              element={<Tracking />}
            />

            <Route
              path="/fusion"
              element={<Fusion />}
            />

            <Route
              path="/conjunctions"
              element={<Conjunctions />}
            />

            <Route
              path="/anomalies"
              element={<Anomalies />}
            />

            <Route
              path="/scheduler"
              element={<Scheduler />}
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
