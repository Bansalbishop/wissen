export default function StatusBadge({ status, type }) {
    if (type === 'bookingType') {
        return type === 'confirmed'
            ? <span className="badge-confirmed">Confirmed</span>
            : <span className="badge-buffer">Buffer</span>;
    }

    if (type === 'bookingStatus') {
        return status === 'active'
            ? <span className="badge-active"><span className="h-1.5 w-1.5 rounded-full bg-success inline-block" />Active</span>
            : <span className="badge-cancelled"><span className="h-1.5 w-1.5 rounded-full bg-error inline-block" />Cancelled</span>;
    }

    // Generic: pass status directly
    const map = {
        active: <span className="badge-active"><span className="h-1.5 w-1.5 rounded-full bg-success inline-block" />{status}</span>,
        cancelled: <span className="badge-cancelled"><span className="h-1.5 w-1.5 rounded-full bg-error inline-block" />{status}</span>,
        confirmed: <span className="badge-confirmed">{status}</span>,
        buffer: <span className="badge-buffer">{status}</span>,
    };

    return map[status] ?? <span className="badge-active">{status}</span>;
}
