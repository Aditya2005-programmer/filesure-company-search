import MatchBadge from './MatchBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import {
  formatCompactINR,
  formatCurrencyINR,
  formatIncorporationDate,
} from '../lib/formatters.js';

export default function CompanyCard({ item }) {
  const { company, matchReason, isApproximate } = item;
  const compactCapital = formatCompactINR(company.paid_up_capital_inr);
  const highlightOldName = matchReason === 'old_name';

  return (
    <article
      className={`flex flex-col rounded-xl border p-4 shadow-xs transition-colors ${
        highlightOldName
          ? 'border-indigo-200 bg-indigo-50/20'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-snug text-slate-900 sm:text-base">
            {company.name}
          </h3>
          {company.old_name && (
            <p className="mt-1 text-xs text-slate-600">
              <span className="font-medium text-slate-500">Formerly:</span>{' '}
              <span className={highlightOldName ? 'font-medium text-indigo-900' : ''}>
                {company.old_name}
              </span>
            </p>
          )}
        </div>
        <div className="shrink-0">
          <StatusBadge status={company.status} />
        </div>
      </div>

      {matchReason && (
        <div className="mt-2.5">
          <MatchBadge
            matchReason={matchReason}
            isApproximate={isApproximate}
          />
        </div>
      )}

      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-100 pt-3 text-xs">
        <div className="col-span-2">
          <dt className="font-medium uppercase tracking-wide text-slate-500">
            CIN / Registration No.
          </dt>
          <dd className="mt-0.5 break-all font-mono text-xs font-medium tabular-nums text-slate-900">
            {company.company_number}
          </dd>
        </div>

        <div>
          <dt className="font-medium uppercase tracking-wide text-slate-500">
            State
          </dt>
          <dd className="mt-0.5 text-sm text-slate-800">
            {company.state || '—'}
          </dd>
        </div>

        <div>
          <dt className="font-medium uppercase tracking-wide text-slate-500">
            Incorporated
          </dt>
          <dd className="mt-0.5 text-sm tabular-nums text-slate-800">
            {formatIncorporationDate(company.incorporated)}
          </dd>
        </div>

        <div className="col-span-2">
          <dt className="font-medium uppercase tracking-wide text-slate-500">
            Paid-up Capital
          </dt>
          <dd className="mt-0.5 flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-medium tabular-nums text-slate-900">
              {formatCurrencyINR(company.paid_up_capital_inr)}
            </span>
            {compactCapital && (
              <span className="text-xs tabular-nums text-slate-500">
                ({compactCapital})
              </span>
            )}
          </dd>
        </div>
      </dl>
    </article>
  );
}
