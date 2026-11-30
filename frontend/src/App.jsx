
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
    <div className="min-h-screen bg-[#080808] text-[#E8E8E8]">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:ml-64">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-3.5 md:p-5">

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

        <footer className="border-t border-[#303030] bg-[#101010] px-4 py-3 md:px-5">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#737373]">
            <span>COSMOTRACK v1.0.0 | SPACE DOMAIN AWARENESS</span>
            <span>TECHNOLOGY DEMONSTRATOR</span>
          </div>
        </footer>

      </div>

    </div>
  );
}
