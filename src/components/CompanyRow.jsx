import MatchBadge from './MatchBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import {
  formatCompactINR,
  formatCurrencyINR,
  formatIncorporationDate,
} from '../lib/formatters.js';

export default function CompanyRow({ item }) {
  const { company, matchReason, isApproximate } = item;
  const compactCapital = formatCompactINR(company.paid_up_capital_inr);
  const highlightOldName = matchReason === 'old_name';

  return (
    <tr
      className={`border-b border-slate-100 transition-colors last:border-b-0 hover:bg-slate-50/90 ${
        highlightOldName ? 'bg-indigo-50/25' : 'bg-white'
      }`}
    >
      <td className="py-3.5 pr-4 pl-5 align-top">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">
            {company.name}
          </span>
          <MatchBadge
            matchReason={matchReason}
            isApproximate={isApproximate}
          />
        </div>
        {company.old_name && (
          <p className="mt-1 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Formerly:</span>{' '}
            <span className={highlightOldName ? 'font-medium text-indigo-900' : ''}>
              {company.old_name}
            </span>
          </p>
        )}
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 align-top">
        <span className="font-mono text-xs font-medium tracking-tight tabular-nums text-slate-800">
          {company.company_number}
        </span>
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 align-top text-sm text-slate-700">
        {company.state || '—'}
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 align-top text-sm tabular-nums text-slate-700">
        {formatIncorporationDate(company.incorporated)}
      </td>

      <td className="whitespace-nowrap px-4 py-3.5 align-top">
        <StatusBadge status={company.status} />
      </td>

      <td className="whitespace-nowrap py-3.5 pr-5 pl-4 text-right align-top">
        <span className="block text-sm font-medium tabular-nums text-slate-900">
          {formatCurrencyINR(company.paid_up_capital_inr)}
        </span>
        {compactCapital && (
          <span className="mt-0.5 block text-xs tabular-nums text-slate-500">
            {compactCapital}
          </span>
        )}
      </td>
    </tr>
  );
}
