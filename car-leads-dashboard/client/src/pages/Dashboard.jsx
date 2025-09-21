import { useEffect, useState } from 'react'
import { fetchLeads } from '../services/api'
import Stats from '../components/stats'
import Charts from '../components/Charts'
import LeadsTable from '../components/LeadsTable'

function Dashboard() {
  const [leads, setLeads] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    const load = async () => {
      const data = await fetchLeads()
      setLeads(data)
      setLastUpdated(new Date().toLocaleTimeString())
    }
    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      <p>🕒 Обновлено: {lastUpdated}</p>
      <Stats leads={leads} />
      <Charts leads={leads} />
      <LeadsTable leads={leads} />
    </div>
  )
}

export default Dashboard
