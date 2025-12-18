/**
 * Comment Model
 * Handles all database operations related to issue comments
 */

const { pool } = require('../config/database');

class Comment {
  /**
   * Create a new comment for an issue
   */
  static async create({ issueId, userId, message }) {
    const [result] = await pool.execute(
      `INSERT INTO issue_comments (issue_id, user_id, message)
       VALUES (?, ?, ?)`,
      [issueId, userId, message]
    );

    return result.insertId;
  }

  /**
   * Get all comments for a specific issue
   */
  static async getByIssueId(issueId) {
    const [comments] = await pool.execute(
      `SELECT c.id,
              c.issue_id,
              c.user_id,
              c.message,
              c.created_at,
              u.name AS user_name,
              u.role AS user_role
       FROM issue_comments c
       INNER JOIN users u ON c.user_id = u.id
       WHERE c.issue_id = ?
       ORDER BY c.created_at ASC`,
      [issueId]
    );

    return comments;
  }
}

module.exports = Comment;


