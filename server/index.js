// index.js — запуск Express сервера и периодическая синхронизация

const express = require('express')
const cors = require('cors')
const { fetchLeadsFromSheet } = require('./sheets')
const { sendTelegramAlert } = require('./telegram')
require('dotenv').config()

const app = express()
app.use(cors())

let leads = []
let lastUpdated = null

// API: получить все лиды
app.get('/api/leads', (req, res) => {
  res.json(leads)
})

// API: получить время последнего обновления
app.get('/api/updatedAt', (req, res) => {
  res.json({ updatedAt })
})

// Периодическая синхронизация с Google Sheets
async function syncLeads() {
  const newLeads = await fetchLeadsFromSheet()
  const newHighLeads = newLeads.filter(l => l.lead_quality === 'Высокий')

  // сравнение с предыдущими по номеру телефона
  const prevPhones = leads.map(l => l.Phone)
  const fresh = newHighLeads.filter(l => !prevPhones.includes(l.Phone))

  // отправка уведомлений
  for (const lead of fresh) {
    await sendTelegramAlert(lead)
  }

  leads = newLeads
  lastUpdated = new Date().toISOString()
  console.log(`[${lastUpdated}] Лиды обновлены: ${leads.length}`)
}

// старт + интервал
syncLeads()
setInterval(syncLeads, 30000)

// запуск сервера
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`)
})
