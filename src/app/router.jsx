import {useEffect} from "react";
import { App as Device } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "../App";
import PublicMapPage from "../features/public/PublicMapPage";
import PrivacyPage from "../features/public/PrivacyPage";
import ReportIssuePage from "../features/citizen/ReportIssuePage";
import AuthorityOverviewPage from "../features/authority/AuthorityOverviewPage";
import AuthorityQueuePage from "../features/authority/AuthorityQueuePage";
import AuthorityLoginPage from "../features/authority/AuthorityLoginPage";
import StaffProfilePage from "../features/authority/StaffProfilePage";
import TrackComplaintPage from "../features/public/TrackComplaintPage";
import ProtectedRoute from "../components/ui/ProtectedRoute";

export default function AppRouter() {
  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;
    const listener = Device.addListener("backButton", () => {
      if (!window.dispatchEvent(new Event("city-back", {cancelable:true}))) return;
      if (window.history.state?.idx > 0) window.history.back();
      else if (location.hash && location.hash !== "#/") location.replace("#/");
      else Device.minimizeApp();
    });
    return () => { listener.then(handle => handle.remove()); };
  }, []);
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/map" element={<PublicMapPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/track" element={<TrackComplaintPage />} />
        <Route path="/citizen" element={<ReportIssuePage />} />
        <Route path="/authority/login" element={<AuthorityLoginPage />} />
        <Route
          path="/authority"
          element={
            <ProtectedRoute>
              <AuthorityOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/authority/queue"
          element={
            <ProtectedRoute>
              <AuthorityQueuePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/authority/profile"
          element={
            <ProtectedRoute>
              <StaffProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}