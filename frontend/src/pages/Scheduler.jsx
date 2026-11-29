import { useState } from 'react';
import useMissionContext from '../context/useMissionContext';
import api from '../services/api';
import {
    Page,
    Panel,
    Run,
    Stats,
    Table,
    PlotPanel,
    Export,
    Risk,
    fieldInputClass,
    fieldLabelClass,
} from '../components/OperationsUI';
import { useRequest, fmt, utc } from '../utils/operations';

const factors = ['conjunction', 'anomaly', 'uncertainty', 'visibility', 'urgency'];

export default function Scheduler() {
    const { noradId, hours, maxObjects, mode } = useMissionContext();
    return <SchedulerView key={`${noradId}-${hours}-${maxObjects}-${mode}`} {...{ noradId, hours, maxObjects, mode }} />;
}

function SchedulerView({ noradId, hours, maxObjects, mode }) {
    const plan = useRequest();
    const visibility = useRequest();
    const priority = useRequest();
    const [maxTasks, setMaxTasks] = useState(10);
    const [fusion, setFusion] = useState(true);
    const [sensor, setSensor] = useState('ALL');
    const [weights, setWeights] = useState(Object.fromEntries(factors.map(f => [f, .5])));

    const d = plan.data;
    const tasks = d?.schedule || [];
    const shown = tasks.filter(t => sensor === 'ALL' || t.sensor === sensor);
    const sensors = [...new Set(tasks.map(t => t.sensor))];

    return (
        <Page
            title="Autonomous sensor scheduler"
            description="Risk-prioritised greedy observation allocation with simulated sensor limits. Plans are not commands to physical hardware."
        >
            <Panel title={`Planning controls · ${mode} · ${hours} hours · ${maxObjects} objects`}>
                <div className="flex flex-wrap items-end gap-4">
                    <label className={fieldLabelClass}>
                        Maximum tasks
                        <input
                            className={fieldInputClass}
                            type="number"
                            min="1"
                            max="60"
                            value={maxTasks}
                            onChange={e => setMaxTasks(e.target.value)}
                        />
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#303030] bg-[#101010] px-3 py-1.5 text-xs text-[#E8E8E8]">
                        <input
                            type="checkbox"
                            checked={fusion}
                            onChange={e => setFusion(e.target.checked)}
                            className="accent-[#C48A42]"
                        />
                        Include fusion uncertainty
                    </label>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Run
                            request={plan}
                            label="Generate schedule"
                            onClick={() =>
                                plan.run(() =>
                                    api.scheduler({
                                        hours,
                                        max_objects: maxObjects,
                                        max_tasks: maxTasks,
                                        mode,
                                        include_fusion: fusion,
                                    })
                                )
                            }
                        />
                        <Export data={d} name="sensor-schedule" />
                    </div>
                </div>
            </Panel>

            {d && (
                <>
                    <Stats
                        items={[
                            ['Candidates', d.total_candidates],
                            ['Scheduled', d.total_scheduled],
                            ['Unscheduled', d.total_unscheduled],
                            [
                                'Urgent coverage',
                                d.urgent_coverage_percent == null ? 'N/A' : `${fmt(d.urgent_coverage_percent)}%`,
                            ],
                        ]}
                    />

                    <Panel title="Schedule integrity">
                        <div className="space-y-2.5 rounded border border-[#303030] bg-[#101010] p-3.5">
                            <p
                                className={`inline-block rounded-sm border px-2 py-0.5 font-mono text-xs font-semibold ${d.validation.valid
                                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                                        : 'border-red-500/35 bg-red-500/10 text-red-400'
                                    }`}
                            >
                                {d.validation.valid
                                    ? 'VALID — no reported conflicts'
                                    : `INVALID — ${d.validation.total_violations} violations`}
                            </p>

                            {(d.warnings || []).map((w, i) => (
                                <p key={i} className="text-xs text-amber-300">
                                    {typeof w === 'string' ? w : JSON.stringify(w)}
                                </p>
                            ))}

                            {!d.validation.valid && (
                                <pre className="whitespace-pre-wrap rounded border border-[#303030] bg-[#161616] p-3 font-mono text-xs text-[#E8E8E8]">
                                    {JSON.stringify(d.validation.violations, null, 2)}
                                </pre>
                            )}

                            <p className="font-mono text-[11px] tabular-nums text-[#A3A3A3]">
                                {utc(d.planning_start)} — {utc(d.planning_end)}
                            </p>
                        </div>
                    </Panel>

                    <PlotPanel
                        title="Observation timeline (UTC)"
                        data={sensors.map((s, i) => ({
                            type: 'scatter',
                            mode: 'lines+markers',
                            name: s,
                            x: tasks.filter(t => t.sensor === s).flatMap(t => [t.start_time, t.end_time, null]),
                            y: tasks.filter(t => t.sensor === s).flatMap(() => [s, s, null]),
                            text: tasks.filter(t => t.sensor === s).flatMap(t => [t.satellite_name, t.satellite_name, null]),
                            line: { width: 12, color: ['#22d3ee', '#34d399', '#c084fc'][i % 3] },
                        }))}
                        layout={{
                            xaxis: { type: 'date', range: [d.planning_start, d.planning_end] },
                            yaxis: { type: 'category' },
                        }}
                    />

                    <PlotPanel
                        title="Sensor utilisation (%)"
                        data={[
                            {
                                type: 'bar',
                                x: Object.keys(d.sensor_utilisation),
                                y: Object.values(d.sensor_utilisation).map(x => x.utilisation_percent),
                                marker: { color: '#34d399' },
                            },
                        ]}
                        layout={{ yaxis: { range: [0, 100] } }}
                    />

                    <Panel title="Scheduled observations">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <select
                                className={fieldInputClass}
                                value={sensor}
                                onChange={e => setSensor(e.target.value)}
                            >
                                {['ALL', ...sensors].map(s => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                        </div>
                        <Table
                            headers={['Target', 'Sensor', 'Start UTC', 'End UTC', 'Priority', 'Reason']}
                            rows={shown.map(t => [
                                <span className="font-sans font-medium text-[#E8E8E8]">
                                    {`${t.satellite_name} (${t.norad_id})`}
                                </span>,
                                t.sensor,
                                utc(t.start_time),
                                utc(t.end_time),
                                <span className="inline-flex items-center gap-1.5">
                                    <Risk value={t.priority_level} /> {fmt(t.priority_score)}
                                </span>,
                                <span className="font-sans text-[#A3A3A3]">{t.explanation}</span>,
                            ])}
                        />
                    </Panel>

                    <Panel title="Unscheduled targets">
                        <Table
                            headers={['Target', 'Reason']}
                            rows={d.unscheduled.map(t => [
                                <span className="font-sans font-medium text-[#E8E8E8]">{t.satellite_name}</span>,
                                <span className="font-sans text-[#A3A3A3]">{t.reason}</span>,
                            ])}
                        />
                    </Panel>
                </>
            )}

            <Panel title={`Visibility prediction · NORAD ${noradId}`}>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Run
                        request={visibility}
                        label="Predict visibility"
                        onClick={() => visibility.run(() => api.visibility(noradId, { hours }))}
                    />
                </div>
                {visibility.data && (
                    <Table
                        headers={['Sensor', 'Start UTC', 'End UTC', 'Max elevation (°)', 'Min range (km)']}
                        rows={visibility.data.windows.map(w => [
                            w.sensor,
                            utc(w.start_time),
                            utc(w.end_time),
                            fmt(w.max_elevation_deg),
                            fmt(w.min_range_km),
                        ])}
                    />
                )}
            </Panel>

            <Panel title="Priority calculator">
                <div className="grid gap-3 md:grid-cols-2">
                    {factors.map(f => (
                        <label
                            key={f}
                            className="flex flex-col gap-2 rounded border border-[#303030] bg-[#101010] p-3 text-xs"
                        >
                            <div className="flex items-center justify-between">
                                <span className="font-semibold uppercase tracking-wider text-[#E8E8E8]">{f}</span>
                                <span className="font-mono tabular-nums text-[#C48A42]">{weights[f]}</span>
                            </div>
                            <input
                                className="block w-full accent-[#C48A42]"
                                type="range"
                                min="0"
                                max="1"
                                step=".05"
                                value={weights[f]}
                                onChange={e => setWeights(v => ({ ...v, [f]: Number(e.target.value) }))}
                            />
                        </label>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Run
                        request={priority}
                        label="Calculate priority"
                        onClick={() => priority.run(() => api.calculatePriority(weights))}
                    />
                </div>
                {priority.data && (
                    <>
                        <div className="flex flex-wrap items-center gap-3 rounded border border-[#303030] bg-[#101010] px-3.5 py-2.5 text-xs">
                            <span className="font-mono font-semibold tabular-nums text-[#E8E8E8]">
                                Score: {fmt(priority.data.priority_score)} / 100
                            </span>
                            <Risk value={priority.data.priority_level} />
                        </div>
                        <PlotPanel
                            title="Weighted contributions"
                            data={[
                                {
                                    type: 'bar',
                                    x: Object.keys(priority.data.contributions),
                                    y: Object.values(priority.data.contributions),
                                    marker: { color: '#22d3ee' },
                                },
                            ]}
                        />
                    </>
                )}
            </Panel>
        </Page>
    );
}
