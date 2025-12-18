/**
 * Authority Controller
 * Handles authority-specific operations
 */

const Issue = require('../models/Issue');

/**
 * Get assigned issues
 */
exports.getAssignedIssues = async (req, res, next) => {
  try {
    const filters = {
      assignedTo: req.user.id,
    };

    if (req.query.status) {
      filters.status = req.query.status;
    }

    const issues = await Issue.findAll(filters);

    res.json({
      success: true,
      count: issues.length,
      issues,
    });
  } catch (error) {
    next(error);
  }
};

