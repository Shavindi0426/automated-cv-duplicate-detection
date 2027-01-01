
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import UploadCV from "./pages/UploadCV";
import DuplicateResults from "./pages/DuplicateResults";
import Candidates from "./pages/Candidates";
import Reports from "./pages/Reports";
import { Navigate } from "react-router-dom";
import SettingsPage from "./pages/Settings";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Header />

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadCV />} />
            <Route path="/duplicates" element={<DuplicateResults />} />
            <Route path="/candidates" element={<Candidates />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/settings" element={<SettingsPage />}/>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
