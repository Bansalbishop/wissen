import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/api';

const SQUADS = [1, 2, 3, 4, 5];
const BATCHES = [1, 2];

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ fullName: '', email: '', password: '', squad: '', batch: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        setLoading(true);
        try {
            await register({ ...form, squad: Number(form.squad), batch: Number(form.batch) });
            setSuccess('Account created! Redirecting to login…');
            setTimeout(() => navigate('/login'), 1800);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-surface-50 flex flex-col items-center justify-center p-4">
            {/* Brand */}
            <div className="flex items-center gap-2.5 mb-10 animate-fade-in">
                <div className="h-9 w-9 rounded-xl bg-surface-900 flex items-center justify-center shadow-card">
                    <span className="text-white text-sm font-bold">W</span>
                </div>
                <div>
                    <p className="text-sm font-bold text-surface-900 leading-none">Wissen Technologies</p>
                    <p className="text-xs text-surface-400 mt-0.5">Seat Booking Portal</p>
                </div>
            </div>

            {/* Card */}
            <div className="w-full max-w-sm card p-8 animate-slide-up">
                <div className="mb-6">
                    <h1 className="text-xl font-bold text-surface-900 tracking-tight">Create account</h1>
                    <p className="mt-1 text-sm text-surface-400">Register as a Wissen employee</p>
                </div>

                {error && (
                    <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-lg bg-errorBg border border-red-200 animate-fade-in">
                        <svg className="h-4 w-4 text-error mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <p className="text-xs text-error leading-relaxed">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="mb-4 flex items-center gap-2 p-3.5 rounded-lg bg-successBg border border-green-200 animate-fade-in">
                        <svg className="h-4 w-4 text-success shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <p className="text-xs text-success">{success}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="input-label">Full name</label>
                        <input name="fullName" type="text" value={form.fullName} onChange={handleChange}
                            className="input-field" placeholder="Jane Smith" required />
                    </div>
                    <div>
                        <label className="input-label">Work email</label>
                        <input name="email" type="email" value={form.email} onChange={handleChange}
                            className="input-field" placeholder="you@wissen.com" required />
                    </div>
                    <div>
                        <label className="input-label">Password</label>
                        <input name="password" type="password" value={form.password} onChange={handleChange}
                            className="input-field" placeholder="Min. 6 characters" required minLength={6} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="input-label">Squad</label>
                            <select name="squad" value={form.squad} onChange={handleChange} className="input-field" required>
                                <option value="">Select</option>
                                {SQUADS.map(s => <option key={s} value={s}>Squad {s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Batch</label>
                            <select name="batch" value={form.batch} onChange={handleChange} className="input-field" required>
                                <option value="">Select</option>
                                {BATCHES.map(b => <option key={b} value={b}>Batch {b}</option>)}
                            </select>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                        {loading ? (
                            <>
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                                </svg>
                                Creating account…
                            </>
                        ) : 'Create account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-surface-400">
                    Already have an account?{' '}
                    <Link to="/login" className="text-surface-900 font-medium hover:underline underline-offset-2">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
