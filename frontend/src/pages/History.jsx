import { useEffect, useState } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function History() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all | active | cancelled

    useEffect(() => {
        API.get('/bookings/history')
            .then(({ data }) => setBookings(data))
            .catch(() => setBookings([]))
            .finally(() => setLoading(false));
    }, []);

    const filtered = bookings.filter(b => filter === 'all' || b.status === filter);

    return (
        <div className="min-h-screen bg-surface-50">
            <Navbar />
            <main className="page-container">
                <div className="page-header flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="page-title">Booking History</h1>
                        <p className="page-subtitle">Your past and upcoming seat bookings</p>
                    </div>
                    {/* Filter tabs */}
                    <div className="flex items-center gap-1 bg-surface-100 p-1 rounded-lg">
                        {['all', 'active', 'cancelled'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all duration-150 ${filter === f ? 'bg-white text-surface-900 shadow-card' : 'text-surface-500 hover:text-surface-700'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <LoadingSpinner />
                ) : filtered.length === 0 ? (
                    <div className="card p-12 text-center animate-fade-in">
                        <div className="h-14 w-14 rounded-xl bg-surface-100 flex items-center justify-center mx-auto mb-4">
                            <svg className="h-7 w-7 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-surface-600">No bookings found</p>
                        <p className="text-xs text-surface-400 mt-1">
                            {filter === 'all' ? "You haven't made any bookings yet." : `No ${filter} bookings.`}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3 animate-slide-up">
                        {filtered.map((booking) => {
                            const dateObj = new Date(booking.date);
                            const dateLabel = dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
                            const createdLabel = new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

                            return (
                                <div key={booking._id} className="card p-5 flex items-center justify-between gap-4 hover:shadow-card-hover transition-shadow duration-200">
                                    <div className="flex items-center gap-4">
                                        {/* Date block */}
                                        <div className="h-12 w-12 rounded-xl bg-surface-50 border border-surface-200 flex flex-col items-center justify-center shrink-0">
                                            <span className="text-xs font-bold text-surface-900 leading-none">
                                                {dateObj.toLocaleDateString('en-IN', { day: 'numeric' })}
                                            </span>
                                            <span className="text-xs text-surface-400 leading-none mt-0.5">
                                                {dateObj.toLocaleDateString('en-IN', { month: 'short' })}
                                            </span>
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-surface-900">{dateLabel}</p>
                                            <p className="text-xs text-surface-400 mt-0.5">Booked on {createdLabel}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-wrap justify-end">
                                        <StatusBadge status={booking.type} />
                                        <StatusBadge status={booking.status} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {filtered.length > 0 && !loading && (
                    <p className="text-xs text-surface-400 text-center mt-6">
                        Showing {filtered.length} booking{filtered.length !== 1 ? 's' : ''}
                    </p>
                )}
            </main>
        </div>
    );
}
