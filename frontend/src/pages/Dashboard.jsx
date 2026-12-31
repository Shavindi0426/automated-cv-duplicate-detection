
import { useEffect, useState } from "react";

import {
  FileText,
  Users,
  CopyCheck,
  ShieldCheck,
  Clock3,
  AlertCircle,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

import StatCard from "../components/StatCard";

import {
  getDashboardStats,
  getRecentDetections,
} from "../services/api";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentDetections, setRecentDetections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentError, setRecentError] = useState("");

  // Fetch dashboard statistics and recent detections
  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    setRecentError("");

    try {
      const [statsResult, detectionsResult] =
        await Promise.allSettled([
          getDashboardStats(),
          getRecentDetections(),
        ]);

      // Handle statistics response
      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value);
      } else {
        console.error(
          "Dashboard statistics error:",
          statsResult.reason
        );

        setError(
          statsResult.reason?.response?.data?.detail ||
          "Unable to load dashboard statistics."
        );
      }

      // Handle recent detections response
      if (detectionsResult.status === "fulfilled") {
        setRecentDetections(
          detectionsResult.value.results || []
        );
      } else {
        console.error(
          "Recent detection error:",
          detectionsResult.reason
        );

        setRecentError(
          detectionsResult.reason?.response?.data?.detail ||
          "Unable to load recent detection results."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Format numbers
  const formatNumber = (value) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return Number(value).toLocaleString();
  };

  // Format similarity percentage
  const formatSimilarity = (value) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return `${Number(value).toFixed(0)}%`;
  };

  // Format detection status
  const getStatusDetails = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return {
          label: "Confirmed duplicate",
          color: "danger",
        };

      case "potential_duplicate":
        return {
          label: "Potential duplicate",
          color: "warning",
        };

      case "cancelled":
        return {
          label: "Cancelled",
          color: "warning",
        };

      default:
        return {
          label: status || "Unknown",
          color: "success",
        };
    }
  };

  return (
    <div className="dashboard-content">

      {/* Dashboard Heading */}
      <div className="welcome-section">
        <div>
          <h1>Dashboard Overview</h1>

          <p>
            Welcome back! Here's what's happening
            with your candidate database.
          </p>
        </div>

        <span className="date-label">
          <Clock3 size={16} />
          Recruitment Workspace
        </span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="upload-error">
          <RefreshCw size={18} />
          <span>Loading dashboard data...</span>
        </div>
      )}

      {/* Statistics Error */}
      {error && (
        <div className="upload-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            className="text-button"
            onClick={fetchDashboardData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {!loading && stats && (
        <>
          <div className="stats-grid">

            <StatCard
              title="Total CVs Uploaded"
              value={formatNumber(
                stats.total_cv_documents
              )}
              description="Documents stored in database"
              icon={FileText}
              color="blue"
            />

            <StatCard
              title="Total Candidates"
              value={formatNumber(
                stats.total_candidates
              )}
              description="Registered candidate profiles"
              icon={Users}
              color="purple"
            />

            <StatCard
              title="Potential Duplicates"
              value={formatNumber(
                stats.potential_duplicates
              )}
              description="Recorded duplicate checks"
              icon={CopyCheck}
              color="orange"
            />

            <StatCard
              title="Unique Candidates"
              value={formatNumber(
                stats.unique_candidates
              )}
              description="Based on distinct email addresses"
              icon={ShieldCheck}
              color="green"
            />

          </div>

          {/* Dashboard Content */}
          <div className="dashboard-grid">

            {/* Recent Detection Results */}
            <div className="content-card activity-card">

              <div className="card-heading">
                <div>
                  <h3>Recent Detection Results</h3>

                  <p>
                    Latest records retrieved from PostgreSQL
                  </p>
                </div>

                <span className="date-label">
                  <CheckCircle size={15} />
                  Live records
                </span>
              </div>

              {/* Recent Detection Error */}
              {recentError && (
                <div className="upload-error">
                  <AlertCircle size={18} />
                  <span>{recentError}</span>
                </div>
              )}

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>CV Document</th>
                      <th>Similarity</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentDetections.length > 0 ? (
                      recentDetections.map((item) => {
                        const statusDetails =
                          getStatusDetails(item.status);

                        return (
                          <tr key={item.duplicate_check_id}>
                            <td>
                              {item.candidate_name || "Unknown"}
                            </td>

                            <td>{item.filename}</td>

                            <td>
                              <strong>
                                {formatSimilarity(
                                  item.similarity_score
                                )}
                              </strong>
                            </td>

                            <td>
                              <span
                                className={`status-badge ${statusDetails.color}`}
                              >
                                {statusDetails.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="4">
                          <div className="empty-files">
                            <FileText size={30} />

                            <p>
                              No duplicate detection records found.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="recent-results-footer">
                Showing {recentDetections.length} detection
                record(s).
              </div>

            </div>

            {/* Detection Summary */}
            <div className="content-card summary-card">

              <h3>Detection Summary</h3>

              <p>Live candidate statistics</p>

              <div className="summary-number">
                <strong>
                  {formatNumber(stats.total_candidates)}
                </strong>

                <span>Total candidate records</span>
              </div>

              <div className="summary-item">
                <span>
                  <i className="dot green-dot"></i>
                  Unique email profiles
                </span>

                <strong>
                  {formatNumber(stats.unique_candidates)}
                </strong>
              </div>

              <div className="summary-item">
                <span>
                  <i className="dot orange-dot"></i>
                  Potential duplicates
                </span>

                <strong>
                  {formatNumber(stats.potential_duplicates)}
                </strong>
              </div>

              <p className="summary-note">
                Statistics and recent detection records
                are retrieved from the PostgreSQL database.
              </p>

            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
