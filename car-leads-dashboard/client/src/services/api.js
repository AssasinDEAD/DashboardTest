export async function fetchLeads() {
  try {
    const res = await fetch('http://localhost:3000/api/leads')
    const data = await res.json()
    return data
  } catch (err) {
    console.error('Ошибка загрузки лидов:', err)
    return []
  }
}
