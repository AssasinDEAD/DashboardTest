import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import LeadsTable from "../components/LeadsTable.jsx";
import Charts from "../components/Charts.jsx";
import PdfExport from "../components/PdfExport.jsx";

/** взять первое непустое значение по списку ключей */
function pickAny(obj, keys) {
  for (const k of keys) {
    if (k in obj) {
      const v = obj[k];
      const s = String(v ?? "").trim();
      if (s && s !== "-" && s.toLowerCase() !== "none") return s;
    }
  }
  return "";
}

/** нормализуем качество */
function normalizeQuality(v) {
  const s = (v || "").toString().toLowerCase();
  if (["высок", "high", "хорош"].some(x => s.includes(x))) return "Высокий";
  if (["сред", "medium"].some(x => s.includes(x))) return "Средний";
  if (["низк", "low", "плох"].some(x => s.includes(x))) return "Низкий";
  return v || "-";
}

/** унификация полей для UI */
function unifyLeads(raw) {
  return (raw || []).map(l => {
    const name = pickAny(l, [
      "client_name","ClientName","Имя","ФИО","Name","name","Клиент","customer","first_name","last_name"
    ]);
    const phone = pickAny(l, ["Phone","Телефон","phone","Номер","contacts_phone"]);
    const model = pickAny(l, ["selected_car","Модель","model","Авто","car"]);
    const quality = normalizeQuality(pickAny(l, ["lead_quality","Качество","quality","leadQuality"]));
    const source = pickAny(l, ["Source","Источник","source","channel","utm_source"]) || "-";
    const summary = pickAny(l, ["summary","Комментарий","comment","notes"]);
    const createdAt = pickAny(l, ["created_at","Дата","date","createdAt"]);

    // если имени нет — показываем ТЕЛЕФОН, затем « - »
    const finalName = name ? name : (phone ? `${phone} -` : "-");

    return {
      ...l,
      _name: finalName,
      _phone: phone || "-",
      _model: model || "-",
      _quality: quality || "-",
      _source: source,
      _summary: summary || "-",
      _createdAt: createdAt || "",
    };
  });
}

export default function Dashboard() {
  const [rawLeads, setRawLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState(null);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/leads");
      setRawLeads(Array.isArray(res.data) ? res.data : []);
      setRefreshedAt(new Date());
    } catch (e) {
      console.error("Ошибка загрузки /api/leads:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  const leads = useMemo(() => unifyLeads(rawLeads), [rawLeads]);

  const stats = useMemo(() => {
    const total = leads.length;
    const high = leads.filter(l => l._quality === "Высокий").length;
    const tele = leads.filter(l => l._source.toLowerCase().includes("telegram")).length;
    return { total, high, tele };
  }, [leads]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h1 className="text-2xl font-extrabold tracking-tight">Leads Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={fetchLeads}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
          >
            {loading ? "Обновляем..." : "Обновить"}
          </button>
          <PdfExport />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm font-semibold">Всего лидов</p>
          <p className="text-2xl font-extrabold mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm font-semibold">Высокое качество</p>
          <p className="text-2xl font-extrabold mt-1">{stats.high}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4">
          <p className="text-gray-500 text-sm font-semibold">Из Telegram</p>
          <p className="text-2xl font-extrabold mt-1">{stats.tele}</p>
        </div>
      </div>

      <Charts leads={leads} />

      <LeadsTable leads={leads} />

      <div className="mt-3 text-xs text-gray-500">
        {refreshedAt ? `Данные обновлены: ${refreshedAt.toLocaleString()}` : "Загружаем данные..."}
      </div>
    </div>
  );
}
