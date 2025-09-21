import React, { useState } from "react";

export default function PdfExport() {
  const [busy, setBusy] = useState(false);

  const exportPdf = async () => {
    try {
      setBusy(true);
      const res = await fetch("/api/export/pdf");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0,10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert("Не удалось выгрузить PDF");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={exportPdf}
      disabled={busy}
      className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60 shadow-sm border border-indigo-700"
      title="Экспорт данных • Выгрузка в PDF"
    >
      {busy ? "Готовим PDF..." : "Экспорт в PDF"}
    </button>
  );
}
