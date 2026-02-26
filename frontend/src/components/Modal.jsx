import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, title, children, footer }) {
    const ref = useRef();

    // Close on Escape key
    useEffect(() => {
        if (!open) return;
        const handler = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open, onClose]);

    // Prevent body scroll when open
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
            onClick={(e) => e.target === ref.current && onClose()}
            ref={ref}
        >
            <div className="w-full max-w-md bg-white rounded-2xl shadow-modal animate-slide-up">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-surface-100">
                    <h2 className="text-base font-semibold text-surface-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-50 transition-colors"
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 text-sm text-surface-600 leading-relaxed">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="flex items-center justify-end gap-3 px-6 pb-5">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
