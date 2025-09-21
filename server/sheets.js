// sheets.js — загрузка CSV из Google Sheets и парсинг в объекты

const axios = require('axios')
const Papa = require('papaparse')
require('dotenv').config()

async function fetchLeadsFromSheet() {
  try {
    const res = await axios.get(process.env.SHEET_URL)
    const csv = res.data

    const { data } = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true,
    })

    return data.map(row => ({
      client_name: row.client_name,
      Phone: row.Phone,
      selected_car: row.selected_car,
      summary: row.summary,
      lead_quality: row.lead_quality,
      timestamp: row.timestamp,
      Source: row.Source,
    }))
  } catch (err) {
    console.error('❌ Ошибка загрузки таблицы:', err.message)
    return []
  }
}

module.exports = { fetchLeadsFromSheet }
