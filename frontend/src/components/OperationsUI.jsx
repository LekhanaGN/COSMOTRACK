import Plot from 'react-plotly.js';
import { Play, Download, LoaderCircle, AlertTriangle } from 'lucide-react';

export const fieldInputClass =
    'rounded border border-[#303030] bg-[#101010] px-2.5 py-1.5 text-xs font-medium text-[#E8E8E8] outline-none transition placeholder:text-[#737373] hover:border-[#454545] focus:border-[#C48A42] disabled:opacity-50';

export const fieldLabelClass =
    'flex flex-col gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#A3A3A3]';

const AXIS_STYLE = {
    gridcolor: '#262626',
    zerolinecolor: '#383838',
    linecolor: '#303030',
    color: '#A3A3A3',
    tickfont: { color: '#A3A3A3', size: 11 },
    titlefont: { color: '#E8E8E8', size: 11 },
    automargin: true,
};

export function Page({ title, description, children }) {
    return (
        <div className="space-y-4">
            <header className="border-b border-[#303030] pb-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C48A42]">
                    COMMAND CENTRE / OPERATIONS
                </p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#E8E8E8]">
                    {title}
                </h1>
                <p className="mt-1 max-w-3xl text-xs text-[#A3A3A3]">
                    {description}
                </p>
            </header>
            {children}
        </div>
    );
}

export function Panel({ title, children }) {
    return (
        <section className="min-w-0 space-y-3 rounded border border-[#303030] bg-[#161616] p-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#303030] pb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                    {title}
                </h2>
            </div>
            {children}
        </section>
    );
}

export function Run({ request, onClick, label = 'Run analysis' }) {
    return (
        <>
            <button
                type="button"
                disabled={request.busy}
                onClick={onClick}
                className="inline-flex items-center gap-2 rounded border border-[#C48A42] bg-[#9B6B35] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#E8E8E8] transition hover:bg-[#C48A42] hover:text-[#080808] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {request.busy ? (
                    <LoaderCircle size={14} className="animate-spin" />
                ) : (
                    <Play size={13} />
                )}
                {request.busy ? 'Processing…' : label}
            </button>
            {request.error && (
                <div
                    role="alert"
                    className="flex w-full items-center gap-2 rounded border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                >
                    <AlertTriangle size={14} className="shrink-0 text-red-400" />
                    <span>{request.error}</span>
                </div>
            )}
        </>
    );
}

export function Stats({ items }) {
    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {items.map(([label, value]) => (
                <div
                    key={label}
                    className="rounded border border-[#303030] bg-[#161616] p-3.5 transition-colors hover:border-[#454545] hover:bg-[#1C1C1C]"
                >
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#A3A3A3]">
                        {label}
                    </p>
                    <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#C48A42]">
                        {value ?? '—'}
                    </p>
                </div>
            ))}
        </div>
    );
}

export function Table({ headers, rows }) {
    return (
        <div className="overflow-x-auto rounded border border-[#303030] bg-[#101010]">
            <table className="w-full text-left text-xs">
                <thead className="border-b border-[#303030] bg-[#1C1C1C] text-[10px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
                    <tr>
                        {headers.map(h => (
                            <th key={h} className="px-3 py-2 whitespace-nowrap">
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]">
                    {rows.map((r, i) => (
                        <tr key={i} className="transition-colors hover:bg-[#1C1C1C]">
                            {r.map((c, j) => (
                                <td key={j} className="px-3 py-2 align-top font-mono tabular-nums text-[#E8E8E8]">
                                    {c ?? '—'}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {!rows.length && (
                <p className="py-5 text-center text-xs text-[#737373]">
                    No matching records.
                </p>
            )}
        </div>
    );
}

export function PlotPanel({ title, data, layout = {} }) {
    const mergedLayout = {
        autosize: true,
        height: 340,
        paper_bgcolor: '#161616',
        plot_bgcolor: '#101010',
        font: { color: '#E8E8E8', size: 11 },
        hoverlabel: {
            bgcolor: '#101010',
            bordercolor: '#303030',
            font: { color: '#E8E8E8', size: 11 },
        },
        margin: { l: 58, r: 20, t: 18, b: 56 },
        ...layout,
        xaxis: { ...AXIS_STYLE, ...(layout.xaxis || {}) },
        yaxis: { ...AXIS_STYLE, ...(layout.yaxis || {}) },
        ...(layout.scene
            ? {
                  scene: {
                      bgcolor: '#101010',
                      xaxis: { ...AXIS_STYLE, ...(layout.scene.xaxis || {}) },
                      yaxis: { ...AXIS_STYLE, ...(layout.scene.yaxis || {}) },
                      zaxis: { ...AXIS_STYLE, ...(layout.scene.zaxis || {}) },
                      ...layout.scene,
                  },
              }
            : {}),
        ...(layout.legend ? { legend: { font: { color: '#E8E8E8', size: 11 }, ...layout.legend } } : {}),
    };

    return (
        <Panel title={title}>
            <Plot
                data={data}
                layout={mergedLayout}
                config={{ responsive: true, displaylogo: false }}
                useResizeHandler
                style={{ width: '100%' }}
            />
        </Panel>
    );
}

export function Export({ data, name }) {
    return (
        <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded border border-[#303030] bg-[#1C1C1C] px-3 py-1.5 text-xs font-medium text-[#E8E8E8] transition hover:border-[#9B6B35] hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!data}
            onClick={() => {
                const url = URL.createObjectURL(
                    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                );
                const a = document.createElement('a');
                a.href = url;
                a.download = name + '.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
        >
            <Download size={13} />
            Export JSON
        </button>
    );
}

export function Risk({ value }) {
    const badgeClass =
        ['CRITICAL', 'HIGH'].includes(value)
            ? 'border-red-500/35 bg-red-500/10 text-red-400'
            : value === 'MEDIUM'
                ? 'border-amber-500/35 bg-amber-500/10 text-amber-400'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400';

    return (
        <span className={`inline-block rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${badgeClass}`}>
            {value}
        </span>
    );
}
