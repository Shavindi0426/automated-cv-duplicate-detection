
import { useEffect, useState } from "react";

import {
  Search,
  CopyCheck,
  AlertCircle,
  RefreshCw,
  FileText,
  User,
  CalendarDays,
  CheckCircle,
} from "lucide-react";

import { getRecentDetections } from "../services/api";

const DuplicateResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch persistent duplicate detection records
  const fetchResults = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRecentDetections();

      setResults(response.results || []);
    } catch (err) {
      console.error("Duplicate results error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load duplicate detection results."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  // Format similarity percentage
  const formatSimilarity = (value) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return `${Number(value).toFixed(0)}%`;
  };

  // Format status for display
  const getStatusDetails = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return {
          label: "Confirmed Duplicate",
          className: "danger",
        };

      case "potential_duplicate":
        return {
          label: "Potential Duplicate",
          className: "warning",
        };

      case "cancelled":
        return {
          label: "Cancelled",
          className: "warning",
        };

      default:
        return {
          label: status || "Unknown",
          className: "success",
        };
    }
  };

  // Search and filter records
  const filteredResults = results.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (item.candidate_name || "").toLowerCase().includes(search) ||
      (item.filename || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      item.status?.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Summary counts
  const confirmedCount = results.filter(
    (item) => item.status?.toLowerCase() === "confirmed"
  ).length;

  const pendingCount = results.filter(
    (item) => item.status?.toLowerCase() === "potential_duplicate"
  ).length;

  return (
    <div className="duplicate-results-page">

      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h1>Duplicate Detection Results</h1>

          <p>
            Review detected duplicate CVs and matching candidate profiles.
          </p>
        </div>

        <button
          type="button"
          className="browse-btn"
          onClick={fetchResults}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh Results
        </button>
      </div>

      {/* Summary Cards */}
      {!loading && !error && (
        <div className="stats-grid">

          <div className="content-card">
            <CopyCheck size={24} />
            <p>Total Detection Records</p>
            <h2>{results.length}</h2>
          </div>

          <div className="content-card">
            <CheckCircle size={24} color="#16a34a" />
            <p>Confirmed Duplicates</p>
            <h2>{confirmedCount}</h2>
          </div>

          <div className="content-card">
            <AlertCircle size={24} color="#d97706" />
            <p>Pending Reviews</p>
            <h2>{pendingCount}</h2>
          </div>

        </div>
      )}

      {/* Search and Filter */}
      <div className="content-card duplicate-filter-card">

        <div>
          <h3>Detection History</h3>
          <p>Records retrieved from the PostgreSQL database.</p>
        </div>

        <div className="duplicate-filter-controls">

          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search candidate or CV filename..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="potential_duplicate">
              Potential Duplicate
            </option>
            <option value="cancelled">Cancelled</option>
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="empty-files">
            <RefreshCw size={28} />
            <p>Loading duplicate detection records...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="upload-error">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button
              type="button"
              className="text-button"
              onClick={fetchResults}
            >
              Retry
            </button>
          </div>
        )}

        {/* Results Table */}
        {!loading && !error && (
          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>CV Document</th>
                  <th>Similarity</th>
                  <th>Status</th>
                  <th>Candidate ID</th>
                  <th>Document ID</th>
                </tr>
              </thead>

              <tbody>
                {filteredResults.length > 0 ? (
                  filteredResults.map((item) => {
                    const status = getStatusDetails(item.status);

                    return (
                      <tr key={item.duplicate_check_id}>

                        <td>
                          <div className="duplicate-candidate">
                            <User size={18} />
                            <strong>
                              {item.candidate_name || "Unknown"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <div className="duplicate-file">
                            <FileText size={18} />
                            <span>{item.filename || "Unknown file"}</span>
                          </div>
                        </td>

                        <td>
                          <strong>
                            {formatSimilarity(item.similarity_score)}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td>{item.candidate_id ?? "N/A"}</td>

                        <td>{item.document_id ?? "N/A"}</td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="empty-files">
                        <FileText size={35} />

                        <p>
                          {results.length === 0
                            ? "No duplicate detection records available."
                            : "No matching records found."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}

        {!loading && !error && (
          <p className="duplicate-results-footer">
            Showing {filteredResults.length} of {results.length} detection records.
          </p>
        )}

      </div>

    </div>
  );
};

export default DuplicateResults;
