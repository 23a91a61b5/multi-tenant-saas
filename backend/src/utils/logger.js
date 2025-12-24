const db = require('../config/db');

const logAction = async (tenantId, userId, action, entityType, entityId) => {
  try {
    await db.query(
      `INSERT INTO audit_logs (tenant_id, user_id, action, entity_type, entity_id) 
       VALUES ($1, $2, $3, $4, $5)`,
      [tenantId, userId, action, entityType, entityId]
    );
  } catch (err) {
    console.error("Audit Log Error:", err);
  }
};

module.exports = { logAction };