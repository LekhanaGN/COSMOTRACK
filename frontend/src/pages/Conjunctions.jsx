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

export default function Conjunctions() {
    const { noradId, hours, mode, setNoradId } = useMissionContext();
    return <ConjunctionView key={`${noradId}-${hours}-${mode}`} {...{ noradId, hours, mode, setNoradId }} />;
}

function ConjunctionView({ noradId, hours, mode, setNoradId }) {
    const req = useRequest();
    const [threshold, setThreshold] = useState(25);
    const [miss, setMiss] = useState(.45);
    const [speed, setSpeed] = useState(12);
    const [risk, setRisk] = useState('ALL');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('miss_distance_km');
    const [selected, setSelected] = useState(null);

    const d = req.data;
    const alerts = d?.alert ? [d.alert] : d?.alerts || [];
    const rows = alerts
        .filter(
            a =>
                (risk === 'ALL' || a.risk_level === risk) &&
                `${a.object_a.name} ${a.object_b.name} ${a.object_a.id} ${a.object_b.id}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
        )
        .sort((a, b) => a[sort] - b[sort]);
    const a = alerts.find(x => x.alert_id === selected) || rows[0];
    const trajectory = d?.trajectory || [];

    return (
        <Page
            title="Conjunction assessment"
            description="SGP4 catalogue screening and controlled synthetic close approaches. Distance-based risk, not collision probability."
        >
            <Panel title={`Screening controls · ${mode} · NORAD ${noradId}`}>
                <div className="flex flex-wrap items-end gap-4">
                    {mode === 'demo' ? (
                        <>
                            <label className={fieldLabelClass}>
                                Miss distance (km)
                                <input
                                    className={fieldInputClass}
                                    type="number"
                                    min=".01"
                                    max="100"
                                    step=".01"
                                    value={miss}
                                    onChange={e => setMiss(e.target.value)}
                                />
                            </label>
                            <label className={fieldLabelClass}>
                                Relative speed (km/s)
                                <input
                                    className={fieldInputClass}
                                    type="number"
                                    min=".1"
                                    max="20"
                                    step=".1"
                                    value={speed}
                                    onChange={e => setSpeed(e.target.value)}
                                />
                            </label>
                        </>
                    ) : (
                        <label className={fieldLabelClass}>
                            Screening distance (km)
                            <input
                                className={fieldInputClass}
                                type="number"
                                min="1"
                                max="100"
                                value={threshold}
                                onChange={e => setThreshold(e.target.value)}
                            />
                        </label>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Run
                            request={req}
                            onClick={() => {
                                setSelected(null);
                                req.run(() =>
                                    mode === 'demo'
                                        ? api.conjunctionDemo({
                                              norad_id: noradId,
                                              miss_distance: miss,
                                              relative_speed: speed,
                                          })
                                        : api.conjunctions({ hours, threshold, step: 60 })
                                );
                            }}
                        />
                        <Export data={d} name="conjunctions" />
                    </div>
                </div>
            </Panel>

            {d && (
                <>
                    <Stats
                        items={[
                            ['Total alerts', d.total_alerts ?? alerts.length],
                            ['Returned alerts', alerts.length],
                            ['Screened pairs', d.screened_pairs],
                            [
                                'Minimum returned miss (km)',
                                alerts.length ? fmt(Math.min(...alerts.map(x => x.miss_distance_km)), 3) : '—',
                            ],
                        ]}
                    />

                    <PlotPanel
                        title="Risk distribution"
                        data={[
                            {
                                type: 'bar',
                                x: Object.keys(d.risk_counts || (d.alert ? { [d.alert.risk_level]: 1 } : {})),
                                y: Object.values(d.risk_counts || (d.alert ? { [d.alert.risk_level]: 1 } : {})),
                                marker: { color: '#22d3ee' },
                            },
                        ]}
                    />

                    <Panel title="Conjunction register">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <input
                                className={`${fieldInputClass} min-w-52 flex-1`}
                                placeholder="Search object or NORAD"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <select
                                className={fieldInputClass}
                                value={risk}
                                onChange={e => setRisk(e.target.value)}
                            >
                                {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(v => (
                                    <option key={v}>{v}</option>
                                ))}
                            </select>
                            <select
                                className={fieldInputClass}
                                value={sort}
                                onChange={e => setSort(e.target.value)}
                            >
                                <option value="miss_distance_km">Miss distance</option>
                                <option value="seconds_to_tca">Time to approach</option>
                            </select>
                        </div>

                        <Table
                            headers={['Objects', 'Risk', 'TCA UTC', 'Miss km', 'Relative km/s', 'Details']}
                            rows={rows.map(x => [
                                <span className="font-sans font-medium text-[#E8E8E8]">
                                    {x.object_a.name} / {x.object_b.name}
                                </span>,
                                <Risk value={x.risk_level} />,
                                utc(x.tca),
                                fmt(x.miss_distance_km, 3),
                                fmt(x.relative_velocity_km_s),
                                <button
                                    type="button"
                                    className="rounded-sm border border-[#9B6B35]/60 bg-[#302419] px-2 py-0.5 font-sans text-[11px] font-medium text-[#C48A42] transition hover:bg-[#9B6B35] hover:text-[#080808]"
                                    onClick={() => setSelected(x.alert_id)}
                                >
                                    Inspect
                                </button>,
                            ])}
                        />
                    </Panel>

                    {a && (
                        <Panel title="Selected encounter">
                            <div className="space-y-2.5 rounded border border-[#303030] bg-[#101010] p-3.5">
                                <p className="text-xs leading-relaxed text-[#E8E8E8]">{a.explanation}</p>
                                <p className="text-xs leading-relaxed text-[#A3A3A3]">{a.recommended_action}</p>
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-2.5">
                                    <p className="font-mono text-xs tabular-nums text-[#E8E8E8]">
                                        TCA: {utc(a.tca)} · At screening: {fmt(a.hours_to_tca)} hours
                                    </p>
                                    <button
                                        type="button"
                                        className="rounded border border-[#9B6B35]/60 bg-[#302419] px-2.5 py-1 text-xs font-medium text-[#C48A42] transition hover:bg-[#9B6B35] hover:text-[#080808]"
                                        onClick={() => setNoradId(a.object_a.id)}
                                    >
                                        Select primary object globally
                                    </button>
                                </div>
                            </div>

                            <PlotPanel
                                title="Relative position at closest approach (GCRS km)"
                                data={[
                                    {
                                        type: 'scatter3d',
                                        mode: 'markers+text',
                                        x: [0, a.position_b_km[0] - a.position_a_km[0]],
                                        y: [0, a.position_b_km[1] - a.position_a_km[1]],
                                        z: [0, a.position_b_km[2] - a.position_a_km[2]],
                                        text: ['Primary', 'Secondary'],
                                        marker: { size: 6, color: ['#22d3ee', '#f87171'] },
                                        textfont: { color: '#E8E8E8' },
                                    },
                                ]}
                                layout={{ scene: { aspectmode: 'data' } }}
                            />
                        </Panel>
                    )}

                    {trajectory.length > 0 && (
                        <div className="grid gap-4 xl:grid-cols-2">
                            <PlotPanel
                                title="Synthetic separation around TCA (km)"
                                data={[
                                    {
                                        x: trajectory.map(x => x.seconds_from_tca),
                                        y: trajectory.map(x => x.separation_km),
                                        type: 'scatter',
                                        line: { color: '#22d3ee', width: 2 },
                                    },
                                ]}
                            />
                            <PlotPanel
                                title="Synthetic relative encounter path (km)"
                                data={[
                                    {
                                        type: 'scatter3d',
                                        mode: 'lines',
                                        x: trajectory.map(x => x.relative_position_km[0]),
                                        y: trajectory.map(x => x.relative_position_km[1]),
                                        z: trajectory.map(x => x.relative_position_km[2]),
                                        line: { color: '#38bdf8', width: 4 },
                                    },
                                ]}
                                layout={{ scene: { aspectmode: 'data' } }}
                            />
                        </div>
                    )}
                </>
            )}
        </Page>
    );
}
