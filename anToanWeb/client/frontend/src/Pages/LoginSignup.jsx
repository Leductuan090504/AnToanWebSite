import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  registerStart,
  registerSuccess,
  registerFailed,
} from "../redux/authSlice";
import { BASE_URL } from "../config/utils";

import "./CSS/LoginSignup.css";
function RegisterForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    gender: "",
    age: 0,
    password: "",
    birthDate: "",
    confirmPassword: "",
    agree: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    let newValue = type === "checkbox" ? checked : value;

    // check gender
    if (name === "gender") {
      if (value.toLowerCase() === "nam") {
        newValue = "male";
      } else if (value.toLowerCase() === "nữ" || value.toLowerCase() === "nu") {
        newValue = "female";
      }
    }

    setForm((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(registerStart());
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}\[\]|\\:;"'<>,.?/~`]).{8,}$/;

    if (!passwordPattern.test(form.password)) {
      alert(
        "Mật khẩu phải tối thiểu 8 ký tự và chứa chữ thường, chữ in hoa, số và ký tự đặc biệt."
      );
      return;
    }

    // Kiểm tra password và confirmPassword
    if (form.password !== form.confirmPassword) {
      alert("Mật khẩu và xác nhận mật khẩu không khớp!");
      return;
    }

    // Kiểm tra agree
    if (!form.agree) {
      alert("Bạn cần đồng ý với điều khoản trước khi đăng ký!");
      return;
    }

    try {
      const res = await axios.post(`${BASE_URL}/auth/register`, form, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        dispatch(registerSuccess());
        navigate("/login");
      }
    } catch (error) {
      dispatch(registerFailed());
      console.error("❌ Lỗi khi đăng ký:", error);
    }
  };

  return (
    <form className="register-form" onSubmit={handleSubmit}>
      <h2>Đăng ký tài khoản</h2>
      <input
        type="email"
        name="email"
        placeholder="Email"
        onChange={handleChange}
        required
      />
      <div className="name-fields">
        <input
          type="text"
          name="firstName"
          placeholder="Họ"
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="lastName"
          placeholder="Tên"
          onChange={handleChange}
          required
        />
      </div>
      <input
        type="text"
        name="gender"
        placeholder="Giới tính"
        onChange={handleChange}
        required
      />
      <input
        type="number"
        name="age"
        placeholder="Tuổi"
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Mật khẩu"
        onChange={handleChange}
        required
      />
      <input type="date" name="birthDate" onChange={handleChange} required />
      <input
        type="password"
        name="confirmPassword"
        placeholder="Xác nhận mật khẩu của bạn"
        onChange={handleChange}
        required
      />
      <label className="checkbox">
        <input type="checkbox" name="agree" onChange={handleChange} />
        Tôi đồng ý <a href="#">Điều khoản dịch vụ</a>
      </label>
      <button type="submit" disabled={!form.agree}>
        Đăng ký
      </button>
    </form>
  );
}

export default RegisterForm;
