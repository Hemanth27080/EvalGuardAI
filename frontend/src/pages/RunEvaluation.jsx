import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Play,
  BrainCircuit,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";

function RunEvaluation() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState("");
  const [loadingDatasets, setLoadingDatasets] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchDatasets = async () => {
      try {
        const response = await api.get("datasets/");
        const data = response.data;
        const records = Array.isArray(data)
          ? data
          : data.results || [];

        setDatasets(records);

        if (records.length > 0) {
          setSelectedDataset(String(records[0].id));
        }
      } catch (err) {
        setError("Unable to load datasets.");
      } finally {
        setLoadingDatasets(false);
      }
    };

    fetchDatasets();
  }, []);

  const handleRunEvaluation = async () => {
    if (!selectedDataset) {
      setError("Please select a dataset.");
      return;
    }

    setRunning(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post("run-evaluation/", {
        dataset: Number(selectedDataset),
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Evaluation failed. Please try again."
      );
    } finally {
      setRunning(false);
    }
  };
  const getScoreColor = (score) => {
  const value = Number(score);

  if (value >= 80) return "#22c55e";
  if (value >= 60) return "#f59e0b";
  return "#ef4444";
};

  const scoreItems = result
    ? [
        ["Correctness", result.correctness_score],
        ["Relevance", result.relevance_score],
        ["Faithfulness", result.faithfulness_score],
        ["Completeness", result.completeness_score],
        ["Overall Score", result.overall_score],
      ]
    : [];

  return (
    <div className="evaluation-page">
      <div className="content-card">
        <div className="page-heading">
          <div>
            <h2>
              <BrainCircuit size={22} />
              Run New Evaluation
            </h2>
            <p>
              Generate and evaluate AI answers using Llama 3.2.
            </p>
          </div>
        </div>

        <div className="run-form">
          <label htmlFor="dataset-select">
            Select Evaluation Dataset
          </label>

          <select
            id="dataset-select"
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
            disabled={loadingDatasets || running}
          >
            {loadingDatasets && <option>Loading datasets...</option>}

            {!loadingDatasets && datasets.length === 0 && (
              <option value="">No datasets available</option>
            )}

            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>
                Dataset #{dataset.id} — {dataset.question}
              </option>
            ))}
          </select>

          <button
            className="run-btn"
            onClick={handleRunEvaluation}
            disabled={running || loadingDatasets || !selectedDataset}
          >
            {running ? (
              <>
                <LoaderCircle size={18} className="spin" />
                Evaluating with AI...
              </>
            ) : (
              <>
                <Play size={18} />
                Run Evaluation
              </>
            )}
          </button>
        </div>

        {running && (
          <p className="loading-message">
            Ollama is generating an answer and evaluating its quality.
            This may take a little while.
          </p>
        )}

        {error && <p className="error">{error}</p>}
      </div>

      {result && (
        <div className="content-card result-card">
          <h2>
            <CheckCircle size={22} color="#22c55e" />
            Evaluation Completed
          </h2>

          <p className="result-id">
            Evaluation ID: {result.id}
          </p>

          <div className="answer-section">
          <h3>Generated Answer</h3>

          <div className="markdown-content">
           <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {result.generated_answer}
            </ReactMarkdown>
            </div>
            </div>

          <div className="score-grid">
  {scoreItems.map(([label, score]) => (
    <div
      className={`score-card ${
        label === "Overall Score" ? "overall-score-card" : ""
      }`}
      key={label}
    >
      <span>{label}</span>

      <h3 style={{ color: getScoreColor(score) }}>
        {Number(score).toFixed(2)}%
      </h3>

      <div className="score-progress">
        <div
          className="score-progress-fill"
          style={{
            width: `${Math.min(100, Math.max(0, Number(score) || 0))}%`,
            backgroundColor: getScoreColor(score),
          }}
        />
      </div>
    </div>
  ))}
</div>

          <div className="reasoning-section">
            <h3>AI Evaluation Reasoning</h3>
            <p>
              {result.ai_reasoning || "No reasoning provided."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}


export default RunEvaluation;
