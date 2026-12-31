export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          FileSure Company Search · Take-home assignment prototype built with
          React, Vite, Tailwind CSS, Fuse.js, and PapaParse.
        </p>
        <p className="text-slate-500">
          Uses a static local CSV of fictional Indian companies — not connected
          to the live MCA database.
        </p>
      </div>
    </footer>
  );
}
