import pool from "../../config/database.js";

// Create a new user
export const createUser = async (userData) => {
  // Lấy email từ userData để có thể sử dụng trong catch block
  const email = userData?.email;
  
  try {
    const { firstName, lastName, gender, age, password, birthDate, role = 'user' } = userData;

    console.log(`📝 Attempting to insert user - email: ${email}, role: ${role}`);
    
    const [result] = await pool.query(
      `INSERT INTO users (email, first_name, last_name, gender, age, password, birth_date, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [email, firstName, lastName, gender, age, password, birthDate, role]
    );

    console.log(`✅ User created successfully - email: ${email}, insertId: ${result.insertId}, affectedRows: ${result.affectedRows}`);
    
    // Verify data was actually inserted
    if (result.insertId) {
      const [verifyRows] = await pool.query(`SELECT * FROM users WHERE id = ?`, [result.insertId]);
      if (verifyRows.length > 0) {
        console.log(`✅ Verified: User with id ${result.insertId} exists in database`);
      } else {
        console.error(`❌ WARNING: User with id ${result.insertId} was NOT found after insert!`);
      }
    }
    
    return result.insertId;
  } catch (error) {
    console.error("❌ Error in createUser:", error);
    console.error("   - email:", email || 'N/A');
    console.error("   - Error code:", error.code || 'N/A');
    console.error("   - Error message:", error.message);
    console.error("   - Error sql:", error.sql || 'N/A');
    throw error;
  }
};

// Check if a user already exists by email
export const findUserByEmail = async (email) => {
  const [rows] = await pool.query(`SELECT * FROM users WHERE email = ?`, [email]);
  return rows[0];
};

// Increment failed login attempts (atomic)
export const incrementFailedLogin = async (userId) => {
  const [result] = await pool.query(
    `UPDATE users SET failed_login_attempts = COALESCE(failed_login_attempts, 0) + 1 WHERE id = ?`,
    [userId]
  );
  return result;
};

export const resetFailedLogin = async (userId) => {
  const [result] = await pool.query(
    `UPDATE users SET failed_login_attempts = 0, lock_until = NULL WHERE id = ?`,
    [userId]
  );
  return result;
};

export const setLockUntil = async (userId, minutesFromNow) => {
  const lockUntil = new Date(Date.now() + minutesFromNow * 60 * 1000);
  const [result] = await pool.query(
    `UPDATE users SET lock_until = ? WHERE id = ?`,
    [lockUntil, userId]
  );
  return result;
};

export const findUserById = async (id) => {
  const [rows] = await pool.query(`SELECT * FROM users WHERE id = ?`, [id]);
  return rows[0];
};

// Get all users (for admin)
export const getAllUsers = async () => {
  const [rows] = await pool.query(
    `SELECT id, email, first_name, last_name, gender, age, role, created_at, updated_at 
     FROM users 
     ORDER BY created_at DESC`
  );
  return rows;
};

// Update user role
export const updateUserRole = async (userId, role) => {
  const [result] = await pool.query(
    `UPDATE users SET role = ? WHERE id = ?`,
    [role, userId]
  );
  return result;
};

// Delete user
export const deleteUser = async (userId) => {
  const [result] = await pool.query(`DELETE FROM users WHERE id = ?`, [userId]);
  return result;
};

// Get user statistics
export const getUserStats = async () => {
  const [stats] = await pool.query(
    `SELECT 
      COUNT(*) as total_users,
      SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_count,
      SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as user_count
     FROM users`
  );
  return stats[0];
};

// Update user password - An toàn với parameterized query
export const updatePassword = async (userId, newHashedPassword) => {
  try {
    const [result] = await pool.query(
      `UPDATE users SET password = ? WHERE id = ?`,
      [newHashedPassword, userId]
    );
    
    if (result.affectedRows === 0) {
      throw new Error("User not found or password not updated");
    }
    
    return result;
  } catch (error) {
    console.error("❌ Error updating password:", error);
    throw error;
  }
};