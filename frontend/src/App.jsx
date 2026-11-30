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

import RunEvaluation from "./pages/RunEvaluation";
import Evaluations from "./pages/Evaluations";
import Datasets from "./pages/Datasets";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import { getDashboardData } from "./services/dashboardService";
import {
  LayoutDashboard,
  Database,
  BarChart3,
  LogOut,
  Play,
} from "lucide-react";
import DatasetDetails from "./pages/DatasetDetails";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("access_token")
  );

  const [activePage, setActivePage] = useState("Dashboard");
  const [selectedDatasetId, setSelectedDatasetId] = useState(null);
  const [dashboard, setDashboard] = useState({
    datasets: [],
    evaluations: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getDashboardData();

        setDashboard({
          datasets: Array.isArray(data.datasets)
            ? data.datasets
            : data.datasets.results || [],
          evaluations: Array.isArray(data.evaluations)
            ? data.evaluations
            : data.evaluations.results || [],
        });
      } catch (err) {
        console.error("Dashboard API error:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAuthenticated]);

  const totalDatasets = dashboard.datasets.length;
  const totalEvaluations = dashboard.evaluations.length;

  const averageScore =
    totalEvaluations > 0
      ? (
          dashboard.evaluations.reduce(
            (total, item) => total + Number(item.overall_score || 0),
            0
          ) / totalEvaluations
        ).toFixed(1)
      : "0.0";
  const scoreDistribution = [
  {
    name: "Correctness",
    score: 0,
  },
  {
    name: "Relevance",
    score: 0,
  },
  {
    name: "Faithfulness",
    score: 0,
  },
  {
    name: "Completeness",
    score: 0,
  },
];

const validEvaluations = dashboard.evaluations;

scoreDistribution.forEach((item) => {
  const key = `${item.name.toLowerCase()}_score`;

  const total = validEvaluations.reduce(
    (sum, evaluation) =>
      sum + Number(evaluation[key] || 0),
    0
  );

  item.score =
    validEvaluations.length > 0
      ? Number((total / validEvaluations.length).toFixed(1))
      : 0;
});

const evaluationTrend = [...dashboard.evaluations]
  .sort(
    (a, b) =>
      new Date(a.created_at) - new Date(b.created_at)
  )
  .map((item) => ({
    name: `#${item.id}`,
    date: item.created_at
      ? new Date(item.created_at).toLocaleDateString()
      : "Unknown",
    score: Number(item.overall_score || 0),
  }));
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Datasets", icon: Database },
    { name: "Evaluations", icon: BarChart3 },
    { name: "Run Evaluation", icon: Play },
  ];

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>EvalGuard AI</h2>
        <p className="subtitle">AI Evaluation Platform</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={activePage === item.name ? "active" : ""}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <button className="logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header>
          <div>
            <h1>{activePage}</h1>
            <p>Welcome to EvalGuard AI</p>
          </div>
          <div className="profile">AI</div>
        </header>

        {activePage === "Dashboard" && (
          <section>
            <div className="welcome-card">
              <h2>Evaluate AI. Measure Quality.</h2>
              <p>
                Analyze AI-generated answers using correctness,
                relevance, faithfulness and completeness.
              </p>
            </div>

            {loading && <p>Loading dashboard data...</p>}
            {error && <p className="error">{error}</p>}

            <div className="stats">
              <div className="stat-card">
                <span>Total Datasets</span>
                <h2>{totalDatasets}</h2>
              </div>

              <div className="stat-card">
                <span>Total Evaluations</span>
                <h2>{totalEvaluations}</h2>
              </div>

              <div className="stat-card">
                <span>Average Score</span>
                <h2>{averageScore}%</h2>
              </div>

            </div>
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
  formatter={(value) => [`${Number(value).toFixed(2)}%`, "Overall Score"]}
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
          </section>
        )}

        {activePage === "Datasets" && (
  <Datasets
    onViewDetails={(id) => {
      setSelectedDatasetId(id);
      setActivePage("Dataset Details");
    }}
  />
)}
{activePage === "Dataset Details" && (
  <DatasetDetails
    datasetId={selectedDatasetId}
    onBack={() => setActivePage("Datasets")}
  />
)}
        {activePage === "Evaluations" && <Evaluations />}

        {activePage === "Run Evaluation" && <RunEvaluation />}
      </main>
    </div>
  );
}

export default App;
