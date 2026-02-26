export default function InfoCard({ label, value, sub, icon, accent = false, className = '' }) {
    return (
        <div className={`card p-5 flex flex-col gap-3 animate-slide-up ${accent ? 'bg-surface-900' : ''} ${className}`}>
            <div className="flex items-start justify-between">
                <p className={`text-xs font-semibold uppercase tracking-widest ${accent ? 'text-surface-400' : 'text-surface-500'}`}>
                    {label}
                </p>
                {icon && (
                    <div className={`p-2 rounded-lg ${accent ? 'bg-white/10' : 'bg-surface-50'}`}>
                        <span className={`block h-4 w-4 ${accent ? 'text-white' : 'text-surface-400'}`}>{icon}</span>
                    </div>
                )}
            </div>
            <div>
                <p className={`text-2xl font-bold tracking-tight ${accent ? 'text-white' : 'text-surface-900'}`}>
                    {value}
                </p>
                {sub && (
                    <p className={`mt-0.5 text-xs ${accent ? 'text-surface-400' : 'text-surface-400'}`}>{sub}</p>
                )}
            </div>
        </div>
    );
}
