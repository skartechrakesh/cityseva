import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "../App";
import ReportIssuePage from "../features/citizen/ReportIssuePage";
import AuthorityDashboardPage from "../features/authority/AuthorityDashboardPage";
import AuthorityLoginPage from "../features/authority/AuthorityLoginPage";
import TrackComplaintPage from "../features/public/TrackComplaintPage";
import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App view="landing" />} />
        <Route path="/track" element={<TrackComplaintPage />} />
        <Route path="/citizen" element={<ReportIssuePage />} />
        <Route path="/authority/login" element={<AuthorityLoginPage />} />
        <Route
          path="/authority"
          element={
            <ProtectedRoute>
              <AuthorityDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}