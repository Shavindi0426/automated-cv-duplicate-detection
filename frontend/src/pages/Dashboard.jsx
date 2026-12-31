
import { useEffect, useState } from "react";

import {
  FileText,
  Users,
  CopyCheck,
  ShieldCheck,
  Clock3,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/StatCard";
import API from "../services/api";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch live dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/dashboard/stats");

      setStats(response.data);
    } catch (err) {
      console.error("Dashboard statistics error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard statistics. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Format numbers
  const formatNumber = (value) => {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return Number(value).toLocaleString();
  };

  // Recent detection results are still sample data.
  // They will be connected to persistent duplicate tracking later.
  const activities = [
    {
      name: "John Smith",
      file: "John_Smith_CV.pdf",
      similarity: "96%",
      status: "High similarity",
      color: "danger",
    },
    {
      name: "Sarah Williams",
      file: "Sarah_Williams_CV.docx",
      similarity: "84%",
      status: "Needs review",
      color: "warning",
    },
    {
      name: "Michael Brown",
      file: "Michael_Brown_CV.pdf",
      similarity: "23%",
      status: "Unique",
      color: "success",
    },
  ];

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
          <span>Loading dashboard statistics...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="upload-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            className="text-button"
            onClick={fetchDashboardStats}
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
              value={formatNumber(stats.total_cv_documents)}
              description="Documents stored in database"
              icon={FileText}
              color="blue"
            />

            <StatCard
              title="Total Candidates"
              value={formatNumber(stats.total_candidates)}
              description="Registered candidate profiles"
              icon={Users}
              color="purple"
            />

            <StatCard
              title="Potential Duplicates"
              value={
                stats.potential_duplicates === null
                  ? "N/A"
                  : formatNumber(stats.potential_duplicates)
              }
              description={
                stats.potential_duplicates === null
                  ? "Duplicate tracking not implemented yet"
                  : "Require HR review"
              }
              icon={CopyCheck}
              color="orange"
            />

            <StatCard
              title="Unique Candidates"
              value={formatNumber(stats.unique_candidates)}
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
                  <p>Illustrative detection records</p>
                </div>

                <button
                  type="button"
                  className="text-button"
                  disabled
                  title="Persistent duplicate tracking will be implemented next"
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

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
                    {activities.map((item, index) => (
                      <tr key={index}>
                        <td>{item.name}</td>

                        <td>{item.file}</td>

                        <td>
                          <strong>{item.similarity}</strong>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${item.color}`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                  {stats.potential_duplicates === null
                    ? "Not tracked"
                    : formatNumber(stats.potential_duplicates)}
                </strong>
              </div>

              <p className="summary-note">
                Statistics are retrieved from PostgreSQL.
                Duplicate tracking will be integrated separately.
              </p>

            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
