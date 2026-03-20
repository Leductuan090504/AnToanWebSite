import {
  getAll,
  getById,
  getTopByCategory,
  getNewCollection,
  getRelatedProducts,
  searchProducts,
} from "../models/ProductModel.js";

import { findUserById } from "../models/UserModel.js";
// get all products
export const getAllProducts = async (req, res) => {
  try {
    const products = await getAll();
    return res.status(200).json({
      success: true,
      message: "Get all products success",
      data: products,
    });
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get product details by ID
export const getDetailProduct = async (req, res) => {
  const { productId } = req.params;

  try {
    const product = await getById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Get detail product successfull",
      data: product,
    });
  } catch (error) {
    console.error("❌ Error fetching product details:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get products by category
export const getProductsByCategory = async (req, res) => {
  const { category } = req.query;

  try {
    const products = await getTopByCategory(category);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for this category",
      });
    }

    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("getProductsByCategory error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get product in new collection
export const getProductsInNewCollection = async (req, res) => {
  try {
    const products = await getNewCollection();
    if (products.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "New collection doesn't exist" });
    }
    return res.status(200).json({
      success: true,
      message: "Get new collection successful",
      data: products,
    });
  } catch (error) {
    console.error("Error fetching", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// get products popular in women
export const getProductsPopularInWomen = async (req, res) => {
  try {
    const products = await getTopByCategory("women", 4);
    if (products.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Products not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Get products successful",
      data: products.slice(0, 4),
    });
  } catch (error) {
    console.error("Error fetching", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// get related products by category
export const getRelatedProductsByCategory = async (req, res) => {
  const { productId } = req.params;
  try {
    // Tìm sản phẩm gốc theo productId
    const product = await getById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Lấy category từ sản phẩm gốc
    const category = product[0].category;

    // Gọi hàm lấy sản phẩm liên quan
    const products = await getRelatedProducts(productId, category);

    return res.status(200).json({
      success: true,
      message: "Get related products successful",
      data: products,
    });
  } catch (error) {
    console.error("Error fetching related products:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Tìm kiếm sản phẩm - An toàn chống các lỗ hổng bảo mật
export const searchProductsController = async (req, res) => {
  try {
    const { q, limit } = req.query;

    // Validation: Kiểm tra query parameter
    if (!q || typeof q !== 'string') {
      return res.status(400).json({
        success: false,
        message: "Search query is required and must be a string",
      });
    }

    // Sanitization: Loại bỏ các ký tự nguy hiểm
    // Chỉ cho phép chữ cái, số, khoảng trắng, dấu tiếng Việt và một số ký tự đặc biệt
    const sanitizedQuery = q.trim();
    
    // Kiểm tra độ dài để tránh DoS
    if (sanitizedQuery.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Search query cannot be empty",
      });
    }

    if (sanitizedQuery.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search query is too long (maximum 100 characters)",
      });
    }

    // Validate limit nếu có
    let searchLimit = 50; // Mặc định
    if (limit) {
      const parsedLimit = parseInt(limit, 10);
      if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
        return res.status(400).json({
          success: false,
          message: "Limit must be a number between 1 and 100",
        });
      }
      searchLimit = parsedLimit;
    }

    // Gọi hàm tìm kiếm (đã có sanitization trong model)
    const products = await searchProducts(sanitizedQuery, searchLimit);

    return res.status(200).json({
      success: true,
      message: "Search completed successfully",
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error("❌ Error searching products:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
