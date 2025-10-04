import express from 'express';
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  toggleLikePost,
  addComment,
  deleteComment,
  getMyPosts
} from '../controllers/postController.js';
import {
  validateCreatePost,
  validateUpdatePost
} from '../middleware/validation.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Public routes (with optional authentication for enhanced features)
router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPost);

// Protected routes (require authentication)
router.use(protect);

// Post CRUD operations
router.post('/', validateCreatePost, createPost);
router.get('/user/my-posts', getMyPosts);
router.put('/:id', validateUpdatePost, updatePost);
router.delete('/:id', deletePost);

// Post interactions
router.put('/:id/like', toggleLikePost);
router.post('/:id/comments', addComment);
router.delete('/:id/comments/:commentId', deleteComment);

export default router;