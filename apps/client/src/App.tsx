import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./pages/Dashboard";
import { FilesPage } from "./pages/Files";
import { ForgotPasswordPage } from "./pages/ForgotPassword";
import { JobsKanbanPage } from "./pages/JobsKanban";
import { JobsTablePage } from "./pages/JobsTable";
import { LoginPage } from "./pages/Login";
import { RegisterPage } from "./pages/Register";
import { ResetPasswordPage } from "./pages/ResetPassword";

const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />

    <Route
      path="/"
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route index element={<DashboardPage />} />
      <Route path="jobs/table" element={<JobsTablePage />} />
      <Route path="jobs/kanban" element={<JobsKanbanPage />} />
      <Route path="files" element={<FilesPage />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
