const express = require('express');
const { check } = require('express-validator');
const { authenticate, restrictTo } = require('../middleware/auth');
const userController = require('../controllers/userController');
const adminController = require('../controllers/adminController');
const storeController = require('../controllers/storeController');

const router = express.Router();

// User routes
router.post(
  '/signup',
  [
    check('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    check('email').isEmail().withMessage('Invalid email format'),
    check('password')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/)
      .withMessage('Password must be 8-16 characters, include one uppercase letter and one special character'),
    check('address').isLength({ max: 400 }).withMessage('Address must not exceed 400 characters'),
  ],
  userController.signup
);
router.post('/login', userController.login);
router.put(
  '/password',
  authenticate,
  [
    check('newPassword')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/)
      .withMessage('New password must be 8-16 characters, include one uppercase letter and one special character'),
  ],
  userController.updatePassword
);

// Admin routes
router.post(
  '/admin/users',
  authenticate,
  restrictTo('ADMIN'),
  [
    check('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    check('email').isEmail().withMessage('Invalid email format'),
    check('password')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/)
      .withMessage('Password must be 8-16 characters, include one uppercase letter and one special character'),
    check('address').isLength({ max: 400 }).withMessage('Address must not exceed 400 characters'),
    check('role').isIn(['ADMIN', 'USER', 'STORE_OWNER']).withMessage('Invalid role'),
  ],
  adminController.addUser
);
router.post(
  '/admin/stores',
  authenticate,
  restrictTo('ADMIN'),
  [
    check('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
    check('email').isEmail().withMessage('Invalid email format'),
    check('address').isLength({ max: 400 }).withMessage('Address must not exceed 400 characters'),
    check('ownerId').isInt().withMessage('Owner ID must be an integer'),
  ],
  adminController.addStore
);
router.get('/admin/dashboard', authenticate, restrictTo('ADMIN'), adminController.getDashboard);
router.get('/admin/users', authenticate, restrictTo('ADMIN'), adminController.getUsers);
router.get('/admin/stores', authenticate, restrictTo('ADMIN'), adminController.getStores);

// Store routes
router.get('/stores', authenticate, restrictTo('USER'), storeController.getStores);
router.post(
  '/stores/rating',
  authenticate,
  restrictTo('USER'),
  [check('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')],
  storeController.submitRating
);
router.get('/store-owner/dashboard', authenticate, restrictTo('STORE_OWNER'), storeController.getStoreOwnerDashboard);

module.exports = router;