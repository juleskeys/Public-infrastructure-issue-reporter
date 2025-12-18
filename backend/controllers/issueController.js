/**
 * Issue Controller
 * Handles issue-related operations
 */

const { validationResult } = require('express-validator');
const Issue = require('../models/Issue');

/**
 * Create a new issue
 */
exports.createIssue = async (req, res, next) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, location, latitude, longitude } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const issueId = await Issue.create({
      userId: req.user.id,
      title,
      description,
      location,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      imageUrl,
    });

    const issue = await Issue.findById(issueId);

    res.status(201).json({
      success: true,
      message: 'Issue reported successfully',
      issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all issues (with filters)
 */
exports.getAllIssues = async (req, res, next) => {
  try {
    const filters = {};

    // Citizens can only see their own issues
    if (req.user.role === 'citizen') {
      filters.userId = req.user.id;
    }

    // Filter by status if provided
    if (req.query.status) {
      filters.status = req.query.status;
    }

    // Filter by assigned_to for authorities
    if (req.user.role === 'authority' && req.query.myIssues === 'true') {
      filters.assignedTo = req.user.id;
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

/**
 * Get issue by ID
 */
exports.getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Citizens can only view their own issues
    if (req.user.role === 'citizen' && issue.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      success: true,
      issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update issue status (for authorities)
 */
exports.updateIssueStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, resolutionNotes } = req.body;
    const issueId = req.params.id;

    // Check if issue exists
    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Check if authority is assigned to this issue
    if (req.user.role === 'authority' && issue.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'You are not assigned to this issue' });
    }

    const updateData = { status };
    if (resolutionNotes) {
      updateData.resolution_notes = resolutionNotes;
    }

    const updated = await Issue.update(issueId, updateData);

    if (!updated) {
      return res.status(400).json({ error: 'Failed to update issue' });
    }

    const updatedIssue = await Issue.findById(issueId);

    res.json({
      success: true,
      message: 'Issue status updated successfully',
      issue: updatedIssue,
    });
  } catch (error) {
    next(error);
  }
};

