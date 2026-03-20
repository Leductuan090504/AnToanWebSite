import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Route guard để bảo vệ trang admin trên frontend
export default function RequireAdmin({ children }) {
  const user = useSelector((state) => state?.auth?.user);
  const role = user?.userWithoutPassword?.role;

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

