
import { useEffect, useMemo, useState } from "react";

import {
  FileBarChart,
  Users,
  FileText,
  CopyCheck,
  ShieldCheck,
  RefreshCw,
  Download,
  AlertCircle,
  Search,
} from "lucide-react";

import API from "../services/api";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch report data from PostgreSQL
  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, detectionResponse] =
        await Promise.all([
          API.get("/dashboard/stats"),
          API.get("/dashboard/recent-detections"),
        ]);

      setStats(statsResponse.data);
      setDetections(detectionResponse.data.results || []);

    } catch (err) {
      console.error("Report loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load report information. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // Filter detection records
  const filteredDetections = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return detections.filter((item) => {
      const matchesSearch = [
        item.candidate_name,
        item.filename,
        String(item.candidate_id ?? ""),
        String(item.document_id ?? ""),
      ]
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(search)
        );

      const matchesStatus =
        statusFilter === "all" ||
        item.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [detections, searchTerm, statusFilter]);

  // Export detection history as CSV
  const exportCSV = () => {
    const headers = [
      "Candidate Name",
      "CV Document",
      "Similarity Score",
      "Status",
      "Candidate ID",
      "Document ID",
      "Date",
    ];

    const rows = filteredDetections.map((item) => [
      item.candidate_name || "",
      item.filename || "",
      `${item.similarity_score ?? 0}%`,
      item.status || "",
      item.candidate_id ?? "",
      item.document_id ?? "",
      item.created_at
        ? new Date(item.created_at).toLocaleString()
        : "",
    ]);

    const escapeCSV = (value) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "cv_detection_report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return Number(value).toLocaleString();
  };

  const formatDate = (value) => {
    if (!value) return "N/A";

    return new Date(value).toLocaleString();
  };

  const getStatusLabel = (status) => {
    return (status || "Unknown")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="reports-page">

      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h1>Detection Reports</h1>
          <p>
            Review recruitment statistics and duplicate detection history.
          </p>
        </div>

        <div className="report-actions">
          <button
            type="button"
            className="report-refresh-btn"
            onClick={fetchReportData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="report-export-btn"
            onClick={exportCSV}
            disabled={loading || filteredDetections.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="candidate-message">
          <RefreshCw size={20} />
          Loading report information...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="upload-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            className="text-button"
            onClick={fetchReportData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Report Content */}
      {!loading && !error && stats && (
        <>

          {/* Statistics */}
          <div className="stats-grid">

            <div className="content-card report-stat-card">
              <FileText size={24} color="#2563eb" />
              <p>Total CV Documents</p>
              <h2>{formatNumber(stats.total_cv_documents)}</h2>
            </div>

            <div className="content-card report-stat-card">
              <Users size={24} color="#7c3aed" />
              <p>Total Candidates</p>
              <h2>{formatNumber(stats.total_candidates)}</h2>
            </div>

            <div className="content-card report-stat-card">
              <CopyCheck size={24} color="#d97706" />
              <p>Potential Duplicates</p>
              <h2>{formatNumber(stats.potential_duplicates)}</h2>
            </div>

            <div className="content-card report-stat-card">
              <ShieldCheck size={24} color="#16a34a" />
              <p>Unique Candidates</p>
              <h2>{formatNumber(stats.unique_candidates)}</h2>
            </div>

          </div>

          {/* Report Summary */}
          <div className="content-card report-summary-card">

            <div className="card-heading">
              <div>
                <h3>
                  <FileBarChart size={19} />
                  Detection Report Summary
                </h3>

                <p>Current database statistics</p>
              </div>
            </div>

            <div className="report-summary-grid">

              <div>
                <span>Total Detection Records</span>
                <strong>{detections.length}</strong>
              </div>

              <div>
                <span>Confirmed Duplicates</span>
                <strong>
                  {
                    detections.filter(
                      (item) => item.status === "confirmed"
                    ).length
                  }
                </strong>
              </div>

              <div>
                <span>Pending Reviews</span>
                <strong>
                  {
                    detections.filter(
                      (item) => item.status === "pending"
                    ).length
                  }
                </strong>
              </div>

            </div>

          </div>

          {/* Detection History */}
          <div className="content-card report-history-card">

            <div className="card-heading">
              <div>
                <h3>Detection History</h3>
                <p>
                  Duplicate detection records retrieved from PostgreSQL.
                </p>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="report-filters">

              <div className="candidate-search">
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
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>

            </div>

            {/* Detection Table */}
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
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDetections.map((item, index) => (
                    <tr key={item.duplicate_check_id || index}>

                      <td>
                        <strong>
                          {item.candidate_name || "Unknown"}
                        </strong>
                      </td>

                      <td>{item.filename || "N/A"}</td>

                      <td>
                        <strong>
                          {item.similarity_score ?? 0}%
                        </strong>
                      </td>

                      <td>
                        <span className="status-badge danger">
                          {getStatusLabel(item.status)}
                        </span>
                      </td>

                      <td>{item.candidate_id ?? "N/A"}</td>

                      <td>{item.document_id ?? "N/A"}</td>

                      <td>{formatDate(item.created_at)}</td>

                    </tr>
                  ))}
                </tbody>
              </table>

            </div>

            {filteredDetections.length === 0 && (
              <div className="empty-files">
                <FileBarChart size={35} />
                <p>No matching detection records found.</p>
              </div>
            )}

            <p className="candidate-count">
              Showing {filteredDetections.length} of{" "}
              {detections.length} detection records.
            </p>

          </div>

        </>
      )}

    </div>
  );
};

export default Reports;
