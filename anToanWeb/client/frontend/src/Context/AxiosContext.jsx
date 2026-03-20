import { createContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { BASE_URL } from "../config/utils";
import axios from "axios";
import useAxiosJWT from "../config/axiosConfig";

export const AxiosContext = createContext();

const AxiosProvider = ({ children }) => {
  const user = useSelector((state) => state.auth?.user);
  const getAxiosJWT = useAxiosJWT();
  const axiosJWT = getAxiosJWT();
  const [products, setProducts] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);
  const [newCollection, setNewCollection] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGetProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/products`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setProducts(result.data);
      }
    } catch (error) {
        return console.error(error.response?.data?.message || error.message);
    }
  };

  const handleGetPopularProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/products/popular-in-women`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setPopularProducts(result.data);
      }
    } catch (error) {
        return console.error(error.response?.data?.message || error.message);
    }
  };

  const handleGetNewCollection = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/products/new-collection`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setNewCollection(result.data);
      }
    } catch (error) {
        return console.error(error.response?.data?.message || error.message);
    }
  };

  const handleGetCart = async () => {
    try {
      const res = await axiosJWT.get(`${BASE_URL}/carts`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.accessToken}`,
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setCart(result.data);
      }
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
    }
  };

  const handleAddToCart = async (productId, quantity = 1) => {
    if (!user) {
      return alert("You're not authenticated");
    }
    setLoading(true);
    try {
      const res = await axiosJWT.post(
        `${BASE_URL}/carts`,
        { productId, quantity },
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
        setCart(result.data);
        alert(result.message);
      }
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
      alert(error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFromCart = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this product from cart?"
    );
    if (!confirmDelete) return;

    try {
      const res = await axiosJWT.delete(`${BASE_URL}/carts/${productId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.accessToken}`,
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        alert(result.message);
        setCart(result.data);
      }
    } catch (error) {
      console.error(error.response?.data?.message || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Failed to remove from cart",
      };
    }
  };

  useEffect(() => {
    handleGetProducts();
    handleGetPopularProducts();
    handleGetNewCollection();
    if (user?.accessToken) {
      handleGetCart();
    }
  }, [user]);
  return (
    <AxiosContext.Provider
      value={{
        popularProducts,
        products,
        newCollection,
        cart,
        loading,
        handleAddToCart,
        handleDeleteFromCart,
        handleGetCart,
      }}
    >
      {children}
    </AxiosContext.Provider>
  );
};

export default AxiosProvider;
