/**
 * Authority Routes
 */

const express = require('express');
const router = express.Router();
const authorityController = require('../controllers/authorityController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authority authentication
router.use(authenticate);
router.use(authorize('authority'));

// Routes
router.get('/issues', authorityController.getAssignedIssues);

module.exports = router;

