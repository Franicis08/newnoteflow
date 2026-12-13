export const fieldClass = "w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-gray-800 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100";
export const primaryButton = "w-full rounded-xl bg-purple-700 px-5 py-3.5 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60";
export function AuthShell({ title, subtitle, children }) {
  return <main className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-purple-50 via-white to-violet-100 px-5 py-12">
    <div className="mx-auto max-w-md rounded-3xl border border-purple-100 bg-white p-7 shadow-xl shadow-purple-100/60 sm:p-9">
      <div className="mb-7 text-center"><div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-purple-100 text-2xl text-purple-700">✦</div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1><p className="mt-2 text-sm text-gray-500">{subtitle}</p></div>{children}
    </div>
  </main>;
}
export function Message({ error, success }) {
  if (!error && !success) return null;
  return <p className={`mb-4 rounded-xl px-4 py-3 text-sm ${error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>{error || success}</p>;
}
