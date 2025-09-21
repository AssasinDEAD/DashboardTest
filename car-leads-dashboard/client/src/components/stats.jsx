function Stats({ leads }) {
  const total = leads.length
  const highQuality = leads.filter(l => l.lead_quality === 'Высокий').length
  const conversion = total ? Math.round((highQuality / total) * 100) : 0

  return (
    <div className="stats">
      <p>Всего лидов: {total}</p>
      <p>Высокое качество: {highQuality}</p>
      <p>Конверсия: {conversion}%</p>
    </div>
  )
}

export default Stats
