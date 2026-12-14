import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import DashboardPage from "../../features/dashboard/DashboardPage";
import LandingPage from "../../features/landing/LandingPage";
import AuthPage from "../../features/auth/AuthPage";
import SubjectsPage from "../../features/subjects/SubjectsPage";
import ProfilePage from "../../features/profile/ProfilePage";
import PlannerPage from "../../features/planner/PlannerPage";
import CalendarPage from "../../features/calendar/CalendarPage";
import FocusPage from "../../features/focus/FocusPage";
import ProgressPage from "../../features/progress/ProgressPage";
import NotesPage from "../../features/notes/NotesPage";
import AIPage from "../../features/ai/AIPage";
import ExamPage from "../../features/exams/ExamPage";
import SettingsPage from "../../features/settings/SettingsPage";
import ProtectedRoute from "../auth/ProtectedRoute";

type Theme = "dark" | "light";

export default function AppRouter() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("study-buddy-theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("study-buddy-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => current === "dark" ? "light" : "dark");
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/exams" element={<ExamPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/ai" element={<AIPage />} />
          <Route
            path="/settings"
            element={
              <SettingsPage
                theme={theme}
                onToggleTheme={toggleTheme}
              />
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
