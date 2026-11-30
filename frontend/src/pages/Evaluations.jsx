
import { useEffect, useState } from "react";
import api from "../services/api";
import { BarChart3, RefreshCw, ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import jsPDF from "jspdf";

function Evaluations() {
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);

  // Comparison states
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  // FETCH EVALUATIONS
  const fetchEvaluations = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("evaluations/");
      const data = response.data;

      setEvaluations(
        Array.isArray(data) ? data : data.results || []
      );
   } catch (err) {
  console.error("Evaluation loading error:", err);
      setError("Unable to load evaluation history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let cancelled = false;

  const loadEvaluations = async () => {
    try {
      const response = await api.get("evaluations/");
      const data = response.data;

      if (!cancelled) {
        setEvaluations(
          Array.isArray(data) ? data : data.results || []
        );
      }
    } catch (err) {
      console.error("Evaluation loading error:", err);

      if (!cancelled) {
        setError("Unable to load evaluation history.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadEvaluations();

  return () => {
    cancelled = true;
  };
}, []);

  // SCORE COLOR
  const getScoreClass = (score) => {
    if (score == null || Number.isNaN(Number(score))) return "";
    if (Number(score) >= 80) return "score-high";
    if (Number(score) >= 60) return "score-medium";
    return "score-low";
  };

  // FORMAT SCORE
  const formatScore = (score) => {
    return score == null
      ? "—"
      : `${Number(score).toFixed(2)}%`;
  };

  // HANDLE COMPARISON SELECTION
  const handleComparisonSelect = (evaluation) => {
    setSelectedForComparison((previous) => {
      if (previous.includes(evaluation.id)) {
        return previous.filter((id) => id !== evaluation.id);
      }

      if (previous.length >= 2) {
        return previous;
      }

      return [...previous, evaluation.id];
    });
  };

  // GET THE TWO SELECTED EVALUATIONS
  const comparisonEvaluations = selectedForComparison
    .map((id) => evaluations.find((item) => item.id === id))
    .filter(Boolean);

  // DOWNLOAD EVALUATION PDF
  const downloadEvaluationPDF = (item) => {
    const doc = new jsPDF();

    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    const addText = (content, fontSize = 10, bold = false) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(fontSize);

      const lines = doc.splitTextToSize(
        String(content ?? "—"),
        pageWidth - margin * 2
      );

      lines.forEach((line) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }

        doc.text(line, margin, y);
        y += fontSize * 0.5 + 2;
      });
    };

    const addSection = (heading, content) => {
      y += 5;
      addText(heading, 13, true);
      y += 2;
      addText(content);
      y += 4;
    };

    addText("EvalGuard AI", 20, true);
    addText("AI Evaluation Report", 14, true);

    addText(`Evaluation ID: ${item.id}`);

    addText(
      `Date: ${
        item.created_at
          ? new Date(item.created_at).toLocaleString()
          : "—"
      }`
    );

    addSection("Dataset Question", item.dataset_question);
    addSection("Expected Answer", item.expected_answer);

    const scores = [
      ["Correctness", item.correctness_score],
      ["Relevance", item.relevance_score],
      ["Faithfulness", item.faithfulness_score],
      ["Completeness", item.completeness_score],
      ["Overall Score", item.overall_score],
    ];

    addSection(
      "Evaluation Scores",
      scores
        .map(([name, score]) => `${name}: ${formatScore(score)}`)
        .join("\n")
    );

    addSection("Generated AI Answer", item.generated_answer);
    addSection("AI Evaluation Reasoning", item.ai_reasoning);

    doc.save(`EvalGuardAI_Evaluation_${item.id}.pdf`);
  };

  // EVALUATION COMPARISON VIEW
  if (showComparison && comparisonEvaluations.length === 2) {
    const [first, second] = comparisonEvaluations;

    const comparisonMetrics = [
      {
        name: "Correctness",
        first: first.correctness_score,
        second: second.correctness_score,
      },
      {
        name: "Relevance",
        first: first.relevance_score,
        second: second.relevance_score,
      },
      {
        name: "Faithfulness",
        first: first.faithfulness_score,
        second: second.faithfulness_score,
      },
      {
        name: "Completeness",
        first: first.completeness_score,
        second: second.completeness_score,
      },
      {
        name: "Overall Score",
        first: first.overall_score,
        second: second.overall_score,
      },
    ];

    return (
      <div className="content-card">
        <div className="page-heading">
          <div>
            <h2>Compare Evaluations</h2>
            <p>Compare the performance of two AI evaluations.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={() => setShowComparison(false)}
          >
            <ArrowLeft size={16} />
            Back to History
          </button>
        </div>

        <div className="answer-comparison-grid">
          {[first, second].map((item) => (
            <div className="reasoning-section" key={item.id}>
              <h3>Evaluation #{item.id}</h3>

              <p>
                <strong>Dataset:</strong>{" "}
                {item.dataset_question || item.dataset || "—"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : "—"}
              </p>

              <h3 style={{ marginTop: "18px" }}>Overall Score</h3>

              <h2 className={getScoreClass(item.overall_score)}>
                {formatScore(item.overall_score)}
              </h2>

              <button
                className="refresh-btn"
                onClick={() => {
                  setShowComparison(false);
                  setSelectedEvaluation(item);
                }}
              >
                View Full Details
              </button>
            </div>
          ))}
        </div>

        <div className="reasoning-section">
          <h3>Score-by-Score Comparison</h3>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Evaluation #{first.id}</th>
                  <th>Evaluation #{second.id}</th>
                  <th>Difference</th>
                </tr>
              </thead>

              <tbody>
                {comparisonMetrics.map((metric) => {
                  const firstScore =
                    metric.first == null ? null : Number(metric.first);

                  const secondScore =
                    metric.second == null ? null : Number(metric.second);

                  const difference =
                    firstScore == null || secondScore == null
                      ? null
                      : secondScore - firstScore;

                  return (
                    <tr key={metric.name}>
                      <td>{metric.name}</td>

                      <td className={getScoreClass(firstScore)}>
                        {formatScore(firstScore)}
                      </td>

                      <td className={getScoreClass(secondScore)}>
                        {formatScore(secondScore)}
                      </td>

                      <td>
                        {difference == null
                          ? "—"
                          : `${difference > 0 ? "+" : ""}${difference.toFixed(2)}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

<div style={{ marginTop: "25px" }}>
  <h3>Visual Score Comparison</h3>

  <ResponsiveContainer width="100%" height={350}>
    <BarChart
      data={comparisonMetrics.map((metric) => ({
        metric: metric.name,
        [`Evaluation ${first.id}`]:
          metric.first == null ? 0 : Number(metric.first),
        [`Evaluation ${second.id}`]:
          metric.second == null ? 0 : Number(metric.second),
      }))}
      margin={{ top: 20, right: 20, left: 5, bottom: 10 }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="metric" />
      <YAxis domain={[0, 100]} />
      <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
      <Legend />
      <Bar
        dataKey={`Evaluation ${first.id}`}
        fill="#6366f1"
        radius={[5, 5, 0, 0]}
      />
      <Bar
        dataKey={`Evaluation ${second.id}`}
        fill="#14b8a6"
        radius={[5, 5, 0, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
</div>

        </div>

        <div className="reasoning-section">
          <h3>Generated Answer Comparison</h3>

          <div className="answer-comparison-grid">
            <div className="answer-panel">
              <h3>Evaluation #{first.id}</h3>
              <div className="markdown-content">
                {first.generated_answer ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {first.generated_answer}
                  </ReactMarkdown>
                ) : (
                  "No generated answer available."
                )}
              </div>
            </div>

            <div className="answer-panel">
              <h3>Evaluation #{second.id}</h3>
              <div className="markdown-content">
                {second.generated_answer ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {second.generated_answer}
                  </ReactMarkdown>
                ) : (
                  "No generated answer available."
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // EVALUATION DETAILS VIEW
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
      ? `Focus on improving ${weakestMetric[0]}. Its current score is ${Number(
          weakestMetric[1]
        ).toFixed(2)}%.`
      : "Not enough evaluation data to generate insights.";

    return (
      <div className="content-card">
        <div className="page-heading">
          <div>
            <h2>Evaluation Details</h2>
            <p>Complete AI evaluation report</p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              className="refresh-btn"
              onClick={() => downloadEvaluationPDF(item)}
            >
              Download PDF
            </button>

            <button
              className="refresh-btn"
              onClick={() => setSelectedEvaluation(null)}
            >
              <ArrowLeft size={16} />
              Back to History
            </button>
          </div>
        </div>

        <div className="reasoning-section">
          <h3>Dataset Question</h3>
          <p>{item.dataset_question || "Question unavailable."}</p>
        </div>

        <div className="answer-comparison-grid">
          <div className="reasoning-section answer-panel">
            <h3>Expected Answer</h3>

            <div className="markdown-content">
              {item.expected_answer ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {item.expected_answer}
                </ReactMarkdown>
              ) : (
                "Expected answer unavailable."
              )}
            </div>
          </div>

          <div className="reasoning-section answer-panel">
            <h3>Generated AI Answer</h3>

            <div className="markdown-content">
              {item.generated_answer ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {item.generated_answer}
                </ReactMarkdown>
              ) : (
                "No generated answer available."
              )}
            </div>
          </div>
        </div>

        <div className="score-grid">
          {detailScores.map(([label, score]) => (
            <div className="score-card" key={label}>
              <span>{label}</span>

              <h3 className={getScoreClass(score)}>
                {formatScore(score)}
              </h3>

              {label === "Overall Score" && score != null && (
                <div className="overall-progress">
                  <div
                    className={`overall-progress-fill ${getScoreClass(score)}`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(score))
                      )}%`,
                    }}
                  />
                </div>
              )}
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
              <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />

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
                {strongestMetric[0]} — {formatScore(strongestMetric[1])}
              </p>
            </div>
          )}

          {weakestMetric && (
            <div className="insight-item">
              <strong>Needs Improvement</strong>
              <p>
                {weakestMetric[0]} — {formatScore(weakestMetric[1])}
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

  // EVALUATION HISTORY VIEW
  return (
    <div className="content-card">
      <div className="page-heading">
        <div>
          <h2>
            <BarChart3 size={21} /> Evaluation History
          </h2>
          <p>Review your AI-generated answer evaluations.</p>
        </div>

        <button className="refresh-btn" onClick={fetchEvaluations}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading && <p>Loading evaluations...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && evaluations.length === 0 && (
        <p>No evaluations found yet.</p>
      )}

      {!loading && !error && evaluations.length > 0 && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "15px",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <p>
              Selected: {selectedForComparison.length}/2 evaluations
            </p>

            <button
              className="refresh-btn"
              disabled={selectedForComparison.length !== 2}
              onClick={() => setShowComparison(true)}
            >
              Compare Evaluations
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>ID</th>
                  <th>Dataset</th>
                  <th>Correctness</th>
                  <th>Relevance</th>
                  <th>Faithfulness</th>
                  <th>Completeness</th>
                  <th>Overall</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {evaluations.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedEvaluation(item)}
                    style={{ cursor: "pointer" }}
                    title="Click to view evaluation details"
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedForComparison.includes(item.id)}
                        onChange={() => handleComparisonSelect(item)}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`Select evaluation ${item.id} for comparison`}
                      />
                    </td>

                    <td>{item.id}</td>
                    <td>{item.dataset}</td>
                    <td>{formatScore(item.correctness_score)}</td>
                    <td>{formatScore(item.relevance_score)}</td>
                    <td>{formatScore(item.faithfulness_score)}</td>
                    <td>{formatScore(item.completeness_score)}</td>

                    <td>
                      <span
                        className={`score-badge ${getScoreClass(
                          item.overall_score
                        )}`}
                      >
                        {formatScore(item.overall_score)}
                      </span>
                    </td>

                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Evaluations;
