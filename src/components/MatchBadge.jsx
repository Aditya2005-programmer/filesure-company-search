const REASON_LABELS = {
  cin: {
    exact: 'Matched CIN',
    fuzzy: 'Approx. CIN',
    style: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  name: {
    exact: 'Current name',
    fuzzy: 'Approx. name',
    style: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  old_name: {
    exact: 'Previous name',
    fuzzy: 'Approx. previous name',
    style: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
};

export default function MatchBadge({ matchReason, isApproximate }) {
  if (!matchReason || !REASON_LABELS[matchReason]) return null;

  const config = REASON_LABELS[matchReason];
  const label = isApproximate ? config.fuzzy : config.exact;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight ${config.style}`}
    >
      {label}
    </span>
  );
}
