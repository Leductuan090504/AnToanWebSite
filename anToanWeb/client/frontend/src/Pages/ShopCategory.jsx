import { useEffect, useState } from "react";
import axios from "axios";

import { BASE_URL } from "../config/utils";
import Item from "../Compoments/Item/Item";
import dropdown_icon from "../Compoments/Assets/dropdown_icon.png";

import "./CSS/ShopCategory.css";
const ShopCategory = (props) => {
  const [productsCategory, setProductsCategory] = useState([]);
  
  const handleGetProductsByCategory = async (category) => {
    try {
      const res = await axios.get(
        `${BASE_URL}/products/filter?category=${category}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      const result = res.data;
      if (result.success) {
        setProductsCategory(result.data);
      }
    } catch (error) {
      return console.error(error.response?.data?.message);
    }
  };

  useEffect(() => {
    handleGetProductsByCategory(props.category);
  }, [props.category]);
  
  return (
    <div className="shop-category">
      <img className="shopcategory-banner" src={props.banner} alt="" />
      <div className="shopcategory-indexSort">
        <p>
          <span>Showing 1-12</span> out of 36 products
        </p>
        <div className="shopcategory-sort">
          Sort by <img src={dropdown_icon} alt="" />
        </div>
      </div>
      <div className="shopcategory-products">
        {productsCategory.map((item, i) => (
          <Item
            key={i}
            id={item.id}
            name={item.name}
            image={item.image}
            new_price={item.new_price}
            old_price={item.old_price}
          />
        ))}
      </div>
      <div className="shopcategory-loadmore">Explore more</div>
    </div>
  );
};

export default ShopCategory;
