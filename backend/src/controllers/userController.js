const db = require('../config/db');
const bcrypt = require('bcrypt');
const { logAction } = require('../utils/logger');

// API 8: Add User to Tenant (Completed)
exports.addUser = async (req, res) => {
  const { email, password, fullName, role } = req.body;
  const { tenantId } = req.params;

  try {
    const tenantData = await db.query('SELECT max_users FROM tenants WHERE id = $1', [tenantId]);
    const userCount = await db.query('SELECT COUNT(*) FROM users WHERE tenant_id = $1', [tenantId]);

    if (parseInt(userCount.rows[0].count) >= tenantData.rows[0].max_users) {
      return res.status(403).json({ success: false, message: "Subscription limit reached" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db.query(
      `INSERT INTO users (tenant_id, email, password_hash, full_name, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, email, full_name as "fullName", role`,
      [tenantId, email, hashedPassword, fullName, role || 'user']
    );

    await logAction(tenantId, req.user.userId, 'CREATE_USER', 'user', newUser.rows[0].id);

    res.status(201).json({ success: true, message: "User created successfully", data: newUser.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ success: false, message: "Email already exists in this tenant" });
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 9: List Tenant Users (Updated for Response Format)
exports.listUsers = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, full_name as "fullName", role, is_active as "isActive", created_at as "createdAt" FROM users WHERE tenant_id = $1 ORDER BY created_at DESC',
      [req.user.tenantId]
    );
    // Requirement: Must return total count and users array
    res.json({ 
      success: true, 
      data: { 
        users: result.rows,
        total: result.rows.length // Fulfills API 9 requirement
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 10: Update User (REQUIRED MISSING COMPONENT)
exports.updateUser = async (req, res) => {
  const { userId } = req.params;
  const { fullName, role, isActive } = req.body;

  try {
    // Only tenant_admin can update role/isActive. Regular users only update fullName.
    const isSelf = req.user.userId === userId;
    const isAdmin = req.user.role === 'tenant_admin';

    if (!isSelf && !isAdmin) return res.status(403).json({ success: false, message: "Not authorized" });

    const updateQuery = isAdmin 
      ? 'UPDATE users SET full_name = COALESCE($1, full_name), role = COALESCE($2, role), is_active = COALESCE($3, is_active) WHERE id = $4 AND tenant_id = $5 RETURNING id, full_name as "fullName", role'
      : 'UPDATE users SET full_name = COALESCE($1, full_name) WHERE id = $4 AND tenant_id = $5 RETURNING id, full_name as "fullName", role';

    const result = await db.query(updateQuery, [fullName, role, isActive, userId, req.user.tenantId]);

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "User not found" });

    await logAction(req.user.tenantId, req.user.userId, 'UPDATE_USER', 'user', userId);
    res.json({ success: true, message: "User updated successfully", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 11: Delete User (Completed)
exports.deleteUser = async (req, res) => {
  const { userId } = req.params;
  const currentUserId = req.user.userId;

  if (userId === currentUserId) {
    return res.status(403).json({ success: false, message: "Cannot delete yourself" });
  }

  try {
    const result = await db.query('DELETE FROM users WHERE id = $1 AND tenant_id = $2 RETURNING id', [userId, req.user.tenantId]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "User not found" });

    await logAction(req.user.tenantId, currentUserId, 'DELETE_USER', 'user', userId);
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};