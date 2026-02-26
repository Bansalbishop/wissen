import { useState, useEffect } from 'react';
import API, { getAvailability } from '../services/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const COLORS = ['#18181b', '#a3a3a3', '#d4d4d4'];

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState('');
    const [availability, setAvailability] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (!filterDate) { setAvailability(null); return; }
        getAvailability(filterDate).then(({ data }) => setAvailability(data)).catch(() => setAvailability(null));
    }, [filterDate]);

    async function fetchData() {
        setLoading(true);
        try {
            const [histRes] = await Promise.all([
                API.get('/bookings/admin/all').catch(() => ({ data: [] })),
            ]);
            const bookings = histRes.data || [];
            setHistory(bookings);

            // Aggregate stats for last 7 days
            const dateMap = {};
            bookings.forEach((b) => {
                const d = new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                if (!dateMap[d]) dateMap[d] = { date: d, confirmed: 0, buffer: 0, cancelled: 0 };
                if (b.status === 'active' && b.type === 'confirmed') dateMap[d].confirmed++;
                else if (b.status === 'active' && b.type === 'buffer') dateMap[d].buffer++;
                else if (b.status === 'cancelled') dateMap[d].cancelled++;
            });
            const chartData = Object.values(dateMap).slice(-10);

            const totalActive = bookings.filter(b => b.status === 'active').length;
            const totalConfirmed = bookings.filter(b => b.status === 'active' && b.type === 'confirmed').length;
            const totalBuffer = bookings.filter(b => b.status === 'active' && b.type === 'buffer').length;
            const totalCancelled = bookings.filter(b => b.status === 'cancelled').length;

            setStats({ chartData, totalActive, totalConfirmed, totalBuffer, totalCancelled, total: bookings.length });
        } catch {
            setStats(null);
        } finally {
            setLoading(false);
        }
    }

    const pieData = stats ? [
        { name: 'Confirmed', value: stats.totalConfirmed },
        { name: 'Buffer', value: stats.totalBuffer },
        { name: 'Cancelled', value: stats.totalCancelled },
    ] : [];

    return (
        <div className="min-h-screen bg-surface-50">
            <Navbar />
            <main className="page-container">
                <div className="page-header flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-900 text-white text-xs font-semibold mb-2">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                            </svg>
                            Admin only
                        </div>
                        <h1 className="page-title">Analytics Dashboard</h1>
                        <p className="page-subtitle">Seat utilization overview for Wissen Technologies</p>
                    </div>
                    <button
                        onClick={() => {
                            const csv = history.map(b =>
                                `${b._id},${new Date(b.date).toLocaleDateString()},${b.type},${b.status}`
                            ).join('\n');
                            const blob = new Blob([`ID,Date,Type,Status\n${csv}`], { type: 'text/csv' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a'); a.href = url; a.download = 'bookings_export.csv'; a.click();
                        }}
                        className="btn-secondary text-xs py-2 px-4"
                    >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export CSV
                    </button>
                </div>

                {loading ? <LoadingSpinner /> : !stats ? (
                    <div className="card p-8 text-center text-sm text-surface-400">Unable to load analytics data.</div>
                ) : (
                    <>
                        {/* KPI row */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 animate-slide-up">
                            {[
                                { label: 'Total Bookings', value: stats.total, sub: 'All time' },
                                { label: 'Active Bookings', value: stats.totalActive, sub: 'Currently active' },
                                { label: 'Confirmed Seats', value: stats.totalConfirmed, accent: false },
                                { label: 'Buffer Seats', value: stats.totalBuffer, accent: false },
                            ].map(({ label, value, sub, accent }) => (
                                <div key={label} className={`card p-5 ${accent ? 'bg-surface-900' : ''}`}>
                                    <p className={`text-xs font-semibold uppercase tracking-widest mb-2 ${accent ? 'text-surface-400' : 'text-surface-500'}`}>{label}</p>
                                    <p className={`text-2xl font-bold ${accent ? 'text-white' : 'text-surface-900'}`}>{value}</p>
                                    {sub && <p className="text-xs text-surface-400 mt-0.5">{sub}</p>}
                                </div>
                            ))}
                        </div>

                        {/* Date filter for availability */}
                        <div className="card p-5 mb-6 animate-slide-up">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex-1 min-w-[200px]">
                                    <label className="input-label">Check availability by date</label>
                                    <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="input-field" />
                                </div>
                                {availability && filterDate && (
                                    <div className="flex gap-6 pt-4">
                                        {[
                                            { label: 'Confirmed booked', value: availability.confirmedBooked },
                                            { label: 'Buffer booked', value: availability.bufferBooked },
                                            { label: 'Total remaining', value: availability.totalRemaining },
                                        ].map(({ label, value }) => (
                                            <div key={label}>
                                                <p className="text-xs text-surface-400">{label}</p>
                                                <p className="text-lg font-bold text-surface-900">{value}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Charts */}
                        {stats.chartData.length > 0 && (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 animate-slide-up">
                                {/* Bar chart */}
                                <div className="lg:col-span-2 card p-6">
                                    <h3 className="text-sm font-semibold text-surface-900 mb-1">Daily Booking Breakdown</h3>
                                    <p className="text-xs text-surface-400 mb-5">Confirmed vs Buffer vs Cancelled</p>
                                    <ResponsiveContainer width="100%" height={230}>
                                        <BarChart data={stats.chartData} barSize={14} barGap={4}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a3a3a3' }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: '#a3a3a3' }} axisLine={false} tickLine={false} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5', fontSize: 12, boxShadow: 'none' }}
                                                cursor={{ fill: '#f5f5f5' }}
                                            />
                                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                                            <Bar dataKey="confirmed" name="Confirmed" fill="#18181b" radius={[3, 3, 0, 0]} />
                                            <Bar dataKey="buffer" name="Buffer" fill="#a3a3a3" radius={[3, 3, 0, 0]} />
                                            <Bar dataKey="cancelled" name="Cancelled" fill="#e5e5e5" radius={[3, 3, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Pie chart */}
                                <div className="card p-6">
                                    <h3 className="text-sm font-semibold text-surface-900 mb-1">Booking Type Ratio</h3>
                                    <p className="text-xs text-surface-400 mb-5">Confirmed vs Buffer vs Cancelled</p>
                                    <ResponsiveContainer width="100%" height={160}>
                                        <PieChart>
                                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                                                dataKey="value" paddingAngle={3}>
                                                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5', fontSize: 12 }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="space-y-2 mt-3">
                                        {pieData.map((entry, i) => (
                                            <div key={entry.name} className="flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-2">
                                                    <span className="h-2 w-2 rounded-full inline-block" style={{ background: COLORS[i] }} />
                                                    <span className="text-surface-600">{entry.name}</span>
                                                </div>
                                                <span className="font-semibold text-surface-900">{entry.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent bookings table */}
                        <div className="card overflow-hidden animate-slide-up">
                            <div className="px-6 py-4 border-b border-surface-100">
                                <h3 className="text-sm font-semibold text-surface-900">Recent Bookings</h3>
                                <p className="text-xs text-surface-400 mt-0.5">All bookings across the organization</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-surface-100">
                                            {['Date', 'Type', 'Status', 'Created'].map(h => (
                                                <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest text-surface-500">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-surface-50">
                                        {history.slice(0, 20).map((b) => (
                                            <tr key={b._id} className="hover:bg-surface-50 transition-colors">
                                                <td className="px-6 py-3.5 text-surface-900 font-medium">
                                                    {new Date(b.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span className={b.type === 'confirmed' ? 'badge-confirmed' : 'badge-buffer'}>{b.type}</span>
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span className={b.status === 'active' ? 'badge-active' : 'badge-cancelled'}>{b.status}</span>
                                                </td>
                                                <td className="px-6 py-3.5 text-surface-400 text-xs">
                                                    {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {history.length === 0 && (
                                    <div className="p-10 text-center text-sm text-surface-400">No booking records found.</div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
