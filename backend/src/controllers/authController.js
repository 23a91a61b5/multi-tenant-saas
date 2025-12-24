const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    // 1. Find User (Left Join so Super Admin with NULL tenant_id still works)
    const result = await db.query(
      `SELECT u.*, t.name as "tenantName", t.subdomain 
       FROM users u 
       LEFT JOIN tenants t ON u.tenant_id = t.id 
       WHERE u.email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = result.rows[0];

    // 2. Check Password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // 3. Generate Token
    const token = jwt.sign(
      { userId: user.id, tenantId: user.tenant_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 4. Return correct role and user data
    // Standardized to 'fullName' to match Navbar.js and getMe
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name, 
          role: user.role, 
          tenantId: user.tenant_id,
          tenantName: user.tenantName
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getMe = async (req, res) => {
  try {
    // Use LEFT JOIN so Super Admin (tenant_id = NULL) is not excluded
    const result = await db.query(
      `SELECT u.id, u.email, u.full_name as "fullName", u.role, u.tenant_id as "tenantId",
              t.name as "tenantName", t.subdomain
       FROM users u 
       LEFT JOIN tenants t ON u.tenant_id = t.id 
       WHERE u.id = $1`, 
      [req.user.userId]
    );

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "User not found" });
    
    const user = result.rows[0];
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        tenant: user.tenantId ? { id: user.tenantId, name: user.tenantName, subdomain: user.subdomain } : null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.logout = async (req, res) => {
  res.json({ success: true, message: "Logged out successfully" });
};