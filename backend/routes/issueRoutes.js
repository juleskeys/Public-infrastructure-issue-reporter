/**
 * Issue Routes
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const issueController = require('../controllers/issueController');
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Validation rules
const createIssueValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('latitude').optional().isFloat().withMessage('Latitude must be a valid number'),
  body('longitude').optional().isFloat().withMessage('Longitude must be a valid number'),
];

const updateStatusValidation = [
  body('status')
    .isIn(['pending', 'in_progress', 'resolved'])
    .withMessage('Status must be pending, in_progress, or resolved'),
];

const commentValidation = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Comment message is required')
    .isLength({ max: 1000 })
    .withMessage('Comment must be at most 1000 characters'),
];

// Routes
router.post(
  '/',
  authenticate,
  upload.single('image'),
  createIssueValidation,
  issueController.createIssue
);

router.get('/', authenticate, issueController.getAllIssues);
router.get('/:id', authenticate, issueController.getIssueById);
router.patch(
  '/:id/status',
  authenticate,
  updateStatusValidation,
  issueController.updateIssueStatus
);

// Comments on issues (citizen, authority and admin conversation)
router.get('/:id/comments', authenticate, commentController.getCommentsForIssue);
router.post(
  '/:id/comments',
  authenticate,
  commentValidation,
  commentController.addCommentToIssue
);

module.exports = router;

