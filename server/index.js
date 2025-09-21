// index.js — Express, синхронизация лидов, загрузка/экспорт PDF (с кириллицей)

const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const PDFDocument = require('pdfkit');
const { fetchLeadsFromSheet } = require('./sheets');
const { sendTelegramAlert } = require('./telegram');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// === Папка системных "Загрузок" (можно переопределить переменной DOWNLOADS_DIR)
const DOWNLOADS_DIR = process.env.DOWNLOADS_DIR || path.join(os.homedir(), 'Downloads');
if (!fs.existsSync(DOWNLOADS_DIR)) fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
console.log('📂 Папка сохранения файлов:', DOWNLOADS_DIR);

// === (опционально) Загрузка PDF в "Загрузки"
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, DOWNLOADS_DIR),
  filename: (req, file, cb) => cb(null, file.originalname),
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(new Error('Только PDF'));
  },
});

// === Путь к шрифту с поддержкой кириллицы
const FONT_PATH = path.join(__dirname, 'fonts', 'DejaVuSans.ttf'); // положи файл сюда

// === In-memory данные
let leads = [];
let lastUpdated = null;

// --- API: лиды / время обновления
app.get('/api/leads', (req, res) => res.json(leads));
app.get('/api/updatedAt', (req, res) => res.json({ updatedAt: lastUpdated }));

// --- (опционально) API: загрузка PDF в системные "Загрузки"
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Файл не получен' });
  console.log(`📥 Сохранён: ${req.file.path} (${req.file.size} байт)`);
  res.json({ ok: true, filename: req.file.originalname, fullPath: req.file.path, size: req.file.size });
});

// --- API: ЭКСПОРТ в PDF (генерация на лету, шрифт с кириллицей)
app.get('/api/export/pdf', (req, res) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="leads-${new Date().toISOString().slice(0,10)}.pdf"`
  );

  const doc = new PDFDocument({ margin: 30 });

  // подключаем TTF-шрифт
  try {
    doc.registerFont('ui', FONT_PATH);
    doc.font('ui');
  } catch (e) {
    console.warn('⚠️ Шрифт не найден/не прочитан:', FONT_PATH, e.message);
  }

  doc.pipe(res);

  // Заголовок
  doc.fontSize(18).text('Leads Report');
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555')
    .text(`Дата выгрузки: ${new Date().toLocaleString()}`)
    .text(`Всего лидов: ${leads.length}`);
  doc.moveDown();

  // Таблица
  doc.fillColor('#000').fontSize(11);
  const cols = [
    { title: 'Имя',      width: 160 },
    { title: 'Телефон',  width: 120 },
    { title: 'Модель',   width: 150 },
    { title: 'Качество', width: 80  },
    { title: 'Источник', width: 120 },
  ];
  const x0 = doc.x;
  let y = doc.y;

  function drawHeader() {
    let x = x0;
    doc.fontSize(11).fillColor('#000');
    for (const c of cols) {
      doc.text(c.title, x, y, { width: c.width });
      x += c.width + 10;
    }
    doc.moveTo(x0, y + 14).lineTo(x0 + x, y + 14).strokeColor('#ccc').stroke();
    doc.moveDown(0.8);
    y = doc.y;
  }

  function drawRow(row) {
    let x = x0;
    const lineH = 14;
    const vals = [
      row._name || row.client_name || '-',
      row._phone || row.Phone || '-',
      row._model || row.selected_car || '-',
      row._quality || row.lead_quality || '-',
      row._source || row.Source || '-',
    ];

    let maxH = lineH;
    vals.forEach((v, i) => {
      const h = doc.heightOfString(String(v), { width: cols[i].width });
      if (h > maxH) maxH = h;
    });

    if (y + maxH > doc.page.height - 40) {
      doc.addPage();
      y = doc.y;
      drawHeader();
    }

    vals.forEach((v, i) => {
      doc.text(String(v), x, y, { width: cols[i].width });
      x += cols[i].width + 10;
    });

    y += maxH + 4;
    doc.moveTo(x0, y - 2).lineTo(x0 + x, y - 2).strokeColor('#f0f0f0').stroke();
  }

  drawHeader();
  (leads || []).forEach(drawRow);

  doc.end();
});

// --- Синхронизация с Google Sheets + Telegram
async function syncLeads() {
  try {
    const newLeads = await fetchLeadsFromSheet();
    const newHighLeads = newLeads.filter(l => l.lead_quality === 'Высокий');

    const prevPhones = leads.map(l => l.Phone);
    const fresh = newHighLeads.filter(l => !prevPhones.includes(l.Phone));

    for (const lead of fresh) {
      try { await sendTelegramAlert(lead); } catch (err) { console.error('TG error:', err); }
    }

    leads = newLeads;
    lastUpdated = new Date().toISOString();
    console.log(`[${lastUpdated}] Лиды обновлены: ${leads.length}`);
  } catch (e) {
    console.error('Ошибка синхронизации лидов:', e);
  }
}
syncLeads();
setInterval(syncLeads, 30_000);

// --- Запуск
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`⬇️ Файлы сохраняются в: ${DOWNLOADS_DIR}`);
});
