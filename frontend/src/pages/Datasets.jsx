
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Database,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  Search
} from "lucide-react";

function Datasets({ onViewDetails }) {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingDataset, setEditingDataset] = useState(null);
  const [question, setQuestion] = useState("");
  const [expectedAnswer, setExpectedAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const fetchDatasets = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("datasets/");
      const data = response.data;

      setDatasets(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      console.error("Dataset loading error:", err);
      setError("Unable to load datasets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadInitialDatasets = async () => {
      try {
        const response = await api.get("datasets/");
        const data = response.data;

        if (!cancelled) {
          setDatasets(
            Array.isArray(data) ? data : data.results || []
          );
        }
      } catch (err) {
        console.error("Dataset loading error:", err);

        if (!cancelled) {
          setError("Unable to load datasets.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadInitialDatasets();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreateDataset = async (e) => {
    e.preventDefault();

    setFormError("");

    if (!question.trim() || !expectedAnswer.trim()) {
      setFormError("Both question and expected answer are required.");
      return;
    }

    setSaving(true);

    try {
      if (editingDataset) {
        await api.put(`datasets/${editingDataset.id}/`, {
          question: question.trim(),
          expected_answer: expectedAnswer.trim(),
        });
      } else {
        await api.post("datasets/create/", {
          question: question.trim(),
          expected_answer: expectedAnswer.trim(),
        });
      }

      setQuestion("");
      setExpectedAnswer("");
      setEditingDataset(null);
      setShowForm(false);

      await fetchDatasets();
    } catch (err) {
      console.error("Dataset save error:", err);

      setFormError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to save dataset."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDataset = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this dataset?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`datasets/${id}/`);
      await fetchDatasets();
    } catch (err) {
      console.error("Dataset deletion error:", err);
      alert("Unable to delete dataset.");
    }
  };

  const filteredDatasets = datasets.filter((dataset) =>
    dataset.question
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

  const totalPages = Math.ceil(
    filteredDatasets.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedDatasets = filteredDatasets.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="content-card">
      <div className="page-heading">
        <div>
          <h2><Database size={21} /> My Datasets</h2>
          <p>Manage your AI evaluation datasets.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="refresh-btn"
            onClick={() => {
              setShowForm(!showForm);
              setFormError("");
            }}
          >
            <Plus size={16} /> Add Dataset
          </button>

          <button className="refresh-btn" onClick={fetchDatasets}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreateDataset} className="dataset-form">
          <div className="page-heading">
            <h3>
              {editingDataset ? "Edit Dataset" : "Create New Dataset"}
            </h3>

            <button
              type="button"
              className="refresh-btn"
              onClick={() => {
                setShowForm(false);
                setFormError("");
                setQuestion("");
                setExpectedAnswer("");
                setEditingDataset(null);
              }}
            >
              <X size={16} /> Close
            </button>
          </div>

          <div className="form-group">
            <label>Dataset Question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter your question..."
              rows={3}
              required
            />
          </div>

          <div className="form-group">
            <label>Expected Answer</label>
            <textarea
              value={expectedAnswer}
              onChange={(e) => setExpectedAnswer(e.target.value)}
              placeholder="Enter the expected answer..."
              rows={4}
              required
            />
          </div>

          {formError && (
            <p className="error">{formError}</p>
          )}

          <button
            type="submit"
            className="refresh-btn"
            disabled={saving}
          >
            <Plus size={16} />
            {saving
              ? "Saving..."
              : editingDataset
                ? "Update Dataset"
                : "Create Dataset"}
          </button>
        </form>
      )}

      <div className="dataset-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search datasets by question..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {loading && <p>Loading datasets...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && datasets.length === 0 && (
        <p>No datasets found. Create your first dataset!</p>
      )}

      {!loading && filteredDatasets.length === 0 &&
        datasets.length > 0 && (
          <p>No matching datasets found.</p>
        )}

      {!loading && !error && filteredDatasets.length > 0 && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Question</th>
                <th>Expected Answer</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedDatasets.map((dataset) => (
                <tr key={dataset.id}>
                  <td>
                    {datasets.findIndex(
                      (item) => item.id === dataset.id
                    ) + 1}
                  </td>

                  <td>{dataset.question}</td>
                  <td>{dataset.expected_answer}</td>

                  <td>
                    {dataset.created_at
                      ? new Date(
                          dataset.created_at
                        ).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <button
                      className="refresh-btn"
                      onClick={() => {
                        setEditingDataset(dataset);
                        setQuestion(dataset.question);
                        setExpectedAnswer(dataset.expected_answer);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    <button
                      className="refresh-btn"
                      onClick={() => handleDeleteDataset(dataset.id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>

                    <button
                      className="refresh-btn"
                      onClick={() => onViewDetails(dataset.id)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filteredDatasets.length > 0 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Datasets;
