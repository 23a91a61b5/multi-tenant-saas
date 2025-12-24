const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

// API 8: Add User to Tenant
router.post('/tenants/:tenantId/users', authenticate, authorize(['tenant_admin']), userController.addUser);

// API 9: List Tenant Users
router.get('/tenants/:tenantId/users', authenticate, userController.listUsers);

// API 10: Update User (ADDED TO COMPLY WITH SPEC)
// Any authenticated user can hit this; the controller handles "self vs admin" logic
router.put('/:userId', authenticate, userController.updateUser);

// API 11: Delete User
router.delete('/:userId', authenticate, authorize(['tenant_admin']), userController.deleteUser);

module.exports = router;