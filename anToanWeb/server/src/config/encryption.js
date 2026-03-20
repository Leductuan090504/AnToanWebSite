import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Lấy encryption key từ environment variable hoặc dùng default (nên thay đổi trong production)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-here!!'; // 32 bytes cho AES-256
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // 16 bytes cho AES

// Đảm bảo key có đúng độ dài (32 bytes cho AES-256)
const getEncryptionKey = () => {
  if (ENCRYPTION_KEY.length < 32) {
    // Pad key nếu quá ngắn
    return ENCRYPTION_KEY.padEnd(32, '0');
  }
  return ENCRYPTION_KEY.slice(0, 32);
};

/**
 * Mã hóa dữ liệu nhạy cảm (email, phone, address)
 * @param {string} text - Text cần mã hóa
 * @returns {string} - Encrypted text (format: iv:encryptedData)
 */
export const encrypt = (text) => {
  if (!text) return null;
  
  try {
    const key = Buffer.from(getEncryptionKey(), 'utf8');
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Trả về iv:encryptedData để có thể decrypt sau
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('❌ Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Giải mã dữ liệu đã được mã hóa
 * @param {string} encryptedText - Encrypted text (format: iv:encryptedData)
 * @returns {string} - Decrypted text
 */
export const decrypt = (encryptedText) => {
  if (!encryptedText) return null;
  
  try {
    const textParts = encryptedText.split(':');
    if (textParts.length !== 2) {
      throw new Error('Invalid encrypted text format');
    }
    
    const iv = Buffer.from(textParts[0], 'hex');
    const encrypted = textParts[1];
    const key = Buffer.from(getEncryptionKey(), 'utf8');
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('❌ Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Mã hóa nhiều trường cùng lúc
 * @param {object} data - Object chứa các trường cần mã hóa
 * @param {array} fields - Mảng tên các trường cần mã hóa
 * @returns {object} - Object với các trường đã được mã hóa
 */
export const encryptFields = (data, fields) => {
  const encrypted = { ...data };
  fields.forEach(field => {
    if (encrypted[field]) {
      encrypted[field] = encrypt(encrypted[field]);
    }
  });
  return encrypted;
};

/**
 * Giải mã nhiều trường cùng lúc
 * @param {object} data - Object chứa các trường đã được mã hóa
 * @param {array} fields - Mảng tên các trường cần giải mã
 * @returns {object} - Object với các trường đã được giải mã
 */
export const decryptFields = (data, fields) => {
  const decrypted = { ...data };
  fields.forEach(field => {
    if (decrypted[field]) {
      try {
        decrypted[field] = decrypt(decrypted[field]);
      } catch (error) {
        console.error(`Failed to decrypt field ${field}:`, error);
        decrypted[field] = null;
      }
    }
  });
  return decrypted;
};

/**
 * Hash a value using SHA-256 (one-way)
 * @param {string} text
 * @returns {string|null}
 */
export const hashValue = (text) => {
  if (!text) return null;
  try {
    return crypto.createHash('sha256').update(String(text)).digest('hex');
  } catch (error) {
    console.error('❌ Hash error:', error);
    throw new Error('Failed to hash data');
  }
};

