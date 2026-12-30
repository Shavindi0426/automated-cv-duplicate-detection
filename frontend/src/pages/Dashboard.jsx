
import {
  FileText,
  Users,
  CopyCheck,
  ShieldCheck,
  Clock3,
  ArrowUpRight
} from "lucide-react";

import StatCard from "../components/StatCard";

const Dashboard = () => {
  const activities = [
    {
      name: "John Smith",
      file: "John_Smith_CV.pdf",
      similarity: "96%",
      status: "High similarity",
      color: "danger"
    },
    {
      name: "Sarah Williams",
      file: "Sarah_Williams_CV.docx",
      similarity: "84%",
      status: "Needs review",
      color: "warning"
    },
    {
      name: "Michael Brown",
      file: "Michael_Brown_CV.pdf",
      similarity: "23%",
      status: "Unique",
      color: "success"
    }
  ];

  return (
    <div className="dashboard-content">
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

      <div className="stats-grid">
        <StatCard
          title="Total CVs Uploaded"
          value="1,248"
          description="Documents processed"
          icon={FileText}
          color="blue"
        />

        <StatCard
          title="Total Candidates"
          value="1,105"
          description="Candidate profiles"
          icon={Users}
          color="purple"
        />

        <StatCard
          title="Potential Duplicates"
          value="86"
          description="Require HR review"
          icon={CopyCheck}
          color="orange"
        />

        <StatCard
          title="Unique Candidates"
          value="1,019"
          description="No duplicate flag"
          icon={ShieldCheck}
          color="green"
        />
      </div>

      <div className="dashboard-grid">
        <div className="content-card activity-card">
          <div className="card-heading">
            <div>
              <h3>Recent Detection Results</h3>
              <p>Latest CV similarity comparisons</p>
            </div>

            <button className="text-button">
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
                      <span className={`status-badge ${item.color}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="content-card summary-card">
          <h3>Detection Summary</h3>
          <p>Illustrative candidate distribution</p>

          <div className="summary-number">
            <strong>1,105</strong>
            <span>Total profiles</span>
          </div>

          <div className="summary-item">
            <span><i className="dot green-dot"></i>Unique profiles</span>
            <strong>1,019</strong>
          </div>

          <div className="summary-item">
            <span><i className="dot orange-dot"></i>Potential duplicates</span>
            <strong>86</strong>
          </div>

          <div className="summary-bar">
            <div className="summary-unique"></div>
            <div className="summary-duplicate"></div>
          </div>

          <p className="summary-note">
            Sample dashboard data. Live statistics will be
            connected to PostgreSQL later.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
