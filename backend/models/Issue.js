/**
 * Issue Model
 * Handles all database operations related to issues
 */

const { pool } = require('../config/database');

class Issue {
  /**
   * Create a new issue
   */
  static async create(issueData) {
    const { userId, title, description, location, latitude, longitude, imageUrl } = issueData;
    
    const [result] = await pool.execute(
      `INSERT INTO issues (user_id, title, description, location, latitude, longitude, image_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [userId, title, description, location, latitude, longitude, imageUrl]
    );
    
    return result.insertId;
  }

  /**
   * Get issue by ID
   */
  static async findById(id) {
    const [issues] = await pool.execute(
      `SELECT i.*, u.name as reporter_name, u.email as reporter_email
       FROM issues i
       LEFT JOIN users u ON i.user_id = u.id
       WHERE i.id = ?`,
      [id]
    );
    
    return issues[0] || null;
  }

  /**
   * Get all issues with optional filters
   */
  static async findAll(filters = {}) {
    let query = `
      SELECT i.*, u.name as reporter_name, u.email as reporter_email,
             a.name as assigned_authority_name
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN users a ON i.assigned_to = a.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.userId) {
      query += ' AND i.user_id = ?';
      params.push(filters.userId);
    }

    if (filters.status) {
      query += ' AND i.status = ?';
      params.push(filters.status);
    }

    if (filters.assignedTo) {
      query += ' AND i.assigned_to = ?';
      params.push(filters.assignedTo);
    }

    query += ' ORDER BY i.created_at DESC';

    const [issues] = await pool.execute(query, params);
    return issues;
  }

  /**
   * Update issue
   */
  static async update(id, updateData) {
    const allowedFields = ['title', 'description', 'location', 'latitude', 'longitude', 'status', 'assigned_to', 'resolution_notes'];
    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    }

    if (updates.length === 0) {
      return false;
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE issues SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  /**
   * Delete issue
   */
  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM issues WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  /**
   * Get statistics for dashboard
   */
  static async getStatistics() {
    const [stats] = await pool.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
       FROM issues`
    );
    
    return stats[0];
  }

  /**
   * Get issues by date range (for reports)
   */
  static async getByDateRange(startDate, endDate) {
    const [issues] = await pool.execute(
      `SELECT i.*, u.name as reporter_name, u.email as reporter_email,
              a.name as assigned_authority_name
       FROM issues i
       LEFT JOIN users u ON i.user_id = u.id
       LEFT JOIN users a ON i.assigned_to = a.id
       WHERE i.created_at BETWEEN ? AND ?
       ORDER BY i.created_at DESC`,
      [startDate, endDate]
    );
    
    return issues;
  }
}

module.exports = Issue;

