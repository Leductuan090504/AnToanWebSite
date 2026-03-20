import express from "express";
import {
  getAllProducts,
  getDetailProduct,
  getProductsByCategory,
  getProductsInNewCollection,
  getProductsPopularInWomen,
  getRelatedProductsByCategory,
  searchProductsController,
} from "../app/controllers/ProductControllers.js";


const router = express.Router();

router.get("/", getAllProducts);
router.get("/search", searchProductsController); // Route tìm kiếm - đặt trước /:productId để tránh conflict
router.get("/filter", getProductsByCategory);
router.get("/new-collection", getProductsInNewCollection);
router.get("/popular-in-women", getProductsPopularInWomen);
router.get("/related/:productId", getRelatedProductsByCategory);
router.get("/:productId", getDetailProduct);

export default router;
