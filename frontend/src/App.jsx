
import {
  Orbit,
  Database,
  ShieldAlert,
  CalendarClock,
  Server,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
  Activity,
  Clock,
} from "lucide-react";

import StatCard from "./components/StatCard";
import useMission from "./hooks/useMission";

export default function App() {
  const {
    mission,
    loading,
    error,
    lastUpdated,
    refresh,
  } = useMission();

  const operational =
    mission?.system_status === "OPERATIONAL";

  return (
    <main className="min-h-screen bg-[#080e1a] p-5 md:p-8">

      {/* HEADER */}

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">

        <div className="flex items-center gap-4">

          <div className="rounded-xl border border-cyan-900 bg-cyan-950/30 p-3">
            <Orbit
              size={36}
              className="text-cyan-400"
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-widest text-cyan-400 md:text-3xl">
              COSMOTRACK
            </h1>

            <p className="mt-1 text-xs tracking-widest text-slate-400">
              SPACE DOMAIN AWARENESS PLATFORM
            </p>
          </div>

        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm transition hover:border-cyan-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </header>

      {/* PAGE TITLE */}

      <section className="my-8 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-2xl font-semibold">
            Mission Control
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Backend integration and system monitoring
          </p>
        </div>

        {lastUpdated && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} />
            Last updated:{" "}
            {lastUpdated.toLocaleTimeString()}
          </div>
        )}

      </section>

      {/* LOADING STATE */}

      {loading && !mission && (
        <div className="flex items-center gap-3 rounded-xl border border-cyan-900 bg-cyan-950/20 p-6 text-cyan-400">

          <LoaderCircle
            size={24}
            className="animate-spin"
          />

          Retrieving mission intelligence from FastAPI...

        </div>
      )}

      {/* ERROR STATE */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-900 bg-red-950/20 p-5 text-red-400">

          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle size={20} />
            Backend connection failed
          </div>

          <p className="mt-3 text-sm">
            {error}
          </p>

          <p className="mt-2 text-xs">
            Ensure FastAPI is running on port 8000.
            Previously loaded data may be outdated.
          </p>

        </div>
      )}

      {/* SUCCESS STATE */}

      {mission && !error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-900 bg-emerald-950/20 p-4 text-emerald-400">

          <CheckCircle2 size={22} />

          Frontend successfully connected to CosmoTrack backend

        </div>
      )}

      {mission && (
        <>

          {/* STATISTICS */}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="System Status"
              value={mission.system_status}
              icon={Server}
              color={
                operational ? "#4ade80" : "#fbbf24"
              }
              subtitle="Mission platform health"
            />

            <StatCard
              title="Tracked Objects"
              value={mission.catalogue?.total_objects}
              icon={Database}
              color="#22d3ee"
              subtitle="Orbital catalogue"
            />

            <StatCard
              title="Mission Alerts"
              value={mission.alert_feed?.total_alerts}
              icon={ShieldAlert}
              color="#fbbf24"
              subtitle="Conjunction and anomaly alerts"
            />

            <StatCard
              title="Scheduled Observations"
              value={mission.scheduler?.total_scheduled}
              icon={CalendarClock}
              color="#c084fc"
              subtitle="Autonomous sensor allocation"
            />

          </section>

          {/* MODULE STATUS */}

          <section className="mt-6 rounded-xl border border-slate-800 bg-[#111b2d] p-6">

            <div className="mb-5 flex items-center gap-3">
              <Activity className="text-cyan-400" />
              <h3 className="text-lg font-semibold">
                Backend Module Status
              </h3>
            </div>

            {Object.entries(
              mission.module_status || {}
            ).map(([name, details]) => {
              const status =
                typeof details === "string"
                  ? details
                  : details?.status || "UNKNOWN";

              return (
                <div
                  key={name}
                  className="flex items-center justify-between gap-3 border-b border-slate-800 py-4 last:border-0"
                >

                  <span className="capitalize text-slate-300">
                    {name.replaceAll("_", " ")}
                  </span>

                  <span
                    className={`rounded-md px-3 py-1 text-xs font-medium ${status === "AVAILABLE"
                        ? "bg-emerald-950 text-emerald-400"
                        : status === "DISABLED"
                          ? "bg-slate-800 text-slate-400"
                          : "bg-amber-950 text-amber-400"
                      }`}
                  >
                    {status}
                  </span>

                </div>
              );
            })}

          </section>

          {/* WARNINGS */}

          {mission.warnings?.length > 0 && (
            <section className="mt-6 rounded-xl border border-amber-900 bg-amber-950/20 p-5">

              <h3 className="font-semibold text-amber-400">
                System Warnings
              </h3>

              {mission.warnings.map((warning, index) => (
                <p
                  key={index}
                  className="mt-2 text-sm text-amber-300"
                >
                  {typeof warning === "string"
                    ? warning
                    : JSON.stringify(warning)}
                </p>
              ))}

            </section>
          )}

          {/* RAW API RESPONSE */}

          <details className="mt-6 rounded-xl border border-slate-800 bg-[#111b2d] p-5">

            <summary className="cursor-pointer text-sm font-medium text-cyan-400">
              Inspect Mission API Response
            </summary>

            <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap break-words text-xs text-slate-400">
              {JSON.stringify(mission, null, 2)}
            </pre>

          </details>

        </>
      )}

      {/* FOOTER */}

      <footer className="mt-10 border-t border-slate-800 pt-5 text-xs text-slate-500">

        COSMOTRACK | Space Domain Awareness Technology
        Demonstrator | Real orbital catalogue data |
        Simulated sensor operations

      </footer>

    </main>
  );
}
