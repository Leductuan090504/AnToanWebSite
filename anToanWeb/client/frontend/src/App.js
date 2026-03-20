import "./App.css";
import Navbar from "./Compoments/Navbar/Navbar";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Shop from "./Pages/Shop";
import ShopCategory from "./Pages/ShopCategory";
import Product from "./Pages/Product";
import Cart from "./Pages/Cart";
import LoginSignup from "./Pages/LoginSignup";
import Admin from "./Pages/Admin";
import RequireAdmin from "./Pages/RequireAdmin";
import SearchResults from "./Pages/SearchResults";
import Profile from "./Pages/Profile";
import Footer from "./Compoments/Footer/Footer";
import men_banner from "./Compoments/Assets/banner_mens.png";
import women_banner from "./Compoments/Assets/banner_women.png";
import kid_banner from "./Compoments/Assets/banner_kids.png";
import LoginForm from "./Compoments/LoginForm/LoginForm";

function App() {
  return (
    <div>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route
            path="/men"
            element={<ShopCategory banner={men_banner} category="men" />}
          />
          <Route
            path="/women"
            element={<ShopCategory banner={women_banner} category="women" />}
          />
          <Route
            path="/kids"
            element={<ShopCategory banner={kid_banner} category="kid" />}
          />
          <Route path="/product" element={<Product />}>
            <Route path=":productId" element={<Product />} />
          </Route>
          <Route path="/cart" element={<Cart />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/signup" element={<LoginSignup />} />
          <Route path="/login" element={<LoginForm />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
        </Routes>
        <Footer />
      </BrowserRouter>
      {/* <LoginForm/> */}
    </div>
  );
}

export default App;
