import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import DashboardLayout from "./layout/DashboardLayout.jsx";
import DashboardHome from "./pages/DashboardHome.jsx";
import FormLinksPage from "./pages/FormsLinksPage.jsx";
import AppointmentsPage from "./pages/AppointmentsPage.jsx";
import AppointmentDetailPage from "./pages/AppointmentDetailPage.jsx";
import PublicFormPage from "./pages/PublicFormPage.jsx";
import { useAuth } from "./state/AuthContext.jsx";

function PrivateRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* public visitor form */}
      <Route path="/visitor-form/:token" element={<PublicFormPage />} />

      {/* host dashboard */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="form-links" element={<FormLinksPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="appointments/:id" element={<AppointmentDetailPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
