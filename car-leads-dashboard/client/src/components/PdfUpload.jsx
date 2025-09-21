import React, { useState } from "react";

export default function PdfUpload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const onSelect = (e) => {
    const f = e.target.files?.[0];
    if (f && f.type === "application/pdf") {
      setFile(f);
      setStatus("");
    } else {
      setFile(null);
      setStatus("Выберите PDF-файл (.pdf)");
    }
  };

  const onUpload = async () => {
    if (!file) return setStatus("Файл не выбран");
    try {
      setStatus("Загружаем...");
      const form = new FormData();
      form.append("file", file);

      // Если есть прокси Vite — достаточно /api/upload
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json().catch(() => ({}));
      setStatus(`Готово ✅ ${data?.filename || file.name}`);
      setFile(null);
    } catch (e) {
      console.error(e);
      setStatus("Ошибка загрузки");
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      <input
        type="file"
        accept="application/pdf"
        onChange={onSelect}
        className="block w-full text-sm text-gray-900
                   file:mr-4 file:py-2 file:px-4
                   file:rounded-lg file:border-0
                   file:text-sm file:font-semibold
                   file:bg-blue-50 file:text-blue-700
                   hover:file:bg-blue-100"
      />
      <button
        onClick={onUpload}
        className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
      >
        Загрузить
      </button>
      <div className="text-sm text-gray-600">{status}</div>
    </div>
  );
}
