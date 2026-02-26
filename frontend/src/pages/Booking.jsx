import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAvailability, bookSeat } from '../services/api';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}
function getAssignedBatch(date) {
    const weekNumber = getWeekNumber(date);
    const day = date.getDay();
    const isOddWeek = weekNumber % 2 === 1;
    if (day >= 1 && day <= 3) return isOddWeek ? 1 : 2;
    if (day === 4 || day === 5) return isOddWeek ? 2 : 1;
    return null;
}

export default function Booking() {
    const { user } = useAuth();
    const [selectedDate, setSelectedDate] = useState('');
    const [availability, setAvailability] = useState(null);
    const [loadingAvail, setLoadingAvail] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [message, setMessage] = useState(null);

    // Min date = today
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        if (!selectedDate) return;
        let cancelled = false;
        setAvailability(null);
        setMessage(null);
        setLoadingAvail(true);
        getAvailability(selectedDate)
            .then(({ data }) => { if (!cancelled) setAvailability(data); })
            .catch(() => { if (!cancelled) setAvailability(null); })
            .finally(() => { if (!cancelled) setLoadingAvail(false); });
        return () => { cancelled = true; };
    }, [selectedDate]);

    // Determine availability message
    const getStatusInfo = () => {
        if (!availability || !selectedDate) return null;
        const d = new Date(selectedDate);
        const day = d.getDay();

        if (day === 0 || day === 6) return { type: 'error', text: 'Weekends are not available for booking.' };

        const assignedBatch = getAssignedBatch(d);
        const isUserBatch = user?.batch === assignedBatch;

        // Check 3PM restriction for tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (d.toDateString() === tomorrow.toDateString() && new Date().getHours() < 15) {
            return { type: 'warning', text: 'Tomorrow\'s booking opens after 3:00 PM today.' };
        }

        if (isUserBatch) {
            if (availability.confirmedBooked >= 40) return { type: 'error', text: 'All confirmed seats are taken for this date.' };
            return { type: 'success', text: `${availability.confirmedRemaining} confirmed seat(s) available. You're eligible for a confirmed booking!` };
        } else {
            const totalBooked = availability.totalBooked;
            if (totalBooked >= 50) return { type: 'error', text: 'Fully booked — no seats available for this date.' };
            if (availability.bufferRemaining <= 0) return { type: 'error', text: 'Buffer seats are fully taken for this date.' };
            return { type: 'warning', text: `${availability.bufferRemaining} buffer seat(s) available. Your batch is not assigned today — buffer booking applies.` };
        }
    };

    const statusInfo = getStatusInfo();
    const canBook = statusInfo?.type !== 'error';

    const handleBook = async () => {
        setBookingLoading(true);
        try {
            const { data } = await bookSeat(selectedDate);
            setMessage({ type: 'success', text: data.message || 'Seat booked successfully!' });
            setConfirmModal(false);
            // Refresh availability
            const { data: avail } = await getAvailability(selectedDate);
            setAvailability(avail);
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed. Please try again.' });
            setConfirmModal(false);
        } finally {
            setBookingLoading(false);
        }
    };

    const selectedDateLabel = selectedDate
        ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        : null;

    return (
        <div className="min-h-screen bg-surface-50">
            <Navbar />
            <main className="page-container">
                <div className="page-header">
                    <h1 className="page-title">Book a Seat</h1>
                    <p className="page-subtitle">Select a date and reserve your office seat</p>
                </div>

                <div className="max-w-lg">
                    {/* Date picker card */}
                    <div className="card p-6 mb-5 animate-slide-up">
                        <label className="input-label">Select date</label>
                        <input
                            type="date"
                            value={selectedDate}
                            min={today}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="input-field"
                            id="booking-date"
                        />
                        {selectedDate && (
                            <p className="mt-2 text-xs text-surface-400">{selectedDateLabel}</p>
                        )}
                    </div>

                    {/* Availability info */}
                    {selectedDate && (
                        <div className="space-y-4 animate-slide-up">
                            {loadingAvail ? (
                                <div className="card p-6"><LoadingSpinner /></div>
                            ) : availability ? (
                                <>
                                    {/* Status message */}
                                    {statusInfo && (
                                        <div className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${statusInfo.type === 'success' ? 'bg-successBg border-green-200 text-success' :
                                                statusInfo.type === 'warning' ? 'bg-warningBg border-amber-200 text-warning' :
                                                    'bg-errorBg border-red-200 text-error'
                                            }`}>
                                            <svg className="h-4.5 w-4.5 shrink-0 mt-0.5 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                                {statusInfo.type === 'success'
                                                    ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    : <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                }
                                            </svg>
                                            {statusInfo.text}
                                        </div>
                                    )}

                                    {/* Seat stats grid */}
                                    <div className="card p-5">
                                        <h3 className="text-xs font-semibold uppercase tracking-widest text-surface-500 mb-4">Seat Availability</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            {[
                                                { label: 'Confirmed booked', value: availability.confirmedBooked, max: 40 },
                                                { label: 'Confirmed remaining', value: availability.confirmedRemaining, max: 40 },
                                                { label: 'Buffer booked', value: availability.bufferBooked, max: null },
                                                { label: 'Buffer remaining', value: availability.bufferRemaining, max: null },
                                            ].map(({ label, value }) => (
                                                <div key={label}>
                                                    <p className="text-xs text-surface-400 mb-0.5">{label}</p>
                                                    <p className="text-xl font-bold text-surface-900">{value}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-surface-100">
                                            <div className="flex justify-between text-xs text-surface-500 mb-2">
                                                <span>Overall occupancy</span>
                                                <span>{availability.totalBooked} / 50</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `${Math.round((availability.totalBooked / 50) * 100)}%` }} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Book button */}
                                    {message && (
                                        <div className={`flex items-center gap-2.5 p-4 rounded-lg border text-sm animate-fade-in ${message.type === 'success' ? 'bg-successBg border-green-200 text-success' : 'bg-errorBg border-red-200 text-error'
                                            }`}>
                                            {message.text}
                                            <button onClick={() => setMessage(null)} className="ml-auto opacity-50 hover:opacity-80 text-current">✕</button>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setConfirmModal(true)}
                                        disabled={!canBook || statusInfo?.type === 'warning' && statusInfo?.text?.includes('3:00 PM')}
                                        className="btn-primary w-full"
                                    >
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Confirm Booking
                                    </button>
                                </>
                            ) : (
                                <div className="card p-6 text-center text-surface-400 text-sm">Could not load availability. Please try again.</div>
                            )}
                        </div>
                    )}

                    {!selectedDate && (
                        <div className="card p-8 text-center animate-fade-in">
                            <div className="h-12 w-12 rounded-xl bg-surface-100 flex items-center justify-center mx-auto mb-3">
                                <svg className="h-6 w-6 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <p className="text-sm text-surface-500 font-medium">Pick a date to see availability</p>
                            <p className="text-xs text-surface-400 mt-1">Weekdays only · Batch-based assignment applies</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Confirm modal */}
            <Modal
                open={confirmModal}
                onClose={() => setConfirmModal(false)}
                title="Confirm booking"
                footer={
                    <>
                        <button onClick={() => setConfirmModal(false)} className="btn-secondary">Cancel</button>
                        <button onClick={handleBook} disabled={bookingLoading} className="btn-primary">
                            {bookingLoading ? 'Booking…' : 'Confirm'}
                        </button>
                    </>
                }
            >
                <p>
                    You are booking a seat for <strong>{selectedDateLabel}</strong>.
                    {statusInfo?.type === 'warning' && ' This will be a <strong>buffer seat</strong> since your batch is not assigned today.'}
                </p>
                <p className="mt-3 text-surface-400 text-xs">Booking can be cancelled later from the Dashboard.</p>
            </Modal>
        </div>
    );
}
