
import { Bell, Search, UserCircle } from "lucide-react";

const Header = () => {
  return (
    <header className="header">
      <div>
        <h2>CV Guard – Recruitment Management System</h2>
        <p>
          Monitor your CV processing and duplicate detection activities.
        </p>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search candidates..."
          />
        </div>

        <button
          className="notification-btn"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="user-profile">
          <UserCircle size={34} />
          <div>
            <strong>HR Admin</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
