import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./auth/AuthContext.jsx";
import ManagementRoute from "./auth/ManagementRoute.jsx";
import LoginRequired from "./pages/LoginRequired.jsx";
import ManagementDashboard from "./pages/management/ManagementDashboard.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/management" replace />} />
          <Route
            path="/management"
            element={
              <ManagementRoute>
                <ManagementDashboard />
              </ManagementRoute>
            }
          />
          <Route path="/login" element={<LoginRequired />} />
          <Route path="*" element={<Navigate to="/management" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
