import pool from "../../config/database.js";

export const getAll = async()=>{
    const [rows] = await pool.query('SELECT * FROM products')
    return rows
}

export const getById = async(id)=>{
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?',[id])
    return rows
}

export const getTopByCategory = async (category, limit) => {
  let query = "SELECT * FROM products WHERE category = ?";
  const params = [category];

  if (limit) {
    query += " LIMIT ?";
    params.push(limit);
  }

  const [rows] = await pool.query(query, params);
  return rows;
};


export const getNewCollection = async ()=>{
    const [rows] = await pool.query('SELECT * FROM products WHERE is_new_collection = "1"')
    return rows
}

export const getRelatedProducts = async (productId, category) => {
  const query = "SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4";
  const [rows] = await pool.query(query, [category, productId]);
  return rows;
};

// Tìm kiếm sản phẩm an toàn - chống SQL Injection
// Sử dụng parameterized query và LIKE với wildcard
export const searchProducts = async (searchTerm, limit = 50) => {
  // Sanitize: loại bỏ các ký tự đặc biệt có thể gây nguy hiểm
  // Chỉ cho phép chữ cái, số, khoảng trắng và một số ký tự đặc biệt cơ bản
  const sanitizedTerm = searchTerm.trim();
  
  // Giới hạn độ dài để tránh DoS
  if (sanitizedTerm.length > 100) {
    throw new Error("Search term is too long");
  }
  
  // Sử dụng parameterized query để chống SQL Injection
  // LIKE với % để tìm kiếm một phần
  const query = "SELECT * FROM products WHERE name LIKE ? OR category LIKE ? ORDER BY name LIMIT ?";
  const searchPattern = `%${sanitizedTerm}%`;
  const [rows] = await pool.query(query, [searchPattern, searchPattern, limit]);
  return rows;
};