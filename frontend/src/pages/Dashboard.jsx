import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvailability, cancelBooking } from '../services/api';
import Navbar from '../components/Navbar';
import InfoCard from '../components/InfoCard';
import StatusBadge from '../components/StatusBadge';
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

const TODAY = new Date().toISOString().split('T')[0];

export default function Dashboard() {
    const { user } = useAuth();
    const [availability, setAvailability] = useState(null);
    const [loadingData, setLoadingData] = useState(true);
    const [cancelModal, setCancelModal] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const today = new Date();
    const assignedBatch = getAssignedBatch(today);
    const isUserBatch = user?.batch === assignedBatch;
    const isWeekend = today.getDay() === 0 || today.getDay() === 6;

    const todayStr = today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    useEffect(() => {
        fetchAvailability();
    }, []);

    async function fetchAvailability() {
        setLoadingData(true);
        try {
            const { data } = await getAvailability(TODAY);
            setAvailability(data);
        } catch {
            setAvailability(null);
        } finally {
            setLoadingData(false);
        }
    }

    const handleCancel = async () => {
        setCancelLoading(true);
        try {
            await cancelBooking(TODAY);
            setMessage({ type: 'success', text: 'Booking cancelled successfully.' });
            setCancelModal(false);
            fetchAvailability();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Could not cancel booking.' });
            setCancelModal(false);
        } finally {
            setCancelLoading(false);
        }
    };

    const totalBooked = availability?.totalBooked ?? 0;
    const utilizationPct = Math.round((totalBooked / 50) * 100);
    const confirmedPct = Math.round(((availability?.confirmedBooked ?? 0) / 40) * 100);

    return (
        <div className="min-h-screen bg-surface-50">
            <Navbar />
            <main className="page-container">
                {/* Header */}
                <div className="page-header">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="page-title">Good {greeting()}, {user?.fullName?.split(' ')[0]} 👋</h1>
                            <p className="page-subtitle">{todayStr}</p>
                        </div>
                        <Link to="/booking" className="btn-primary">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Book a Seat
                        </Link>
                    </div>
                </div>

                {/* Inline messages */}
                {message && (
                    <div className={`mb-6 flex items-center gap-2.5 p-4 rounded-lg border text-sm animate-fade-in ${message.type === 'success' ? 'bg-successBg border-green-200 text-success' : 'bg-errorBg border-red-200 text-error'
                        }`}>
                        {message.type === 'success'
                            ? <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                            : <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                        }
                        {message.text}
                        <button onClick={() => setMessage(null)} className="ml-auto text-current opacity-50 hover:opacity-80">✕</button>
                    </div>
                )}

                {/* Batch status banner */}
                {!isWeekend && (
                    <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 animate-slide-up ${isUserBatch ? 'bg-surface-900 text-white border-surface-800' : 'bg-warningBg border-amber-200'
                        }`}>
                        <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${isUserBatch ? 'bg-white/10' : 'bg-amber-100'}`}>
                            <svg className={`h-5 w-5 ${isUserBatch ? 'text-white' : 'text-warning'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <p className={`text-sm font-semibold ${isUserBatch ? 'text-white' : 'text-warning'}`}>
                                {isUserBatch ? `Your batch (Batch ${user?.batch}) is assigned today` : `Today's assigned batch: Batch ${assignedBatch}`}
                            </p>
                            <p className={`text-xs mt-0.5 ${isUserBatch ? 'text-surface-400' : 'text-amber-600'}`}>
                                {isUserBatch ? 'You can book a confirmed seat.' : 'You are in a different batch — buffer seat may apply.'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Stat cards */}
                {loadingData ? <LoadingSpinner /> : availability ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <InfoCard
                            label="Confirmed Booked"
                            value={availability.confirmedBooked}
                            sub={`${availability.confirmedRemaining} seats remaining`}
                        />
                        <InfoCard
                            label="Buffer Booked"
                            value={availability.bufferBooked}
                            sub={`${availability.bufferRemaining} buffer left`}
                        />
                        <InfoCard
                            label="Total Occupied"
                            value={`${totalBooked} / 50`}
                            sub="Office capacity today"
                        />
                        <InfoCard
                            accent
                            label="Utilization"
                            value={`${utilizationPct}%`}
                            sub="Of total office capacity"
                        />
                    </div>
                ) : (
                    <div className="card p-6 text-center text-surface-400 text-sm mb-6">Unable to load availability data.</div>
                )}

                {/* Progress section */}
                {availability && !loadingData && (
                    <div className="card p-6 mb-6 animate-slide-up">
                        <h2 className="text-sm font-semibold text-surface-900 mb-5">Today's Seat Utilization</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-medium text-surface-600">Confirmed seats</span>
                                    <span className="text-xs text-surface-500">{availability.confirmedBooked} / 40</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${confirmedPct}%` }} />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-medium text-surface-600">Overall occupancy</span>
                                    <span className="text-xs text-surface-500">{totalBooked} / 50</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill bg-surface-600" style={{ width: `${utilizationPct}%` }} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Quick actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="card p-6 animate-slide-up">
                        <h3 className="text-sm font-semibold text-surface-900 mb-1">Book a seat</h3>
                        <p className="text-xs text-surface-400 mb-4">Reserve your spot for any upcoming work day.</p>
                        <Link to="/booking" className="btn-primary text-xs py-2 px-4">Go to Booking →</Link>
                    </div>
                    <div className="card p-6 animate-slide-up">
                        <h3 className="text-sm font-semibold text-surface-900 mb-1">Cancel today's booking</h3>
                        <p className="text-xs text-surface-400 mb-4">Free up your seat if you're not coming in today.</p>
                        <button onClick={() => setCancelModal(true)} className="btn-danger text-xs py-2 px-4">Cancel Booking</button>
                    </div>
                </div>
            </main>

            {/* Cancel confirm modal */}
            <Modal
                open={cancelModal}
                onClose={() => setCancelModal(false)}
                title="Cancel today's booking"
                footer={
                    <>
                        <button onClick={() => setCancelModal(false)} className="btn-secondary">Keep booking</button>
                        <button onClick={handleCancel} disabled={cancelLoading} className="btn-danger">
                            {cancelLoading ? 'Cancelling…' : 'Yes, cancel'}
                        </button>
                    </>
                }
            >
                <p>Are you sure you want to cancel your seat booking for <strong>today</strong>? This action cannot be undone.</p>
            </Modal>
        </div>
    );
}

function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}
