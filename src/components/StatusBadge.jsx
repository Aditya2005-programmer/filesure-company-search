const STATUS_STYLES = {
  Active: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-600',
  },
  Amalgamated: {
    container: 'border-blue-200 bg-blue-50 text-blue-800',
    dot: 'bg-blue-600',
  },
  'Under Liquidation': {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    dot: 'bg-amber-600',
  },
  'Strike Off': {
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    dot: 'bg-rose-600',
  },
};

const DEFAULT_STYLE = {
  container: 'border-slate-200 bg-slate-100 text-slate-700',
  dot: 'bg-slate-500',
};

export default function StatusBadge({ status }) {
  const label = status && status.trim() ? status : 'Unknown';
  const style = STATUS_STYLES[label] || DEFAULT_STYLE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.container}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
      />
      {label}
    </span>
  );
}
