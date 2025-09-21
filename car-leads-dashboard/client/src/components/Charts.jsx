import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'

function Charts({ leads }) {
  const sourceData = Object.entries(
    leads.reduce((acc, l) => {
      acc[l.Source] = (acc[l.Source] || 0) + 1
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value }))

  const timeData = leads.map(l => ({
    time: new Date(l.timestamp).toLocaleDateString(),
  })).reduce((acc, { time }) => {
    const found = acc.find(d => d.time === time)
    if (found) found.count++
    else acc.push({ time, count: 1 })
    return acc
  }, [])

  return (
    <div className="charts">
      <h3>Источники</h3>
      <PieChart width={300} height={200}>
        <Pie data={sourceData} dataKey="value" nameKey="name" outerRadius={80}>
          {sourceData.map((_, i) => <Cell key={i} fill={['#8884d8', '#82ca9d', '#ffc658'][i % 3]} />)}
        </Pie>
      </PieChart>

      <h3>Динамика по дням</h3>
      <LineChart width={400} height={200} data={timeData}>
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="count" stroke="#8884d8" />
      </LineChart>
    </div>
  )
}

export default Charts
