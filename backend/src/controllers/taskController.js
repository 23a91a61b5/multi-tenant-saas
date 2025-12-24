const db = require('../config/db');
const { logAction } = require('../utils/logger');

// API 16: Create Task
exports.createTask = async (req, res) => {
  const { projectId } = req.params;
  const { title, description, assignedTo, priority, dueDate } = req.body;

  try {
    // 1. Verify project exists and belongs to user's tenant
    const project = await db.query(
      'SELECT tenant_id FROM projects WHERE id = $1 AND tenant_id = $2', 
      [projectId, req.user.tenantId]
    );
    
    if (project.rows.length === 0) {
      return res.status(403).json({ success: false, message: "Unauthorized project access" });
    }

    // 2. If assignedTo is provided, verify that user belongs to the same tenant
    if (assignedTo) {
      const assignedUser = await db.query(
        'SELECT id FROM users WHERE id = $1 AND tenant_id = $2',
        [assignedTo, req.user.tenantId]
      );
      if (assignedUser.rows.length === 0) {
        return res.status(400).json({ success: false, message: "Assigned user must belong to your organization" });
      }
    }

    // 3. Insert Task
    const newTask = await db.query(
      `INSERT INTO tasks (project_id, tenant_id, title, description, assigned_to, priority, due_date) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [projectId, req.user.tenantId, title, description, assignedTo, priority, dueDate]
    );

    await logAction(req.user.tenantId, req.user.userId, 'CREATE_TASK', 'task', newTask.rows[0].id);
    
    res.status(201).json({ success: true, data: newTask.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 17: List Project Tasks
exports.listProjectTasks = async (req, res) => {
  const { projectId } = req.params;
  const { status, assignedTo, priority } = req.query;

  try {
    // Verify project belongs to tenant
    const project = await db.query('SELECT id FROM projects WHERE id = $1 AND tenant_id = $2', [projectId, req.user.tenantId]);
    if (project.rows.length === 0) return res.status(403).json({ success: false, message: "Unauthorized" });

    let query = `
      SELECT t.*, u.full_name as "assignedUserName" 
      FROM tasks t 
      LEFT JOIN users u ON t.assigned_to = u.id 
      WHERE t.project_id = $1 AND t.tenant_id = $2
    `;
    let params = [projectId, req.user.tenantId];

    if (status) { params.push(status); query += ` AND t.status = $${params.length}`; }
    if (priority) { params.push(priority); query += ` AND t.priority = $${params.length}`; }

    const result = await db.query(query + " ORDER BY t.priority DESC, t.due_date ASC", params);
    res.json({ success: true, data: { tasks: result.rows } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 18: Update Task Status Only
exports.updateTaskStatus = async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  try {
    const result = await db.query(
      'UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3 RETURNING *',
      [status, taskId, req.user.tenantId]
    );

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "Task not found" });
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// API 19: Full Task Update
exports.updateTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, description, status, priority, assignedTo, dueDate } = req.body;

  try {
    // Check if assignedTo user belongs to same tenant
    if (assignedTo) {
      const userCheck = await db.query('SELECT id FROM users WHERE id = $1 AND tenant_id = $2', [assignedTo, req.user.tenantId]);
      if (userCheck.rows.length === 0) return res.status(400).json({ success: false, message: "Invalid assigned user" });
    }

    const result = await db.query(
      `UPDATE tasks SET 
        title = COALESCE($1, title), 
        description = COALESCE($2, description), 
        status = COALESCE($3, status), 
        priority = COALESCE($4, priority), 
        assigned_to = $5, 
        due_date = $6, 
        updated_at = NOW() 
       WHERE id = $7 AND tenant_id = $8 RETURNING *`,
      [title, description, status, priority, assignedTo, dueDate, taskId, req.user.tenantId]
    );

    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "Task not found" });

    await logAction(req.user.tenantId, req.user.userId, 'UPDATE_TASK', 'task', taskId);
    res.json({ success: true, message: "Task updated successfully", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};