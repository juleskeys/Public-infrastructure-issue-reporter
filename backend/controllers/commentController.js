/**
 * Comment Controller
 * Handles issue comments (conversation between citizen, authority and admin)
 */

const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Issue = require('../models/Issue');

/**
 * Check if current user is allowed to interact with this issue
 * - Citizen: must be the reporter
 * - Authority: must be assigned to the issue
 * - Admin: always allowed
 */
async function ensureIssueAccess(issueId, user) {
  const issue = await Issue.findById(issueId);

  if (!issue) {
    return { allowed: false, status: 404, message: 'Issue not found' };
  }

  // Admin has access to all issues
  if (user.role === 'admin') {
    return { allowed: true, issue };
  }

  // Citizen: must be the reporter
  if (user.role === 'citizen' && issue.user_id === user.id) {
    return { allowed: true, issue };
  }

  // Authority: must be assigned to this issue
  if (user.role === 'authority' && issue.assigned_to === user.id) {
    return { allowed: true, issue };
  }

  return { allowed: false, status: 403, message: 'You do not have access to this issue' };
}

/**
 * Get all comments for an issue
 */
exports.getCommentsForIssue = async (req, res, next) => {
  try {
    const issueId = req.params.id;

    const access = await ensureIssueAccess(issueId, req.user);
    if (!access.allowed) {
      return res.status(access.status).json({
        success: false,
        error: access.message,
      });
    }

    const comments = await Comment.getByIssueId(issueId);

    res.json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a comment to an issue
 */
exports.addCommentToIssue = async (req, res, next) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
        error: errors.array().map(e => e.msg || e.message).join(', '),
      });
    }

    const issueId = req.params.id;
    const { message } = req.body;

    const access = await ensureIssueAccess(issueId, req.user);
    if (!access.allowed) {
      return res.status(access.status).json({
        success: false,
        error: access.message,
      });
    }

    const commentId = await Comment.create({
      issueId,
      userId: req.user.id,
      message,
    });

    const comments = await Comment.getByIssueId(issueId);
    const newComment = comments.find(c => c.id === commentId) || null;

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment: newComment,
    });
  } catch (error) {
    next(error);
  }
};


