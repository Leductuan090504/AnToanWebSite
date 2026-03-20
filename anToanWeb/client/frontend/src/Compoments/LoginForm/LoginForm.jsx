import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa";
import axios from "axios";

import { loginStart, loginSuccess, loginFailed } from "../../redux/authSlice";
import { BASE_URL } from "../../config/utils";

import "./LoginForm.css";
export default function LoginForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaId, setCaptchaId] = useState(null);
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  // Function to fetch new captcha
  const fetchCaptcha = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/auth/captcha`);
      if (res.data?.success) {
        setCaptchaId(res.data.captchaId);
        setCaptchaQuestion(res.data.question);
        setCaptchaAnswer(""); // Reset answer when getting new captcha
      }
    } catch (err) {
      console.error('Failed to fetch captcha', err);
    }
  };

  // Fetch captcha on mount
  useEffect(() => {
    fetchCaptcha();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    if (!email || !password) {
      alert("Vui lòng nhập đầy đủ các thông tin");
      return;
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/auth/login`,
        { email, password, captchaId, captchaAnswer },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      const result = res.data;
      if (result.success) {
        dispatch(loginSuccess(result.data));
        navigate("/");
      }
    } catch (error) {
      dispatch(loginFailed());
      const errorData = error.response?.data;

      // Nếu server yêu cầu captcha mới, tự động lấy captcha mới
      if (errorData?.requireNewCaptcha) {
        fetchCaptcha();

        // Hiển thị thông báo với số lần thất bại nếu có
        if (errorData?.failedAttempts) {
          const remainingAttempts = 5 - errorData.failedAttempts;
          if (remainingAttempts > 0) {
            alert(`${errorData.message}\nSố lần thử còn lại: ${remainingAttempts}`);
          } else {
            alert(errorData.message);
          }
        } else {
          alert(errorData.message);
        }
      } else {
        alert(errorData?.message || "Đăng nhập thất bại");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">Đăng nhập</h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-wrapper">
              <FaUser className="icon" />
              <input
                type="text"
                placeholder="Tên người dùng hoặc email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="input-group">
            <label className="input-wrapper">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="Mật khẩu"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="input-group captcha-group">
            <label>
              <div className="captcha-question">{captchaQuestion}</div>
              <input
                type="text"
                placeholder="Nhập đáp án captcha"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                required
              />
            </label>
          </div>

          <button type="submit" className="login-button">
            Đăng nhập
          </button>

          <div className="login-links">
            <a href="/">Quên mật khẩu?</a>
            <a href="/signup">Tạo tài khoản</a>
          </div>
        </form>
      </div>
    </div>
  );
}
