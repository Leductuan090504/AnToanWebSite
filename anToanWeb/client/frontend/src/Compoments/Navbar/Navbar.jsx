import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { AxiosContext } from "../../Context/AxiosContext";
import { BASE_URL } from "../../config/utils";
import {
  logoutStart,
  logoutSuccess,
  logoutFailed,
} from "../../redux/authSlice";
import useAxiosJWT from "../../config/axiosConfig";
import SearchBar from "../SearchBar/SearchBar";
import logo from "../Assets/logo.png";
import cart_icon from "../Assets/cart_icon.png";

import "./Navbar.css";
const Navbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth?.user);
  const getAxiosJWT = useAxiosJWT();
  const axiosJWT = getAxiosJWT();

  const [menu, setMenu] = useState("shop");
  const { cart } = useContext(AxiosContext);
  const handleLogout = async () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (!confirmLogout) return;

    dispatch(logoutStart());
    try {
      const res = await axiosJWT.post(
        `${BASE_URL}/auth/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.accessToken}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      const result = res.data;
      if (result.success) {
        dispatch(logoutSuccess());
        window.location.href = "/";
      }
    } catch (error) {
      dispatch(logoutFailed());
      return alert(error.response?.data?.message);
    }
  };
  return (
    <div className="navbar">
      <div className="nav-logo">
        <a href="/">
          <img src={logo} alt="" />
        </a>
        <p>GROUP 12 SHOP</p>
      </div>
      <ul className="nav-menu">
        <li
          onClick={() => {
            setMenu("shop");
          }}
        >
          <Link style={{ textDecoration: "none" }} to="/">
            Shop
          </Link>
          {menu === "shop" ? <hr /> : <></>}
        </li>
        <li
          onClick={() => {
            setMenu("men");
          }}
        >
          <Link style={{ textDecoration: "none" }} to="/men">
            Men
          </Link>
          {menu === "men" ? <hr /> : <></>}
        </li>
        <li
          onClick={() => {
            setMenu("women");
          }}
        >
          <Link style={{ textDecoration: "none" }} to="/women">
            Women
          </Link>
          {menu === "women" ? <hr /> : <></>}
        </li>
        <li
          onClick={() => {
            setMenu("kids");
          }}
        >
          <Link style={{ textDecoration: "none" }} to="/kids">
            Kids
          </Link>
          {menu === "kids" ? <hr /> : <></>}
        </li>
      </ul>
      <div className="nav-search">
        <SearchBar />
      </div>
      <div className="nav-login-cart">
        {user?.userWithoutPassword?.role === 'admin' && (
          <Link to="/admin" onClick={() => setMenu("")}>
            <button style={{ marginRight: '10px', backgroundColor: '#28a745' }}>Admin</button>
          </Link>
        )}
        {user ? (
          <>
            <Link to="/profile" onClick={() => setMenu("")}>
              <button style={{ marginRight: '10px', backgroundColor: '#2196f3' }}>Profile</button>
            </Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login" onClick={() => setMenu("")}>
            <button>Login</button>
          </Link>
        )}
        <Link to="/cart" onClick={() => setMenu("")}>
          <img src={cart_icon} alt="" />
        </Link>
        <div className="nav-cart-count">{cart?.length || 0}</div>
      </div>
    </div>
  );
};

export default Navbar;
