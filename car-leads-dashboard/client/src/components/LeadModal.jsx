import React from "react";

export default function LeadModal({ lead, onClose }) {
  if (!lead) return null;

  return (
    <div
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="w-[420px] max-w-[92vw] bg-white rounded-xl shadow-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-3">Детали лида</h2>

        <div className="space-y-2 text-sm">
          <Row label="Имя" value={lead._name} />
          <Row label="Телефон" value={lead._phone} />
          <Row label="Модель" value={lead._model} />
          <Row
            label="Качество"
            value={
              <span
                className={
                  "inline-flex h-6 items-center px-2 rounded-full text-xs font-extrabold " +
                  (lead._quality === "Высокий"
                    ? "bg-emerald-100 text-emerald-700"
                    : lead._quality === "Средний"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-rose-100 text-rose-700")
                }
              >
                {lead._quality || "-"}
              </span>
            }
          />
          <Row label="Источник" value={lead._source} />
          <Row label="Комментарий" value={lead._summary} />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white font-semibold hover:bg-black"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <div className="text-gray-500 font-semibold">{label}</div>
      <div className="font-bold">{value || "-"}</div>
    </div>
  );
}
