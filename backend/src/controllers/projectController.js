const db = require('../config/db');
const { logAction } = require('../utils/logger');

exports.createProject = async (req, res) => {
  const { name, description } = req.body;
  const { tenantId, userId } = req.user;

  try {
    // 1. Check Plan Limits
    const tenantData = await db.query('SELECT max_projects FROM tenants WHERE id = $1', [tenantId]);
    const projectCount = await db.query('SELECT COUNT(*) FROM projects WHERE tenant_id = $1', [tenantId]);

    if (parseInt(projectCount.rows[0].count) >= tenantData.rows[0].max_projects) {
      return res.status(403).json({ success: false, message: "Project limit reached" });
    }

    // 2. Create Project
    const newProject = await db.query(
      `INSERT INTO projects (tenant_id, name, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *`,
      [tenantId, name, description, userId]
    );

    await logAction(tenantId, userId, 'CREATE_PROJECT', 'project', newProject.rows[0].id);

    res.status(201).json({ success: true, data: newProject.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.listProjects = async (req, res) => {
  const { tenantId } = req.user; // Automatically isolated by tenantId from JWT
  try {
    const result = await db.query(
      `SELECT p.*, u.full_name as creator_name 
       FROM projects p 
       JOIN users u ON p.created_by = u.id 
       WHERE p.tenant_id = $1`, 
      [tenantId]
    );
    res.json({ success: true, data: { projects: result.rows } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};