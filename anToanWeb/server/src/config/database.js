// config/db.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Cấu hình kết nối MySQL với các tùy chọn tối ưu
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Tuanle@090504',
  database: process.env.DB_NAME || 'antoanweb',
  port: process.env.DB_PORT || 3306,
  
  // Cấu hình pool
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10, // Số lượng kết nối idle tối đa
  idleTimeout: 60000, // Thời gian chờ idle trước khi đóng kết nối (60 giây)
  queueLimit: 0,
  
  // Cấu hình timeout
  connectTimeout: 10000, // 10 giây timeout khi kết nối
  
  // Tự động kết nối lại
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  
  // Các tùy chọn khác
  multipleStatements: false, // Bảo mật: không cho phép nhiều câu lệnh
  dateStrings: false, // Trả về Date objects thay vì strings
  timezone: '+00:00', // Timezone UTC
  
  // Đảm bảo auto-commit được bật (mặc định là true)
  // Với mysql2/promise, mỗi query tự động commit
});

// Xử lý lỗi kết nối
// Lưu ý: connection từ pool.on('connection') là callback-based, không phải promise-based
// mysql2/promise pool tự động xử lý autocommit, không cần set thủ công
pool.on('connection', (connection) => {
  console.log('✅ New MySQL connection established as id ' + connection.threadId);
  
  connection.on('error', (err) => {
    console.error('❌ MySQL connection error:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNRESET') {
      console.log('🔄 Connection lost, pool will create new connection automatically');
    }
  });
});

// Hàm kiểm tra kết nối với retry logic
export const testConnection = async (retries = 5, delay = 2000) => {
  // Hiển thị thông tin kết nối (ẩn password)
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    database: process.env.DB_NAME || 'antoanweb',
    port: process.env.DB_PORT || 3306,
  };
  console.log('🔌 Attempting to connect to MySQL with config:', JSON.stringify(dbConfig, null, 2));
  
  for (let i = 0; i < retries; i++) {
    try {
      const connection = await pool.getConnection();
      await connection.ping();
      
      // Kiểm tra database có tồn tại không
      const [databases] = await connection.query('SHOW DATABASES LIKE ?', [dbConfig.database]);
      if (databases.length === 0) {
        connection.release();
        throw new Error(`Database '${dbConfig.database}' does not exist. Please create it first.`);
      }
      
      connection.release();
      console.log('✅ MySQL connection test successful');
      console.log(`✅ Database '${dbConfig.database}' exists and is accessible`);
      return true;
    } catch (error) {
      console.error(`❌ MySQL connection attempt ${i + 1}/${retries} failed`);
      console.error(`   Error code: ${error.code || 'N/A'}`);
      console.error(`   Error message: ${error.message}`);
      
      // Hiển thị hướng dẫn cụ thể dựa trên loại lỗi
      if (error.code === 'ECONNREFUSED') {
        console.error('   💡 MySQL server is not running or not accessible at the specified host/port');
      } else if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ER_NOT_SUPPORTED_AUTH_MODE') {
        console.error('   💡 Authentication failed. Check username and password');
      } else if (error.code === 'ER_BAD_DB_ERROR' || error.message.includes('does not exist')) {
        console.error(`   💡 Database '${dbConfig.database}' does not exist. Create it with: CREATE DATABASE ${dbConfig.database};`);
      } else if (error.code === 'ETIMEDOUT') {
        console.error('   💡 Connection timeout. Check if MySQL server is running and firewall settings');
      }
      
      if (i < retries - 1) {
        console.log(`⏳ Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        console.error('❌ All MySQL connection attempts failed');
        console.error('\n📋 Connection details used:');
        console.error(`   Host: ${dbConfig.host}`);
        console.error(`   Port: ${dbConfig.port}`);
        console.error(`   User: ${dbConfig.user}`);
        console.error(`   Database: ${dbConfig.database}`);
        console.error('\n💡 Troubleshooting steps:');
        console.error('   1. Check if MySQL server is running');
        console.error('   2. Verify database credentials in .env file');
        console.error('   3. Ensure database exists: CREATE DATABASE antoanweb;');
        console.error('   4. Check firewall and network settings');
        throw error;
      }
    }
  }
};

export default pool;
