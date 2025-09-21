import { useState } from 'react'

function LeadsTable({ leads }) {
  const [query, setQuery] = useState('')
  const filtered = leads.filter(l =>
    l.client_name.toLowerCase().includes(query.toLowerCase()) ||
    l.Phone.includes(query)
  )

  return (
    <div>
      <input
        placeholder="Поиск по имени или телефону"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <table>
        <thead>
          <tr>
            <th>Имя</th>
            <th>Телефон</th>
            <th>Модель</th>
            <th>Качество</th>
            <th>Источник</th>
            <th>Дата</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((l, i) => (
            <tr key={i}>
              <td>{l.client_name}</td>
              <td>{l.Phone}</td>
              <td>{l.selected_car}</td>
              <td>{l.lead_quality}</td>
              <td>{l.Source}</td>
              <td>{new Date(l.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default LeadsTable
