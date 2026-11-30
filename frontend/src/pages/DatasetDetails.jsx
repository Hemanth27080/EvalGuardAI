import { useEffect, useState } from "react";
import api from "../services/api";
import { ArrowLeft, FileText, CalendarDays } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function DatasetDetails({ datasetId, onBack }) {
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);

  useEffect(() => {
    const fetchDataset = async () => {
      try {
        setLoading(true);
        const response = await api.get(`datasets/${datasetId}/`);
        setDataset(response.data);
        setError("");
      } catch (err) {
        setError("Failed to load dataset details.");
      } finally {
        setLoading(false);
      }
    };

    if (datasetId) {
      fetchDataset();
    }
  }, [datasetId]);

  if (loading) {
    return <p>Loading dataset details...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!dataset) {
    return <p>Dataset not found.</p>;
  }

  const evaluations = dataset.evaluations || [];
  if (selectedEvaluation) {
  const item = selectedEvaluation;
  const detailScores = [
  ["Correctness", item.correctness_score],
  ["Relevance", item.relevance_score],
  ["Faithfulness", item.faithfulness_score],
  ["Completeness", item.completeness_score],
  ["Overall Score", item.overall_score],
];

const chartData = detailScores.map(([name, score]) => ({
  name,
  score: score == null ? 0 : Number(score),
}));

const availableMetrics = detailScores.filter(
  ([name, score]) => name !== "Overall Score" && score != null
);

const strongestMetric = availableMetrics.length
  ? availableMetrics.reduce((best, current) =>
      Number(current[1]) > Number(best[1]) ? current : best
    )
  : null;

const weakestMetric = availableMetrics.length
  ? availableMetrics.reduce((worst, current) =>
      Number(current[1]) < Number(worst[1]) ? current : worst
    )
  : null;

const improvementTip = weakestMetric
  ? `Focus on improving ${weakestMetric[0]}. Its current score is ${Number(weakestMetric[1]).toFixed(2)}%.`
  : "Not enough evaluation data to generate insights.";

  return (
    <div className="content-card">
      <div className="page-heading">
        <h2>Evaluation Details</h2>

        <button
          className="refresh-btn"
          onClick={() => setSelectedEvaluation(null)}
        >
          <ArrowLeft size={16} />
          Back to Dataset Details
        </button>
      </div>

      <div className="reasoning-section">
        <h3>Dataset Question</h3>
        <p>{item.dataset_question || dataset.question}</p>
      </div>

      <div className="answer-comparison-grid">
        <div className="reasoning-section answer-panel">
          <h3>Expected Answer</h3>
          <p>{item.expected_answer || dataset.expected_answer}</p>
        </div>

        <div className="reasoning-section answer-panel">
          <h3>Generated AI Answer</h3>
          <p>{item.generated_answer || "No generated answer available."}</p>
        </div>
      </div>

      <div className="score-grid">
        {[
          ["Correctness", item.correctness_score],
          ["Relevance", item.relevance_score],
          ["Faithfulness", item.faithfulness_score],
          ["Completeness", item.completeness_score],
          ["Overall Score", item.overall_score],
        ].map(([label, score]) => (
          <div className="score-card" key={label}>
            <span>{label}</span>
            <h3>
              {score == null ? "N/A" : `${Number(score).toFixed(2)}%`}
            </h3>
          </div>
        ))}
      </div>
      <div className="chart-section">
  <h3>Score Comparison</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart
      data={chartData}
      margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis domain={[0, 100]} />
      <Tooltip
        formatter={(value) => `${Number(value).toFixed(2)}%`}
      />
      <Bar
        dataKey="score"
        fill="#6366f1"
        radius={[6, 6, 0, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
</div>
<div className="insights-section">
  <h3>AI Evaluation Insights</h3>

  {strongestMetric && (
    <div className="insight-item">
      <strong>Strongest Area</strong>
      <p>
        {strongestMetric[0]} —{" "}
        {Number(strongestMetric[1]).toFixed(2)}%
      </p>
    </div>
  )}

  {weakestMetric && (
    <div className="insight-item">
      <strong>Needs Improvement</strong>
      <p>
        {weakestMetric[0]} —{" "}
        {Number(weakestMetric[1]).toFixed(2)}%
      </p>
    </div>
  )}

  <div className="insight-item">
    <strong>Recommendation</strong>
    <p>{improvementTip}</p>
  </div>
</div>

      <div className="reasoning-section">
        <h3>AI Evaluation Reasoning</h3>
        <p>{item.ai_reasoning || "No AI reasoning available."}</p>
      </div>

      <div className="reasoning-section">
        <h3>Evaluation Date</h3>
        <p>
          {item.created_at
            ? new Date(item.created_at).toLocaleString()
            : "—"}
        </p>
      </div>
    </div>
  );
}

  return (
    <div className="dataset-details-page">
      <button className="refresh-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Datasets
      </button>

      <div className="section-card">
        <h2>
          <FileText size={20} /> Dataset Details
        </h2>

        <h3>Question</h3>
        <p>{dataset.question}</p>

        <h3>Expected Answer</h3>
        <p>{dataset.expected_answer}</p>

        <p>
          <CalendarDays size={16} /> Created:{" "}
          {new Date(dataset.created_at).toLocaleString()}
        </p>
      </div>

      <div className="section-card">
        <h2>Evaluation History ({evaluations.length})</h2>

        {evaluations.length === 0 ? (
          <p>No evaluations yet for this dataset.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Correctness</th>
                  <th>Relevance</th>
                  <th>Faithfulness</th>
                  <th>Completeness</th>
                  <th>Overall</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {evaluations.map((evaluation, index) => (
                  <tr
                      key={evaluation.id}
                      onClick={() => setSelectedEvaluation(evaluation)}
                      style={{ cursor: "pointer" }}
                      title="Click to view evaluation details"
                    >
                    <td>{index + 1}</td>
                    <td>{evaluation.correctness_score ?? "N/A"}{evaluation.correctness_score != null ? "%" : ""}</td>
                    <td>{evaluation.relevance_score ?? "N/A"}{evaluation.relevance_score != null ? "%" : ""}</td>
                    <td>
                      {evaluation.faithfulness_score ?? "N/A"}
                      {evaluation.faithfulness_score != null ? "%" : ""}
                    </td>
                    <td>
                      {evaluation.completeness_score ?? "N/A"}
                      {evaluation.completeness_score != null ? "%" : ""}
                    </td>
                    <td>{evaluation.overall_score ?? "N/A"}{evaluation.overall_score != null ? "%" : ""}</td>
                    <td>
                      {new Date(evaluation.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DatasetDetails;