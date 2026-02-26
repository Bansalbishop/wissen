import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/booking', label: 'Book Seat' },
    { to: '/history', label: 'History' },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="flex items-center justify-between h-16">

                    {/* Logo */}
                    <Link to="/dashboard" className="flex items-center gap-2.5 group">
                        <div className="h-7 w-7 rounded-md bg-surface-900 flex items-center justify-center">
                            <span className="text-white text-xs font-bold tracking-tight">W</span>
                        </div>
                        <span className="font-semibold text-surface-900 tracking-tight text-sm hidden sm:block">
                            Wissen <span className="text-surface-400 font-normal">/ Seat Portal</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ to, label }) => (
                            <Link
                                key={to}
                                to={to}
                                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${isActive(to)
                                        ? 'bg-surface-900 text-white'
                                        : 'text-surface-500 hover:text-surface-900 hover:bg-surface-50'
                                    }`}
                            >
                                {label}
                            </Link>
                        ))}
                        {user?.role === 'admin' && (
                            <Link
                                to="/admin"
                                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${isActive('/admin')
                                        ? 'bg-surface-900 text-white'
                                        : 'text-surface-500 hover:text-surface-900 hover:bg-surface-50'
                                    }`}
                            >
                                Admin
                            </Link>
                        )}
                    </nav>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        {/* User badge */}
                        <div className="hidden sm:flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full bg-surface-900 flex items-center justify-center">
                                <span className="text-white text-xs font-semibold">
                                    {user?.fullName?.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div className="leading-tight hidden lg:block">
                                <p className="text-xs font-semibold text-surface-900">{user?.fullName}</p>
                                <p className="text-xs text-surface-400">Batch {user?.batch} · Squad {user?.squad}</p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                         text-surface-500 border border-surface-200 hover:border-surface-300
                         hover:text-surface-800 transition-all duration-150"
                        >
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
                            </svg>
                            Sign out
                        </button>

                        {/* Mobile hamburger */}
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="md:hidden p-2 rounded-lg hover:bg-surface-50 text-surface-600"
                        >
                            {menuOpen ? (
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {menuOpen && (
                    <div className="md:hidden border-t border-surface-100 py-3 space-y-1 animate-fade-in">
                        {navLinks.map(({ to, label }) => (
                            <Link
                                key={to}
                                to={to}
                                onClick={() => setMenuOpen(false)}
                                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${isActive(to) ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-50'
                                    }`}
                            >
                                {label}
                            </Link>
                        ))}
                        {user?.role === 'admin' && (
                            <Link to="/admin" onClick={() => setMenuOpen(false)}
                                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${isActive('/admin') ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-50'
                                    }`}
                            >
                                Admin
                            </Link>
                        )}
                        <div className="pt-3 border-t border-surface-100 flex items-center justify-between px-1">
                            <div>
                                <p className="text-xs font-semibold text-surface-900">{user?.fullName}</p>
                                <p className="text-xs text-surface-400 mt-0.5">Batch {user?.batch} · Squad {user?.squad}</p>
                            </div>
                            <button onClick={handleLogout} className="btn-secondary py-1.5 px-3 text-xs">Sign out</button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
