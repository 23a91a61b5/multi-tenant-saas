const db = require('../config/db');
const { logAction } = require('../utils/logger');

// API 5: Get Tenant Details
exports.getTenantDetails = async (req, res) => {
  const { tenantId } = req.params;
  
  // Security: Only allow if user belongs to this tenant OR is super_admin
  if (req.user.role !== 'super_admin' && req.user.tenantId !== tenantId) {
    return res.status(403).json({ success: false, message: "Unauthorized access" });
  }

  try {
    const tenant = await db.query('SELECT * FROM tenants WHERE id = $1', [tenantId]);
    if (tenant.rows.length === 0) return res.status(404).json({ success: false, message: "Tenant not found" });

    // Calculate Stats
    const usersCount = await db.query('SELECT COUNT(*) FROM users WHERE tenant_id = $1', [tenantId]);
    const projectsCount = await db.query('SELECT COUNT(*) FROM projects WHERE tenant_id = $1', [tenantId]);

    res.json({
      success: true,
      data: {
        ...tenant.rows[0],
        stats: {
          totalUsers: parseInt(usersCount.rows[0].count),
          totalProjects: parseInt(projectsCount.rows[0].count)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 6: Update Tenant
exports.updateTenant = async (req, res) => {
  const { tenantId } = req.params;
  const { name, status, subscriptionPlan, maxUsers, maxProjects } = req.body;

  try {
    // Logic: Tenant Admin can only update 'name'. Super Admin can update everything.
    if (req.user.role === 'tenant_admin') {
      await db.query('UPDATE tenants SET name = $1, updated_at = NOW() WHERE id = $2', [name, tenantId]);
    } else if (req.user.role === 'super_admin') {
      await db.query(
        `UPDATE tenants SET name = $1, status = $2, subscription_plan = $3, 
         max_users = $4, max_projects = $5, updated_at = NOW() WHERE id = $6`,
        [name, status, subscriptionPlan, maxUsers, maxProjects, tenantId]
      );
    }

    await logAction(tenantId, req.user.userId, 'UPDATE_TENANT', 'tenant', tenantId);
    res.json({ success: true, message: "Tenant updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

// API 7: List All Tenants (Super Admin Only)
exports.listAllTenants = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM tenants ORDER BY created_at DESC');
    res.json({ success: true, data: { tenants: result.rows } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};