
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {

  const token = sessionStorage.getItem("token");

  let roles = [];

  try {
    roles = JSON.parse(sessionStorage.getItem("roles") || "[]");
  } catch {
    roles = [];
  }

  
  if (!token) {
    return <Navigate to="/auth" replace />;
  }

  // Check User Role
  if (allowedRoles && !allowedRoles.some(role => roles.includes(role))) {

    if (roles.includes("ADMIN")) {
      return <Navigate to="/admin-dashboard" replace />;
    }

    if (roles.includes("USER")) {
      return <Navigate to="/dashboard" replace />;
    }

    sessionStorage.clear();
    return <Navigate to="/auth" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
