
import {
  Settings,
  ShieldCheck,
  FileText,
  Database,
  Info,
  CheckCircle
} from "lucide-react";

const SettingsPage = () => {
  return (
    <div className="settings-page">

      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h1>Application Settings</h1>

          <p>
            View application configuration and system information.
          </p>
        </div>
      </div>

      {/* General Information */}
      <div className="content-card settings-card">

        <div className="card-heading">
          <div>
            <h3>
              <Settings size={20} />
              General Information
            </h3>

            <p>Basic information about CV Guard.</p>
          </div>
        </div>

        <div className="settings-list">

          <div className="settings-item">
            <div>
              <strong>Application Name</strong>
              <p>CV Guard</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Application Type</strong>
              <p>Recruitment Management System</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Application Version</strong>
              <p>1.1.0</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Administrator</strong>
              <p>HR Admin</p>
            </div>
          </div>

        </div>

      </div>

      {/* CV Upload Settings */}
      <div className="content-card settings-card">

        <div className="card-heading">
          <div>
            <h3>
              <FileText size={20} />
              CV Upload Configuration
            </h3>

            <p>Supported file formats and upload limitations.</p>
          </div>
        </div>

        <div className="settings-list">

          <div className="settings-item">
            <div>
              <strong>Supported File Formats</strong>
              <p>PDF and DOCX</p>
            </div>

            <span className="settings-value">
              PDF / DOCX
            </span>
          </div>

          <div className="settings-item">
            <div>
              <strong>Maximum File Size</strong>
              <p>Maximum allowed size per CV document.</p>
            </div>

            <span className="settings-value">
              10 MB
            </span>
          </div>

          <div className="settings-item">
            <div>
              <strong>Multiple CV Upload</strong>
              <p>Supports checking multiple CV files.</p>
            </div>

            <span className="settings-status">
              <CheckCircle size={15} />
              Supported
            </span>
          </div>

        </div>

      </div>

      {/* Duplicate Detection Settings */}
      <div className="content-card settings-card">

        <div className="card-heading">
          <div>
            <h3>
              <ShieldCheck size={20} />
              Duplicate Detection
            </h3>

            <p>Information about the duplicate detection process.</p>
          </div>
        </div>

        <div className="settings-list">

          <div className="settings-item">
            <div>
              <strong>Detection Method</strong>
              <p>Text similarity using TF-IDF and Cosine Similarity.</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Similarity Threshold</strong>
              <p>Default duplicate detection threshold.</p>
            </div>

            <span className="settings-value">
              80%
            </span>
          </div>

          <div className="settings-item">
            <div>
              <strong>Duplicate Review</strong>
              <p>Potential duplicates are reviewed before confirmation.</p>
            </div>

            <span className="settings-status">
              <CheckCircle size={15} />
              Enabled
            </span>
          </div>

        </div>

      </div>

      {/* Database Information */}
      <div className="content-card settings-card">

        <div className="card-heading">
          <div>
            <h3>
              <Database size={20} />
              Database Information
            </h3>

            <p>Application data storage information.</p>
          </div>
        </div>

        <div className="settings-list">

          <div className="settings-item">
            <div>
              <strong>Database</strong>
              <p>PostgreSQL</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Backend Framework</strong>
              <p>FastAPI</p>
            </div>
          </div>

          <div className="settings-item">
            <div>
              <strong>Frontend Framework</strong>
              <p>React.js</p>
            </div>
          </div>

        </div>

      </div>

      {/* Information Notice */}
      <div className="settings-info">
        <Info size={20} />

        <div>
          <strong>Application Information</strong>

          <p>
            These settings display the current application
            configuration. They are informational and do not
            modify the backend configuration.
          </p>
        </div>
      </div>

    </div>
  );
};

export default SettingsPage;
