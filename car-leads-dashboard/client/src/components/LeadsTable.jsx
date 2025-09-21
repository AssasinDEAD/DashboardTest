import React, { useMemo, useState } from "react";
import LeadModal from "./LeadModal.jsx";

function sortBy(arr, key, dir) {
  const sign = dir === "desc" ? -1 : 1;
  return [...arr].sort((a, b) => {
    const va = (a?.[key] ?? "").toString().toLowerCase();
    const vb = (b?.[key] ?? "").toString().toLowerCase();
    if (va < vb) return -1 * sign;
    if (va > vb) return 1 * sign;
    return 0;
  });
}

export default function LeadsTable({ leads = [] }) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("_name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = leads;
    if (q) {
      list = leads.filter((l) =>
        [l._name, l._phone, l._model, l._quality, l._source, l._summary]
          .map((x) => (x || "").toString().toLowerCase())
          .some((v) => v.includes(q))
      );
    }
    return sortBy(list, sortKey, sortDir);
  }, [leads, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = filtered.slice((page - 1) * pageSize, page * pageSize);

  const onSort = (key) => {
    if (sortKey === key) setSortDir(d => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-gray-100">
        <input
          className="w-full sm:w-80 px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 ring-blue-200"
          placeholder="Поиск (имя, телефон, авто, источник...)"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <Th label="Имя" k="_name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <th className="px-3 py-2 font-semibold text-gray-700">Телефон</th>
              <Th label="Модель" k="_model" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <Th label="Качество" k="_quality" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <Th label="Источник" k="_source" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
            </tr>
          </thead>
          <tbody>
            {current.map((l, idx) => (
              <tr
                key={idx}
                onClick={() => setSelected(l)}
                className="border-t border-gray-100 hover:bg-blue-50 cursor-pointer"
                title="Открыть детали"
              >
                <td className="px-3 py-2">{l._name || "-"}</td>
                <td className="px-3 py-2">{l._phone || "-"}</td>
                <td className="px-3 py-2">{l._model || "-"}</td>
                <td className="px-3 py-2">
                  <span
                    className={
                      "inline-flex h-6 items-center px-2 rounded-full text-xs font-extrabold " +
                      (l._quality === "Высокий"
                        ? "bg-emerald-100 text-emerald-700"
                        : l._quality === "Средний"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700")
                    }
                  >
                    {l._quality || "-"}
                  </span>
                </td>
                <td className="px-3 py-2">{l._source || "-"}</td>
              </tr>
            ))}
            {current.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-gray-500">Ничего не найдено</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-2 p-3 border-top border-gray-100 text-sm">
        <div className="text-gray-600">
          {filtered.length} записей • стр. {page} из {totalPages}
        </div>
        <div className="flex gap-1">
          <PageBtn onClick={() => setPage(1)} disabled={page === 1}>«</PageBtn>
          <PageBtn onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</PageBtn>
          {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => {
            const n = i + 1;
            return (
              <PageBtn key={n} onClick={() => setPage(n)} active={page === n}>{n}</PageBtn>
            );
          })}
          <PageBtn onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</PageBtn>
          <PageBtn onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</PageBtn>
        </div>
      </div>

      <LeadModal lead={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function Th({ label, k, sortKey, sortDir, onSort }) {
  const active = sortKey === k;
  return (
    <th
      className="px-3 py-2 font-semibold text-gray-700 select-none cursor-pointer"
      onClick={() => onSort(k)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <span className="text-[10px] opacity-70">{active ? (sortDir === "asc" ? "▲" : "▼") : "↕"}</span>
      </span>
    </th>
  );
}

function PageBtn({ children, onClick, disabled, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={
        "px-3 py-1 rounded-lg font-bold " +
        (active ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900 hover:bg-gray-200") +
        (disabled ? " opacity-50 cursor-not-allowed" : "")
      }
    >
      {children}
    </button>
  );
}
