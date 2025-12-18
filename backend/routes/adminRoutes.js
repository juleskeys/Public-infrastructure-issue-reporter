/**
 * Admin Routes
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Validation rules
const assignIssueValidation = [
  body('assignedTo').isInt().withMessage('Assigned authority ID is required'),
];

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('admin'));

// Routes
router.get('/dashboard', adminController.getDashboardStats);
router.post('/issues/:id/assign', assignIssueValidation, adminController.assignIssue);
router.get('/reports', adminController.generateReport);
router.get('/users', adminController.getAllUsers);

module.exports = router;

