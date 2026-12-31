
import { useEffect, useMemo, useState } from "react";

import {
  Users,
  Search,
  Mail,
  Phone,
  GraduationCap,
  BriefcaseBusiness,
  Code,
  RefreshCw,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  UserRound,
} from "lucide-react";

import API from "../services/api";

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  // Retrieve candidates from PostgreSQL
  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/candidates");

      setCandidates(response.data.candidates || []);
    } catch (err) {
      console.error("Candidate retrieval error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to retrieve candidates. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Filter candidates
  const filteredCandidates = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) {
      return candidates;
    }

    return candidates.filter((candidate) =>
      [
        candidate.full_name,
        candidate.email,
        candidate.phone,
        String(candidate.id),
      ]
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(search)
        )
    );
  }, [candidates, searchTerm]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="candidates-page">

      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h1>Candidate Management</h1>
          <p>
            View and manage candidate profiles extracted
            from uploaded CV documents.
          </p>
        </div>

        <button
          type="button"
          className="browse-btn"
          onClick={fetchCandidates}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Candidates
        </button>
      </div>

      {/* Candidate Summary */}
      <div className="stats-grid">
        <div className="content-card">
          <div className="stat-card-top">
            <div>
              <p>Total Candidates</p>
              <h2>{candidates.length}</h2>
            </div>

            <div className="stat-icon blue">
              <Users size={23} />
            </div>
          </div>

          <span className="stat-description">
            Candidate profiles in PostgreSQL
          </span>
        </div>
      </div>

      {/* Search Section */}
      <div className="content-card candidates-list-card">

        <div className="card-heading">
          <div>
            <h3>Registered Candidates</h3>
            <p>
              Candidate information retrieved from PostgreSQL.
            </p>
          </div>
        </div>

        <div className="candidate-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by candidate name, email, phone or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="candidate-message">
            <RefreshCw size={20} />
            <span>Loading candidate records...</span>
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
              onClick={fetchCandidates}
            >
              Retry
            </button>
          </div>
        )}

        {/* Candidate List */}
        {!loading && !error && (
          <>
            {filteredCandidates.length === 0 ? (
              <div className="empty-files">
                <Users size={38} />

                <p>
                  {candidates.length === 0
                    ? "No candidate records found."
                    : "No candidates match your search."}
                </p>
              </div>
            ) : (
              <div className="candidate-list">

                {filteredCandidates.map((candidate) => {
                  const isExpanded =
                    expandedId === candidate.id;

                  return (
                    <div
                      className="candidate-card"
                      key={candidate.id}
                    >

                      {/* Candidate Basic Information */}
                      <div className="candidate-card-header">

                        <div className="candidate-profile">
                          <div className="candidate-avatar">
                            <UserRound size={25} />
                          </div>

                          <div>
                            <h3>
                              {candidate.full_name || "Unknown Candidate"}
                            </h3>

                            <span>
                              Candidate ID: {candidate.id}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="candidate-expand-btn"
                          onClick={() =>
                            setExpandedId(
                              isExpanded ? null : candidate.id
                            )
                          }
                        >
                          {isExpanded ? (
                            <>
                              Hide Details
                              <ChevronUp size={17} />
                            </>
                          ) : (
                            <>
                              View Details
                              <ChevronDown size={17} />
                            </>
                          )}
                        </button>

                      </div>

                      {/* Contact Information */}
                      <div className="candidate-contact">

                        <div>
                          <Mail size={17} />
                          <span>
                            {candidate.email || "Email not available"}
                          </span>
                        </div>

                        <div>
                          <Phone size={17} />
                          <span>
                            {candidate.phone || "Phone not available"}
                          </span>
                        </div>

                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="candidate-extra-details">

                          <div className="candidate-detail-section">
                            <h4>
                              <GraduationCap size={19} />
                              Education
                            </h4>

                            <p>
                              {candidate.education ||
                                "Education information not available."}
                            </p>
                          </div>

                          <div className="candidate-detail-section">
                            <h4>
                              <BriefcaseBusiness size={19} />
                              Work Experience
                            </h4>

                            <p>
                              {candidate.work_experience ||
                                "Work experience information not available."}
                            </p>
                          </div>

                          <div className="candidate-detail-section">
                            <h4>
                              <Code size={19} />
                              Technical Skills
                            </h4>

                            <div className="candidate-skills">
                              {candidate.skills
                                ? candidate.skills
                                    .split(",")
                                    .map((skill, index) => (
                                      <span key={`${candidate.id}-${index}`}>
                                        {skill.trim()}
                                      </span>
                                    ))
                                : "Skills information not available."}
                            </div>
                          </div>

                          <div className="candidate-created-date">
                            Registered: {formatDate(candidate.created_at)}
                          </div>

                        </div>
                      )}

                    </div>
                  );
                })}

              </div>
            )}

            <p className="candidate-count">
              Showing {filteredCandidates.length} of{" "}
              {candidates.length} candidate records.
            </p>
          </>
        )}

      </div>

    </div>
  );
};

export default Candidates;
