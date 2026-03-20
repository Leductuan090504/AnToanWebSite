import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import { BASE_URL } from "../config/utils";
import ProductDisplay from "../Compoments/ProductDisplay/ProductDisplay";
import DescriptionBox from "../Compoments/DescriptionBox/DescriptionBox";
import RelatedProducts from "../Compoments/RelatedProducts/RelatedProducts";
import Breadcrum from "../Compoments/Breadcrum/Breadcrum";

const Product = () => {
  const { productId } = useParams();
  const [productDetail, setProductDetail] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const handleGetProductDetail = async (id) => {
    try {
      const res = await axios.get(`${BASE_URL}/products/${id}`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setProductDetail(result.data[0]);
      }
    } catch (error) {
      return alert(error.response?.data?.message);
    }
  };

  const handleGetRelatedProducts = async (id) => {
    try {
      const res = await axios.get(`${BASE_URL}/products/related/${id}`, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });
      const result = res.data;
      if (result.success) {
        setRelatedProducts(result.data);
      }
    } catch (error) {
      return alert(error.response?.data?.message);
    }
  };
  useEffect(() => {
    handleGetProductDetail(productId);
    handleGetRelatedProducts(productId);
  }, [productId]);

  return (
    <div>
      <Breadcrum product={productDetail} />
      <ProductDisplay product={productDetail} />
      <DescriptionBox />
      <RelatedProducts products={relatedProducts} />
    </div>
  );
};

export default Product;
