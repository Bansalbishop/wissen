export default function LoadingSpinner({ fullScreen = false, size = 'md' }) {
    const sizeMap = { sm: 'h-4 w-4', md: 'h-7 w-7', lg: 'h-10 w-10' };

    const spinner = (
        <svg
            className={`animate-spin text-surface-900 ${sizeMap[size]}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
        >
            <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
                <div className="flex flex-col items-center gap-4 animate-fade-in">
                    {spinner}
                    <p className="text-sm text-surface-400 font-medium tracking-wide">Loading…</p>
                </div>
            </div>
        );
    }

    return <div className="flex justify-center py-4">{spinner}</div>;
}
