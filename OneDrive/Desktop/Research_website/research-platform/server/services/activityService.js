const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ req, action, entityType = '', entityId = '', details = '' }) => {
  try {
    await ActivityLog.create({
      admin: req.admin?._id,
      adminEmail: req.admin?.email || 'system',
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      details,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || '',
    });
  } catch (err) {
    console.error('Failed to write activity log:', err.message);
  }
};

module.exports = { logActivity };
