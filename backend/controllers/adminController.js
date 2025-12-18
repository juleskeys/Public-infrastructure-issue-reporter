/**
 * Admin Controller
 * Handles admin-specific operations
 */

const { validationResult } = require('express-validator');
const Issue = require('../models/Issue');
const User = require('../models/User');

/**
 * Get dashboard statistics
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const stats = await Issue.getStatistics();
    const authorities = await User.getByRole('authority');

    res.json({
      success: true,
      stats,
      authorities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Assign issue to authority
 */
exports.assignIssue = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { assignedTo } = req.body;
    const issueId = req.params.id;

    // Verify authority exists
    const authority = await User.findById(assignedTo);
    if (!authority || authority.role !== 'authority') {
      return res.status(400).json({ error: 'Invalid authority user' });
    }

    // Check if issue exists
    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Update issue
    const updated = await Issue.update(issueId, {
      assigned_to: assignedTo,
      status: 'in_progress',
    });

    if (!updated) {
      return res.status(400).json({ error: 'Failed to assign issue' });
    }

    const updatedIssue = await Issue.findById(issueId);

    res.json({
      success: true,
      message: 'Issue assigned successfully',
      issue: updatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate report
 */
exports.generateReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const issues = await Issue.getByDateRange(startDate, endDate);
    const stats = await Issue.getStatistics();

    res.json({
      success: true,
      report: {
        period: {
          startDate,
          endDate,
        },
        statistics: stats,
        issues,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users (for admin management)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.getAll();

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

