
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  UploadCloud,
  GitCompareArrows,
  Users,
  FileBarChart,
  BriefcaseBusiness,
  Settings,
  ScanSearch
} from "lucide-react";

const Sidebar = () => {
  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <ScanSearch size={25} />
        </div>

        <div>
          <h2>CV Guard</h2>
          <span>Recruitment Intelligence</span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="nav-section">

        <p className="nav-label">MAIN MENU</p>

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/upload"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <UploadCloud size={19} />
          <span>Upload CVs</span>
        </NavLink>

        <NavLink
          to="/duplicates"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <GitCompareArrows size={19} />
          <span>Duplicate Results</span>
        </NavLink>

        <NavLink
          to="/candidates"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <Users size={19} />
          <span>Candidates</span>
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <FileBarChart size={19} />
          <span>Reports</span>
        </NavLink>

      </div>

      {/* Sidebar Bottom */}
      <div className="sidebar-bottom">

        <div className="sidebar-help">
          <BriefcaseBusiness size={22} />

          <div>
            <strong>HR Workspace</strong>
            <span>CV Management System</span>
          </div>
        </div>

        {/* Functional Settings Navigation */}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            isActive
              ? "sidebar-settings active"
              : "sidebar-settings"
          }
        >
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>

      </div>

    </aside>
  );
};

export default Sidebar;
