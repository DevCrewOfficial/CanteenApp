import { Navigate } from "react-router-dom";

import { useAuth } from "./AuthContext.jsx";

export default function ManagementRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser || currentUser.role !== "management") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
