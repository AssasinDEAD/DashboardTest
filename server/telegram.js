// telegram.js — отправка сообщений через Telegram Bot API

const axios = require('axios')
require('dotenv').config()

function sendTelegramAlert(lead) {
  const text = `🚨 Новый лид:\n👤 ${lead.client_name}\n📞 ${lead.Phone}\n🚗 ${lead.selected_car}\n💡 ${lead.lead_quality}\n📲 ${lead.Source}`

  return axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_TOKEN}/sendMessage`, {
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text,
  }).catch(err => {
    console.warn('⚠️ Ошибка Telegram:', err.message)
  })
}

module.exports = { sendTelegramAlert }
