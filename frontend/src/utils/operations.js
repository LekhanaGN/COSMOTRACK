import { useState, useRef } from 'react';
export const inputClass = 'rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200';
export const fmt = (v, n = 2) => typeof v === 'number' && Number.isFinite(v) ? v.toFixed(n) : '—';
export const utc = v => v ? new Date(v).toISOString().replace('T', ' ').replace('Z', ' UTC') : '—';
export function useRequest() {
    const [data, setData] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
    const pending = useRef(false);
    async function run(fn) { if (pending.current) return; pending.current = true; setBusy(true); setError(''); setData(null); try { setData(await fn()); } catch (e) { setError(e.message); } finally { pending.current = false; setBusy(false); } }
    return { data, error, busy, run };
}
