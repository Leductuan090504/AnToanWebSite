import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import ChangePassword from "../Compoments/ChangePassword/ChangePassword";
import "./CSS/Profile.css";

const Profile = () => {
  const user = useSelector((state) => state.auth?.user);

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>Tài khoản của tôi</h1>
          <p>Quản lý thông tin tài khoản và bảo mật</p>
        </div>

        <div className="profile-content">
          <div className="profile-section">
            <h2>Thông tin tài khoản</h2>
            <div className="user-info">
              <div className="info-item">
                <span className="info-label">Email:</span>
                <span className="info-value">
                  {user?.userWithoutPassword?.email || "N/A"}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Họ tên:</span>
                <span className="info-value">
                  {user?.userWithoutPassword?.first_name || ""}{" "}
                  {user?.userWithoutPassword?.last_name || ""}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Vai trò:</span>
                <span className="info-value">
                  {user?.userWithoutPassword?.role === "admin"
                    ? "Quản trị viên"
                    : "Người dùng"}
                </span>
              </div>
            </div>
          </div>

          <div className="profile-section">
            <ChangePassword />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

