import CompanyCard from './CompanyCard.jsx';
import CompanyRow from './CompanyRow.jsx';

export default function CompanyResults({ items }) {
  return (
    <div>
      {/* Desktop structured table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <caption className="sr-only">
              Matching company records with registered name, previous name,
              CIN, state, incorporation date, status, and paid-up capital
            </caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th scope="col" className="py-3 pr-4 pl-5">
                  Company Name
                </th>
                <th scope="col" className="px-4 py-3">
                  CIN
                </th>
                <th scope="col" className="px-4 py-3">
                  State
                </th>
                <th scope="col" className="px-4 py-3">
                  Incorporated
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="py-3 pr-5 pl-4 text-right">
                  Paid-up Capital
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <CompanyRow key={item.company.company_number} item={item} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & tablet cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
        {items.map((item) => (
          <CompanyCard key={item.company.company_number} item={item} />
        ))}
      </div>
    </div>
  );
}
