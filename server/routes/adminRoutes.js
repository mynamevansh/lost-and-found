const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  getAllUsers,
  getAllItems,
  deleteUser,
  deleteItem,
  getDashboardStats
} = require('../controllers/adminController');

router.get('/stats', protect, adminMiddleware, getDashboardStats);
router.get('/users', protect, adminMiddleware, getAllUsers);
router.get('/items', protect, adminMiddleware, getAllItems);
router.delete('/users/:id', protect, adminMiddleware, deleteUser);
router.delete('/items/:type/:id', protect, adminMiddleware, deleteItem);

module.exports = router;
