const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ActivityLog = require('../models/ActivityLog');
const { COOKIE_NAME } = require('../middleware/auth');
const { logActivity } = require('../services/activityService');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const isCrossSiteProduction = () =>
  process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

const cookieOptions = () => {
  const crossSiteProd = isCrossSiteProduction();
  return {
    httpOnly: true,
    sameSite: crossSiteProd ? 'none' : 'lax',
    secure: crossSiteProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid editorial credentials.',
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid editorial credentials.',
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signToken(admin._id);
    res.cookie(COOKIE_NAME, token, cookieOptions());

    await logActivity({
      req: { ...req, admin },
      action: 'ADMIN_LOGIN',
      entityType: 'Admin',
      entityId: admin._id,
      details: `Admin ${admin.email} signed in`,
    });

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          title: admin.title,
          bio: admin.bio,
          avatarUrl: admin.avatarUrl,
          lastLoginAt: admin.lastLoginAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  const crossSiteProd = isCrossSiteProduction();
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: crossSiteProd ? 'none' : 'lax',
    secure: crossSiteProd,
    path: '/',
  });
  res.json({ success: true, message: 'Signed out successfully.' });
};

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    data: {
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
        title: req.admin.title,
        bio: req.admin.bio,
        avatarUrl: req.admin.avatarUrl,
        lastLoginAt: req.admin.lastLoginAt,
      },
    },
  });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, title, bio } = req.body;
    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found.' });
    }
    if (name) admin.name = name.trim();
    if (title !== undefined) admin.title = title.trim();
    if (bio !== undefined) admin.bio = bio.trim();

    await admin.save();
    await logActivity({
      req,
      action: 'PROFILE_UPDATED',
      entityType: 'Admin',
      entityId: admin._id,
      details: 'Updated editorial profile',
    });

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          title: admin.title,
          bio: admin.bio,
          avatarUrl: admin.avatarUrl,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Current password and a new password (min 8 chars) are required.',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    admin.password = newPassword;
    await admin.save();

    await logActivity({
      req,
      action: 'PASSWORD_CHANGED',
      entityType: 'Admin',
      entityId: admin._id,
      details: 'Admin changed password',
    });

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.getActivityLogs = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const logs = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
