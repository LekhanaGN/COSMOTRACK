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

const fields = [
    'position_residual_m',
    'velocity_residual_m_s',
    'lidar_residual_m',
    'radar_residual_m',
    'radar_range_rate_residual_m_s',
    'optical_residual_deg',
];

export default function Anomalies() {
    const { noradId } = useMissionContext();
    return <AnomalyView key={noradId} noradId={noradId} />;
}

function AnomalyView({ noradId }) {
    const demo = useRequest();
    const metrics = useRequest();
    const custom = useRequest();
    const [strength, setStrength] = useState(8);
    const [samples, setSamples] = useState(120);
    const [feature, setFeature] = useState(fields[0]);
    const [severity, setSeverity] = useState('ALL');
    const [values, setValues] = useState(Object.fromEntries(fields.map(f => [f, 0])));

    const d = demo.data;
    const m = metrics.data;
    const c = custom.data;
    const timeline = d?.timeline || [];

    return (
        <Page
            title="AI anomaly detection"
            description="Hybrid Isolation Forest and statistical residual analysis. Synthetic labelled evaluation; scores are not probabilities."
        >
            <Panel title={`Synthetic experiment · NORAD ${noradId}`}>
                <div className="flex flex-wrap items-end gap-4">
                    <label className={fieldLabelClass}>
                        Samples
                        <input
                            className={fieldInputClass}
                            type="number"
                            min="30"
                            max="500"
                            value={samples}
                            onChange={e => setSamples(e.target.value)}
                        />
                    </label>
                    <label className={fieldLabelClass}>
                        Injection strength
                        <input
                            className={fieldInputClass}
                            type="number"
                            min="1"
                            max="20"
                            value={strength}
                            onChange={e => setStrength(e.target.value)}
                        />
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Run
                            request={demo}
                            onClick={() => demo.run(() => api.anomalyDemo({ norad_id: noradId, samples, strength }))}
                        />
                        <Export data={d} name="anomaly-demo" />
                    </div>
                </div>
            </Panel>

            {d && (
                <>
                    <Stats
                        items={[
                            ['Samples', d.total_samples],
                            ['Injected', d.injected_anomalies],
                            ['Detected', d.detected_anomalies],
                            ['F1', fmt(d.f1_score, 3)],
                        ]}
                    />

                    <div className="grid gap-4 xl:grid-cols-2">
                        <PlotPanel
                            title="Anomaly score timeline"
                            data={[
                                {
                                    x: timeline.map(x => x.elapsed_seconds),
                                    y: timeline.map(x => x.anomaly_score),
                                    type: 'scatter',
                                    name: 'Score',
                                    line: { color: '#22d3ee', width: 2 },
                                },
                                {
                                    x: timeline.filter(x => x.is_anomaly).map(x => x.elapsed_seconds),
                                    y: timeline.filter(x => x.is_anomaly).map(x => x.anomaly_score),
                                    type: 'scatter',
                                    mode: 'markers',
                                    name: 'Detected',
                                    marker: { color: '#f87171', size: 7 },
                                },
                            ]}
                        />

                        <Panel title="Residual channel">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[10px] font-medium uppercase tracking-wider text-[#A3A3A3]">
                                    Telemetry channel
                                </span>
                                <select
                                    className={fieldInputClass}
                                    value={feature}
                                    onChange={e => setFeature(e.target.value)}
                                >
                                    {fields.map(f => (
                                        <option key={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                            <PlotPanel
                                title={feature}
                                data={[
                                    {
                                        x: timeline.map(x => x.elapsed_seconds),
                                        y: timeline.map(x => x.features[feature]),
                                        type: 'scatter',
                                        line: { color: '#a78bfa', width: 2 },
                                    },
                                ]}
                            />
                        </Panel>
                    </div>

                    <Panel title="Detected anomalies">
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                className={fieldInputClass}
                                value={severity}
                                onChange={e => setSeverity(e.target.value)}
                            >
                                {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(x => (
                                    <option key={x}>{x}</option>
                                ))}
                            </select>
                        </div>
                        <Table
                            headers={['UTC', 'Severity', 'Suspected type', 'Score', 'Source', 'Explanation / action']}
                            rows={d.alerts
                                .filter(x => severity === 'ALL' || x.severity === severity)
                                .map(x => [
                                    utc(x.timestamp),
                                    <Risk value={x.severity} />,
                                    <span className="font-sans font-medium text-[#E8E8E8]">{x.suspected_type}</span>,
                                    fmt(x.anomaly_score),
                                    x.detection_source,
                                    <span className="font-sans text-[#A3A3A3]">
                                        {`${x.explanation} ${x.recommended_action}`}
                                    </span>,
                                ])}
                        />
                    </Panel>
                </>
            )}

            <Panel title="Model evaluation">
                <div className="flex flex-wrap items-center gap-2.5">
                    <Run
                        request={metrics}
                        label="Evaluate model"
                        onClick={() => metrics.run(() => api.anomalyMetrics())}
                    />
                    {m && <Export data={m} name="anomaly-evaluation" />}
                </div>
                {m && (
                    <>
                        <Stats items={['accuracy', 'precision', 'recall', 'f1_score'].map(k => [k, fmt(m[k], 3)])} />
                        <PlotPanel
                            title="Hybrid vs ML-only metrics"
                            data={[
                                {
                                    type: 'bar',
                                    name: 'Hybrid',
                                    x: ['precision', 'recall', 'f1_score'],
                                    y: ['precision', 'recall', 'f1_score'].map(k => m[k]),
                                    marker: { color: '#22d3ee' },
                                },
                                {
                                    type: 'bar',
                                    name: 'ML only',
                                    x: ['precision', 'recall', 'f1_score'],
                                    y: ['precision', 'recall', 'f1_score'].map(k => m.ml_only_metrics[k]),
                                    marker: { color: '#a78bfa' },
                                },
                            ]}
                            layout={{ barmode: 'group', yaxis: { range: [0, 1] } }}
                        />
                    </>
                )}
            </Panel>

            <Panel title="Analyze custom residual observation">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {fields.map(f => (
                        <label key={f} className={fieldLabelClass}>
                            {f}
                            <input
                                className={`${fieldInputClass} w-full font-mono`}
                                type="number"
                                step="any"
                                value={values[f]}
                                onChange={e => setValues(v => ({ ...v, [f]: e.target.value }))}
                            />
                        </label>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <Run
                        request={custom}
                        label="Analyze observation"
                        onClick={() =>
                            custom.run(() =>
                                api.analyzeAnomaly(Object.fromEntries(fields.map(f => [f, Number(values[f])])))
                            )
                        }
                    />
                    {c && <Export data={c} name="custom-anomaly" />}
                </div>
                {c && (
                    <div className="space-y-2 rounded border border-[#303030] bg-[#101010] p-3.5">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#E8E8E8]">
                            <Risk value={c.severity} />
                            <span>{c.suspected_type}</span>
                            <span className="font-mono text-[#C48A42]">Score {fmt(c.anomaly_score)}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#E8E8E8]">{c.explanation}</p>
                        <p className="text-xs leading-relaxed text-[#A3A3A3]">{c.recommended_action}</p>
                    </div>
                )}
            </Panel>
        </Page>
    );
}
