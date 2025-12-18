/**
 * User Model
 * Handles all database operations related to users
 */

const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  /**
   * Create a new user
   */
  static async create(userData) {
    const { email, password, name, role = 'citizen' } = userData;
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [result] = await pool.execute(
      'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, name, role]
    );
    
    return result.insertId;
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    return users[0] || null;
  }

  /**
   * Find user by ID
   */
  static async findById(id) {
    const [users] = await pool.execute(
      'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
      [id]
    );
    
    return users[0] || null;
  }

  /**
   * Verify password
   */
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Get all users (for admin)
   */
  static async getAll() {
    const [users] = await pool.execute(
      'SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC'
    );
    
    return users;
  }

  /**
   * Get users by role
   */
  static async getByRole(role) {
    const [users] = await pool.execute(
      'SELECT id, email, name, role, created_at FROM users WHERE role = ?',
      [role]
    );
    
    return users;
  }
}

module.exports = User;

