import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FiAlertTriangle, FiHelpCircle, FiInfo } from "react-icons/fi";

// Replaces the browser's confirm()/alert() popups with a card that matches the NoteFlow design.
//   const { confirm, notify } = useConfirm();
//   if (await confirm({ title, message, danger })) { ... }   // Yes -> true, No / Esc / click outside -> false
//   await notify({ title, message });                        // single OK button
const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);
  const focusRef = useRef(null);

  const close = useCallback((answer) => { resolver.current?.(answer); resolver.current = null; setDialog(null); }, []);
  const open = useCallback((options) => new Promise((resolve) => { resolver.current?.(false); resolver.current = resolve; setDialog(options); }), []);
  const confirm = useCallback((options) => open({ ...options, kind: "confirm" }), [open]);
  const notify = useCallback((options) => open({ ...options, kind: "notice" }).then(() => undefined), [open]);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => { if (e.key === "Escape") close(false); };
    window.addEventListener("keydown", onKey);
    focusRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog, close]);

  const isConfirm = dialog?.kind === "confirm";
  const Icon = dialog?.danger ? FiAlertTriangle : isConfirm ? FiHelpCircle : FiInfo;
  const iconColor = dialog?.danger ? "bg-red-50 text-red-600" : "bg-purple-50 text-purple-700";
  const yesColor = dialog?.danger ? "bg-red-600 hover:bg-red-700" : "bg-purple-700 hover:bg-purple-800";

  return <ConfirmContext.Provider value={{ confirm, notify }}>
    {children}
    {dialog && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="nf-confirm-title" aria-describedby="nf-confirm-message" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start gap-4">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${iconColor}`}><Icon/></span>
          <div className="min-w-0"><h2 id="nf-confirm-title" className="text-lg font-bold text-gray-900">{dialog.title || (isConfirm ? "Are you sure?" : "Notice")}</h2>
            {dialog.message && <p id="nf-confirm-message" className="mt-2 text-sm text-gray-600">{dialog.message}</p>}</div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          {isConfirm ? <>
            <button ref={focusRef} onClick={() => close(false)} className="rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">{dialog.noLabel || "No"}</button>
            <button onClick={() => close(true)} className={`rounded-xl px-6 py-2.5 text-sm font-semibold text-white ${yesColor}`}>{dialog.yesLabel || "Yes"}</button>
          </> : <button ref={focusRef} onClick={() => close(true)} className="rounded-xl bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800">OK</button>}
        </div>
      </div>
    </div>}
  </ConfirmContext.Provider>;
}

export function useConfirm() {
  const value = useContext(ConfirmContext);
  if (!value) throw new Error("useConfirm must be used inside ConfirmProvider");
  return value;
}
