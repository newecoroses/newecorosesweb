'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { RefreshCw, Download } from 'lucide-react';

/* ── Palette (no yellow/gold) ──────────────────────────────── */
const C = {
    violet: '#7c3aed',
    emerald: '#059669',
    sky: '#0284c7',
    rose: '#e11d48',
    orange: '#ea580c',
    ink: '#1c1917',
};

/* ── Custom line icons ─────────────────────────────────────── */
type IconProps = { className?: string };
const base = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
};
function VisitorsIcon({ className }: IconProps) {
    return (
        <svg {...base} className={className}>
            <circle cx="12" cy="8.5" r="3.4" fill="currentColor" fillOpacity="0.14" />
            <path d="M5 19.5c.6-3.3 3.5-5.3 7-5.3s6.4 2 7 5.3" />
            <path d="M18.6 5.2a2.6 2.6 0 0 1 0 5" opacity="0.5" />
        </svg>
    );
}
function EnquiryIcon({ className }: IconProps) {
    return (
        <svg {...base} className={className}>
            <path d="M4.5 6.8A2.3 2.3 0 0 1 6.8 4.5h10.4a2.3 2.3 0 0 1 2.3 2.3v7.4a2.3 2.3 0 0 1-2.3 2.3H11l-4 3.4v-3.4h-.2a2.3 2.3 0 0 1-2.3-2.3Z" fill="currentColor" fillOpacity="0.14" />
            <path d="M8.5 9.5h7M8.5 12.2h4.2" />
        </svg>
    );
}
function ConversionIcon({ className }: IconProps) {
    return (
        <svg {...base} className={className}>
            <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.08" />
            <path d="M12 4a8 8 0 0 1 8 8h-8Z" fill="currentColor" fillOpacity="0.28" />
            <circle cx="12" cy="12" r="1.6" />
        </svg>
    );
}
function PeakIcon({ className }: IconProps) {
    return (
        <svg {...base} className={className}>
            <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.08" />
            <path d="M12 7.5V12l3 2" />
            <path d="M18.5 3.8l1.7 1.7M5.5 3.8 3.8 5.5" opacity="0.5" />
        </svg>
    );
}

/* ── Types & helpers ───────────────────────────────────────── */
type Range = '7d' | '30d' | '12m';
interface TrafficPoint { date: string; pageviews: number; enquiries: number }
interface ProductStat { product_id: string; product_name: string; total_views: number; total_enquiries: number; conversion_rate: number }
interface LogRow { id: string; created_at: string; product_name: string | null; device_type: string | null; browser: string | null }
interface Realtime { online: number; activePages: { page: string; count: number }[] }

const nf = (n: number) => n.toLocaleString('en-IN');
const fmtDate = (d: string, range: Range) => {
    if (range === '12m') {
        const dt = new Date(d + '-01T00:00:00');
        return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { month: 'short' });
    }
    const dt = new Date(d + 'T00:00:00');
    return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;
const ago = (iso: string) => {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'now';
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    if (s < 86400) return `${Math.floor(s / 3600)}h`;
    return `${Math.floor(s / 86400)}d`;
};
const getJson = async <T,>(url: string, fallback: T): Promise<T> => {
    try {
        const r = await fetch(url, { cache: 'no-store' });
        if (!r.ok) return fallback;
        const j = await r.json();
        return (j && !j.error ? j : fallback) as T;
    } catch {
        return fallback;
    }
};
const sum = (arr: TrafficPoint[], k: 'pageviews' | 'enquiries') => arr.reduce((a, b) => a + b[k], 0);
const delta = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : cur > 0 ? 100 : 0);

/* ── Small components ──────────────────────────────────────── */
function Delta({ value }: { value: number }) {
    const up = value >= 0;
    return (
        <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
        >
            <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" style={{ transform: up ? undefined : 'rotate(180deg)' }}>
                <path d="M5 1.5 9 8H1Z" />
            </svg>
            {Math.abs(value).toFixed(0)}%
        </span>
    );
}

function Pills<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
    return (
        <div className="flex items-center p-1 rounded-full bg-[#faf7f2] border border-black/[0.06]">
            {options.map(o => (
                <button
                    key={o.value}
                    onClick={() => onChange(o.value)}
                    className={`px-3.5 h-8 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        value === o.value ? 'bg-[#1c1917]' : 'text-zinc-500 hover:text-[#1c1917]'
                    }`}
                    style={value === o.value ? { color: '#ffffff' } : undefined}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

function Card({ title, right, children, className = '' }: { title?: string; right?: React.ReactNode; children: React.ReactNode; className?: string }) {
    return (
        <div className={`bg-white rounded-3xl border border-black/[0.06] p-6 ${className}`}>
            {(title || right) && (
                <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
                    <h2 className="text-base font-semibold text-[#1c1917]">{title}</h2>
                    {right}
                </div>
            )}
            {children}
        </div>
    );
}

const Empty = ({ loading, h = 180 }: { loading: boolean; h?: number }) => (
    <div className="flex items-center justify-center text-sm text-zinc-400" style={{ height: h }}>
        {loading ? '' : 'No data yet'}
    </div>
);

/* ── Traffic chart ─────────────────────────────────────────── */
type Metric = 'both' | 'pageviews' | 'enquiries';
function TrafficChart({ data, range, metric }: { data: TrafficPoint[]; range: Range; metric: Metric }) {
    const [hover, setHover] = useState<number | null>(null);
    const W = 720, H = 260, PL = 38, PR = 12, PT = 16, PB = 30;
    const iw = W - PL - PR, ih = H - PT - PB;
    const keys = (metric === 'both' ? ['pageviews', 'enquiries'] : [metric]) as ('pageviews' | 'enquiries')[];
    const colorOf = { pageviews: C.violet, enquiries: C.emerald };

    const max = Math.max(1, ...data.flatMap(d => keys.map(k => d[k])));
    const niceMax = Math.ceil(max / 4) * 4 || 4;
    const x = (i: number) => PL + (data.length <= 1 ? iw / 2 : (i / (data.length - 1)) * iw);
    const y = (v: number) => PT + ih - (v / niceMax) * ih;

    const line = (k: 'pageviews' | 'enquiries') => {
        const pts = data.map((d, i) => [x(i), y(d[k])] as const);
        let p = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1];
            const [x1, y1] = pts[i];
            const cx = (x0 + x1) / 2;
            p += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
        }
        return p;
    };
    const area = (k: 'pageviews' | 'enquiries') => `${line(k)} L${x(data.length - 1)},${PT + ih} L${x(0)},${PT + ih} Z`;
    const ticks = [0, 1, 2, 3, 4].map(t => (niceMax / 4) * t);
    const every = Math.max(1, Math.ceil(data.length / 7));
    const hp = hover !== null ? data[hover] : null;

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseLeave={() => setHover(null)}>
                <defs>
                    <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={C.violet} stopOpacity="0.24" />
                        <stop offset="100%" stopColor={C.violet} stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={C.emerald} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={C.emerald} stopOpacity="0" />
                    </linearGradient>
                </defs>
                {ticks.map(t => (
                    <g key={t}>
                        <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} stroke="#e7e5e4" strokeDasharray={t === 0 ? undefined : '3 5'} />
                        <text x={PL - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#a8a29e">{Math.round(t)}</text>
                    </g>
                ))}
                {keys.map(k => (
                    <g key={k}>
                        <path d={area(k)} fill={k === 'pageviews' ? 'url(#gv)' : 'url(#ge)'} />
                        <path d={line(k)} fill="none" stroke={colorOf[k]} strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                ))}
                {data.map((d, i) =>
                    i % every === 0 ? (
                        <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#a8a29e">{fmtDate(d.date, range)}</text>
                    ) : null
                )}
                {hover !== null && hp && (
                    <g>
                        <line x1={x(hover)} x2={x(hover)} y1={PT} y2={PT + ih} stroke="#d6d3d1" />
                        {keys.map(k => (
                            <circle key={k} cx={x(hover)} cy={y(hp[k])} r="4.5" fill="#fff" stroke={colorOf[k]} strokeWidth="2" />
                        ))}
                    </g>
                )}
                {data.map((d, i) => {
                    const w = data.length <= 1 ? iw : iw / (data.length - 1);
                    return <rect key={d.date} x={x(i) - w / 2} y={PT} width={w} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />;
                })}
            </svg>
            {hover !== null && hp && (
                <div
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-full px-3.5 py-2.5 rounded-2xl bg-white border border-black/[0.06] shadow-[0_16px_36px_-12px_rgba(28,25,23,0.3)] text-xs whitespace-nowrap"
                    style={{ left: `${(x(hover) / W) * 100}%`, top: `${(Math.min(...keys.map(k => y(hp[k]))) / H) * 100}%`, marginTop: -10 }}
                >
                    <p className="text-zinc-500 mb-1.5">{fmtDate(hp.date, range)}</p>
                    {keys.map(k => (
                        <p key={k} className="flex items-center gap-2 text-[#1c1917] mt-0.5">
                            <span className="w-2 h-2 rounded-full" style={{ background: colorOf[k] }} />
                            {nf(hp[k])}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ── Donut ─────────────────────────────────────────────────── */
function Donut({ items }: { items: { label: string; value: number; color: string }[] }) {
    const total = items.reduce((a, b) => a + b.value, 0);
    const R = 52, CIRC = 2 * Math.PI * R;
    let offset = 0;
    return (
        <div className="flex items-center gap-6 flex-wrap">
            <svg width="150" height="150" viewBox="0 0 150 150" className="flex-shrink-0">
                <circle cx="75" cy="75" r={R} fill="none" stroke="#f3f0ea" strokeWidth="16" />
                {total > 0 &&
                    items.map(it => {
                        const len = (it.value / total) * CIRC;
                        const el = (
                            <circle
                                key={it.label}
                                cx="75" cy="75" r={R} fill="none"
                                stroke={it.color} strokeWidth="16"
                                strokeDasharray={`${Math.max(0, len - 3)} ${CIRC}`}
                                strokeDashoffset={-offset}
                                strokeLinecap="round"
                                transform="rotate(-90 75 75)"
                            />
                        );
                        offset += len;
                        return el;
                    })}
                <text x="75" y="80" textAnchor="middle" fontSize="20" fontWeight="600" fill={C.ink}>{nf(total)}</text>
            </svg>
            <div className="space-y-3 flex-1 min-w-[120px]">
                {items.map(it => (
                    <div key={it.label} className="flex items-center gap-3 text-sm">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: it.color }} />
                        <span className="flex-1 text-[#1c1917]">{it.label}</span>
                        <span className="text-zinc-500 tabular-nums">{total > 0 ? Math.round((it.value / total) * 100) : 0}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ── Traffic by location ───────────────────────────────────── */
type LocationData = {
    rows: { city: string; region: string; country: string; views: number; visitors: number; percentage: number }[];
    states: { state: string; country: string; views: number; percentage: number }[];
    totalViews: number;
    locatedViews: number;
    setup: boolean;
};

const CITY_PRIORITY_ORDER = ['mumbai', 'bangalore', 'delhi', 'kolkata'];

function sortCityRows(rows: LocationData['rows']): LocationData['rows'] {
    return [...rows].sort((a, b) => {
        const idxA = CITY_PRIORITY_ORDER.indexOf(a.city.trim().toLowerCase());
        const idxB = CITY_PRIORITY_ORDER.indexOf(b.city.trim().toLowerCase());
        if (idxA !== -1 || idxB !== -1) {
            if (idxA === -1) return 1;
            if (idxB === -1) return -1;
            return idxA - idxB;
        }
        return b.views - a.views || b.visitors - a.visitors;
    });
}

function LocationCard({ data, days, onDays, loading }: { data: LocationData | null; days: '7' | '30' | '90'; onDays: (d: '7' | '30' | '90') => void; loading: boolean }) {
    const rows = sortCityRows(data?.rows ?? []);
    const states = data?.states ?? [];
    const max = Math.max(1, ...rows.map(r => r.views));
    const sMax = Math.max(1, ...states.map(s => s.views));
    const colors = [C.violet, C.emerald, C.sky, C.rose, C.orange];
    const coverage = data && data.totalViews > 0 ? Math.round((data.locatedViews / data.totalViews) * 100) : 0;

    return (
        <Card
            title="Traffic by location"
            right={<Pills value={days} onChange={onDays} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />}
        >
            {rows.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    {/* Cities */}
                    <div className="lg:col-span-3">
                        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-zinc-400 font-semibold mb-4">
                            <span>City</span>
                            <span className="flex items-center gap-6">
                                <span className="w-14 text-right">Visitors</span>
                                <span className="w-12 text-right">Share</span>
                            </span>
                        </div>
                        <div className="space-y-4">
                            {rows.map((r, i) => (
                                <div key={`${r.city}-${r.region}-${i}`}>
                                    <div className="flex items-center justify-between gap-3 mb-1.5">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-5 text-[11px] text-zinc-400 tabular-nums">{i + 1}</span>
                                            <p className="text-sm text-[#1c1917] truncate">
                                                {r.city}
                                                {(r.region || r.country) && (
                                                    <span className="text-zinc-400 text-xs ml-2">{r.region || r.country}</span>
                                                )}
                                            </p>
                                        </div>
                                        <span className="flex items-center gap-6 flex-shrink-0 text-sm tabular-nums">
                                            <span className="w-14 text-right text-[#1c1917]">{nf(r.visitors)}</span>
                                            <span className="w-12 text-right text-zinc-500">{r.percentage}%</span>
                                        </span>
                                    </div>
                                    <div className="ml-8 h-1.5 rounded-full bg-[#f3f0ea] overflow-hidden">
                                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(3, (r.views / max) * 100)}%`, background: colors[i % colors.length] }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* States */}
                    <div className="lg:col-span-2 lg:border-l lg:border-black/[0.06] lg:pl-8">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-400 font-semibold mb-4">By state</p>
                        <div className="space-y-4">
                            {states.map((s, i) => (
                                <div key={s.state}>
                                    <div className="flex items-baseline justify-between mb-1.5 text-sm">
                                        <span className="text-[#1c1917] truncate pr-3">{s.state}</span>
                                        <span className="text-zinc-500 tabular-nums">{s.percentage}%</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-[#f3f0ea] overflow-hidden">
                                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(3, (s.views / sMax) * 100)}%`, background: colors[(i + 2) % colors.length] }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-6">
                            Location known for {coverage}% of page views in this period.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center py-10 px-4">
                    <p className="text-sm text-zinc-500">
                        {loading ? '' : data?.setup ? 'Location tracking is not switched on in the database yet.' : 'No location data yet'}
                    </p>
                    {!loading && (
                        <p className="text-xs text-zinc-400 mt-1.5 max-w-sm">
                            {data?.setup
                                ? 'Run the one-time SQL in scripts/add-analytics-location.sql, then cities will appear as new visitors arrive.'
                                : 'Cities appear here as new visitors browse the website.'}
                        </p>
                    )}
                </div>
            )}
        </Card>
    );
}

/* ── Page ──────────────────────────────────────────────────── */
export default function StaffAnalyticsPage() {
    const [range, setRange] = useState<Range>('7d');
    const [metric, setMetric] = useState<Metric>('both');
    const [traffic, setTraffic] = useState<Record<string, TrafficPoint[]>>({});
    const [hourType, setHourType] = useState<'pageview' | 'enquiry'>('pageview');
    const [hourly, setHourly] = useState<{ hour: number; count: number }[]>([]);
    const [devices, setDevices] = useState<{ device: string; count: number }[]>([]);
    const [sources, setSources] = useState<{ source: string; count: number; percentage: number }[]>([]);
    const [sort, setSort] = useState<'views' | 'enquiries' | 'conversion'>('views');
    const [products, setProducts] = useState<ProductStat[]>([]);
    const [logs, setLogs] = useState<LogRow[]>([]);
    const [locDays, setLocDays] = useState<'7' | '30' | '90'>('30');
    const [locData, setLocData] = useState<LocationData | null>(null);
    const [live, setLive] = useState<Realtime>({ online: 0, activePages: [] });
    const [auto, setAuto] = useState(false);
    const [loading, setLoading] = useState(true);
    const loaded = useRef<Set<string>>(new Set());

    const loadTraffic = useCallback(async (r: Range, force = false) => {
        if (!force && loaded.current.has(r)) return;
        const data = await getJson<TrafficPoint[]>(`/api/admin/analytics/traffic?range=${r}`, []);
        loaded.current.add(r);
        setTraffic(t => ({ ...t, [r]: Array.isArray(data) ? data : [] }));
    }, []);

    const loadLive = useCallback(async () => {
        setLive(await getJson<Realtime>('/api/admin/analytics/realtime', { online: 0, activePages: [] }));
    }, []);

    const loadAll = useCallback(async () => {
        setLoading(true);
        const [, , d, s, l] = await Promise.all([
            loadTraffic(range, true),
            loadTraffic('30d', true),
            getJson<any[]>('/api/admin/analytics/devices', []),
            getJson<any[]>('/api/admin/analytics/sources', []),
            getJson<{ rows: LogRow[] }>('/api/admin/analytics/logs?limit=8', { rows: [] }),
            loadLive(),
        ]);
        setDevices(Array.isArray(d) ? d : []);
        setSources(Array.isArray(s) ? s : []);
        setLogs(Array.isArray(l?.rows) ? l.rows : []);
        setLoading(false);
    }, [range, loadTraffic, loadLive]);

    useEffect(() => { loadAll(); /* eslint-disable-next-line */ }, []);
    useEffect(() => { loadTraffic(range); }, [range, loadTraffic]);
    useEffect(() => {
        getJson<{ hour: number; count: number }[]>(`/api/admin/analytics/hourly?type=${hourType}&days=7`, []).then(h => setHourly(Array.isArray(h) ? h : []));
    }, [hourType]);
    useEffect(() => {
        getJson<LocationData | null>(`/api/admin/analytics/locations?days=${locDays}`, null).then(d => setLocData(d && Array.isArray(d.rows) ? d : null));
    }, [locDays]);
    useEffect(() => {
        getJson<ProductStat[]>(`/api/admin/analytics/products?sort=${sort}&limit=6`, []).then(p => setProducts(Array.isArray(p) ? p : []));
    }, [sort]);
    useEffect(() => {
        const t = setInterval(loadLive, 15000);
        return () => clearInterval(t);
    }, [loadLive]);
    useEffect(() => {
        if (!auto) return;
        const t = setInterval(() => { loadAll(); }, 30000);
        return () => clearInterval(t);
    }, [auto, loadAll]);

    const series = traffic[range] ?? [];

    const stats = useMemo(() => {
        const v = sum(series, 'pageviews');
        const e = sum(series, 'enquiries');
        // Previous-period comparison
        let pv = 0, pe = 0, cv = v, ce = e;
        if (range === '7d') {
            const t30 = traffic['30d'] ?? [];
            if (t30.length >= 14) {
                const cur = t30.slice(-7), prev = t30.slice(-14, -7);
                cv = sum(cur, 'pageviews'); ce = sum(cur, 'enquiries');
                pv = sum(prev, 'pageviews'); pe = sum(prev, 'enquiries');
            }
        } else if (series.length >= 2) {
            const half = Math.floor(series.length / 2);
            const cur = series.slice(-half), prev = series.slice(-half * 2, -half);
            cv = sum(cur, 'pageviews'); ce = sum(cur, 'enquiries');
            pv = sum(prev, 'pageviews'); pe = sum(prev, 'enquiries');
        }
        const conv = v > 0 ? (e / v) * 100 : 0;
        const pconv = pv > 0 ? (pe / pv) * 100 : 0;
        const cconv = cv > 0 ? (ce / cv) * 100 : 0;
        const peak = hourly.reduce((b, h) => (h.count > b.count ? h : b), { hour: -1, count: 0 });
        return {
            v, e, conv,
            dv: delta(cv, pv), de: delta(ce, pe), dc: delta(cconv, pconv),
            peak: peak.count > 0 ? hourLabel(peak.hour) : '–',
        };
    }, [series, traffic, range, hourly]);

    const hMax = Math.max(1, ...hourly.map(h => h.count));
    const peakHour = hourly.reduce((b, h) => (h.count > b.count ? h : b), { hour: -1, count: 0 }).hour;
    const topMax = Math.max(1, ...products.map(p => (sort === 'enquiries' ? p.total_enquiries : sort === 'conversion' ? p.conversion_rate : p.total_views)));
    const devColors: Record<string, string> = { Mobile: C.violet, Desktop: C.sky, Tablet: C.rose };
    const srcColors = [C.violet, C.emerald, C.sky, C.rose];

    const cards = [
        { label: 'Visitors', value: nf(stats.v), icon: VisitorsIcon, tone: 'text-violet-700 bg-violet-50', d: stats.dv },
        { label: 'Enquiries', value: nf(stats.e), icon: EnquiryIcon, tone: 'text-emerald-700 bg-emerald-50', d: stats.de },
        { label: 'Conversion', value: `${stats.conv.toFixed(1)}%`, icon: ConversionIcon, tone: 'text-sky-700 bg-sky-50', d: stats.dc },
        { label: 'Peak hour', value: stats.peak, icon: PeakIcon, tone: 'text-rose-700 bg-rose-50', d: null as number | null },
    ];

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-semibold tracking-tight text-[#1c1917]">Analytics</h1>
                    <span className="inline-flex items-center gap-2 h-8 px-3.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                        <span className="relative flex w-2 h-2">
                            <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                            <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
                        </span>
                        {live.online}
                    </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <Pills
                        value={range}
                        onChange={setRange}
                        options={[{ value: '7d', label: '7D' }, { value: '30d', label: '30D' }, { value: '12m', label: '12M' }]}
                    />
                    <button
                        onClick={() => setAuto(a => !a)}
                        className={`h-10 px-4 rounded-full border text-[13px] inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            auto ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-black/[0.08] text-zinc-600 hover:border-zinc-400'
                        }`}
                    >
                        <span className={`w-2 h-2 rounded-full ${auto ? 'bg-emerald-500' : 'bg-zinc-300'}`} />
                        <span>Auto</span>
                    </button>
                    <button
                        onClick={() => window.open('/api/admin/analytics/logs?format=csv', '_blank')}
                        aria-label="Export CSV"
                        title="Export CSV"
                        className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-zinc-400 text-zinc-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <Download size={15} />
                    </button>
                    <button
                        onClick={loadAll}
                        disabled={loading}
                        aria-label="Refresh"
                        className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-zinc-400 text-zinc-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map(c => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="bg-white rounded-3xl border border-black/[0.06] p-6">
                            <div className="flex items-center justify-between">
                                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${c.tone}`}><Icon /></div>
                                {c.d !== null && <Delta value={c.d} />}
                            </div>
                            <p className="mt-5 text-xs text-zinc-500">{c.label}</p>
                            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-[#1c1917]">{c.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Traffic + Live */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card
                    className="lg:col-span-2"
                    title="Traffic"
                    right={
                        <Pills
                            value={metric}
                            onChange={setMetric}
                            options={[{ value: 'both', label: 'All' }, { value: 'pageviews', label: 'Visitors' }, { value: 'enquiries', label: 'Enquiries' }]}
                        />
                    }
                >
                    {series.length > 0 ? <TrafficChart data={series} range={range} metric={metric} /> : <Empty loading={loading} h={260} />}
                </Card>

                <Card title="Live now">
                    <p className="text-5xl font-semibold tracking-tight tabular-nums text-[#1c1917]">{live.online}</p>
                    <div className="mt-6 space-y-3">
                        {live.activePages.length > 0 ? (
                            live.activePages.slice(0, 6).map(p => (
                                <div key={p.page} className="flex items-center justify-between gap-3 text-sm">
                                    <span className="truncate text-[#1c1917]">{p.page === '/' ? 'Home' : p.page}</span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs tabular-nums">{p.count}</span>
                                </div>
                            ))
                        ) : (
                            <Empty loading={false} h={100} />
                        )}
                    </div>
                </Card>
            </div>

            {/* Peak hours + Devices + Sources */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card
                    className="lg:col-span-2"
                    title="Peak hours"
                    right={<Pills value={hourType} onChange={setHourType} options={[{ value: 'pageview', label: 'Visitors' }, { value: 'enquiry', label: 'Enquiries' }]} />}
                >
                    {hourly.some(h => h.count > 0) ? (
                        <div>
                            <div className="flex items-end gap-1.5 h-40">
                                {hourly.map(h => (
                                    <div key={h.hour} className="group relative flex-1 h-full flex items-end">
                                        <div
                                            className="w-full rounded-t-md transition-all"
                                            style={{
                                                height: `${Math.max(3, (h.count / hMax) * 100)}%`,
                                                background: h.hour === peakHour ? C.violet : '#ddd6fe',
                                            }}
                                        />
                                        <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-1 rounded-lg bg-white border border-black/[0.06] shadow-md text-[11px] text-[#1c1917] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                                            {hourLabel(h.hour)} · {h.count}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between mt-3 text-[11px] text-zinc-400">
                                {[0, 6, 12, 18, 23].map(h => <span key={h}>{hourLabel(h)}</span>)}
                            </div>
                        </div>
                    ) : (
                        <Empty loading={loading} h={180} />
                    )}
                </Card>

                <Card title="Devices">
                    {devices.some(d => d.count > 0) ? (
                        <Donut items={devices.map(d => ({ label: d.device, value: d.count, color: devColors[d.device] || C.orange }))} />
                    ) : (
                        <Empty loading={loading} />
                    )}
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sources */}
                <Card title="Sources">
                    {sources.some(s => s.count > 0) ? (
                        <div className="space-y-5">
                            {sources.map((s, i) => (
                                <div key={s.source}>
                                    <div className="flex items-baseline justify-between mb-2 text-sm">
                                        <span className="text-[#1c1917]">{s.source}</span>
                                        <span className="text-zinc-500 tabular-nums">{s.percentage}%</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-[#f3f0ea] overflow-hidden">
                                        <div className="h-full rounded-full" style={{ width: `${Math.max(3, s.percentage)}%`, background: srcColors[i % srcColors.length] }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Empty loading={loading} />
                    )}
                </Card>

                {/* Top products */}
                <Card
                    className="lg:col-span-2"
                    title="Products"
                    right={
                        <Pills
                            value={sort}
                            onChange={setSort}
                            options={[{ value: 'views', label: 'Views' }, { value: 'enquiries', label: 'Enquiries' }, { value: 'conversion', label: 'Conversion' }]}
                        />
                    }
                >
                    {products.length > 0 ? (
                        <div className="space-y-5">
                            {products.map((p, i) => {
                                const val = sort === 'enquiries' ? p.total_enquiries : sort === 'conversion' ? p.conversion_rate : p.total_views;
                                const colors = [C.violet, C.emerald, C.sky, C.rose, C.orange, C.violet];
                                return (
                                    <div key={p.product_id || i}>
                                        <div className="flex items-baseline justify-between gap-3 mb-2">
                                            <p className="text-sm text-[#1c1917] truncate">{p.product_name}</p>
                                            <p className="text-xs text-zinc-500 tabular-nums flex-shrink-0">
                                                {nf(p.total_views)} · {nf(p.total_enquiries)} · {p.conversion_rate}%
                                            </p>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-[#f3f0ea] overflow-hidden">
                                            <div className="h-full rounded-full" style={{ width: `${Math.max(3, (val / topMax) * 100)}%`, background: colors[i % colors.length] }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <Empty loading={loading} />
                    )}
                </Card>
            </div>

            {/* Traffic by location */}
            <LocationCard data={locData} days={locDays} onDays={setLocDays} loading={loading} />

            {/* Recent enquiries */}
            <Card
                title="Recent enquiries"
                right={
                    <button
                        onClick={() => window.open('/api/admin/analytics/logs?format=csv', '_blank')}
                        className="h-9 px-4 rounded-full bg-white border border-black/[0.08] hover:border-zinc-400 text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                        <Download size={13} />
                        <span>CSV</span>
                    </button>
                }
            >
                {logs.length > 0 ? (
                    <div className="divide-y divide-zinc-100 -my-2">
                        {logs.map(l => {
                            const dev = (l.device_type || 'desktop').toLowerCase();
                            const tone = dev === 'mobile' ? 'bg-violet-50 text-violet-700' : dev === 'tablet' ? 'bg-rose-50 text-rose-700' : 'bg-sky-50 text-sky-700';
                            return (
                                <div key={l.id} className="flex items-center gap-4 py-3.5">
                                    <p className="flex-1 min-w-0 text-sm text-[#1c1917] truncate">{l.product_name || '—'}</p>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs capitalize ${tone}`}>{dev}</span>
                                    <span className="w-10 text-right text-xs text-zinc-400 tabular-nums">{ago(l.created_at)}</span>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <Empty loading={loading} h={120} />
                )}
            </Card>
        </div>
    );
}
