import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

export default function Charts({ leads = [] }) {
  // Пирог по качеству
  const qualityData = useMemo(() => {
    const names = ["Высокий", "Средний", "Низкий"];
    return names.map((q) => ({
      name: q,
      value: leads.filter((l) => l._quality === q).length,
    }));
  }, [leads]);

  const total = qualityData.reduce((s, d) => s + d.value, 0);
  const COLORS = ["#10b981", "#60a5fa", "#f87171"];

  // Барчарт по источникам (топ-8)
  const sourceData = useMemo(() => {
    const map = new Map();
    for (const l of leads) {
      const key = (l._source || "-").toString();
      map.set(key, (map.get(key) || 0) + 1);
    }
    const arr = Array.from(map, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
    return arr;
  }, [leads]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
      {/* Pie */}
      <div className="bg-white rounded-xl shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">Качество лидов</h2>
          <span className="text-sm text-gray-500">Всего: <b>{total}</b></span>
        </div>
        {total === 0 ? (
          <div className="h-64 flex items-center justify-center text-gray-500">
            Нет данных для диаграммы
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={qualityData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {qualityData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Bars by Source */}
      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="text-lg font-bold mb-3">Источники лидов (топ-8)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
