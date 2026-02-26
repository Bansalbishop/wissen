import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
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
                    <h1 className="text-xl font-bold text-surface-900 tracking-tight">Sign in</h1>
                    <p className="mt-1 text-sm text-surface-400">Use your Wissen account credentials</p>
                </div>

                {error && (
                    <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-errorBg border border-red-200 animate-fade-in">
                        <svg className="h-4 w-4 text-error mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <p className="text-xs text-error leading-relaxed">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="input-label">Email address</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="you@wissen.com"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="input-label">Password</label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="••••••••"
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full mt-2"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                                </svg>
                                Signing in…
                            </>
                        ) : 'Sign in'}
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-surface-400">
                    New employee?{' '}
                    <Link to="/register" className="text-surface-900 font-medium hover:underline underline-offset-2">
                        Create account
                    </Link>
                </p>
            </div>

            <p className="mt-8 text-xs text-surface-300 animate-fade-in">
                © {new Date().getFullYear()} Wissen Technologies. Internal use only.
            </p>
        </div>
    );
}
