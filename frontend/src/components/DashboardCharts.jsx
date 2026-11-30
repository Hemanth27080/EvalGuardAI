
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

function DashboardCharts({ scoreDistribution, evaluationTrend }) {
  return (
    <div className="charts-grid">
      <div className="content-card chart-card">
        <h2>Score Distribution</h2>
        <p>Average performance across evaluation categories</p>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={scoreDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis domain={[0, 100]} stroke="#94a3b8" />
            <Tooltip />
            <Bar
              dataKey="score"
              fill="#818cf8"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="content-card chart-card">
        <h2>Evaluation Trend</h2>
        <p>Overall scores across recent evaluations</p>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={evaluationTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis domain={[0, 100]} stroke="#94a3b8" />
            <Tooltip
              formatter={(value) => [
                `${Number(value).toFixed(2)}%`,
                "Overall Score",
              ]}
              labelFormatter={(label) => `Evaluation ${label}`}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#22c55e"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default DashboardCharts;
