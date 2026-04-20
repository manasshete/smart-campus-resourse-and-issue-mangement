import { Issue } from '../models/Issue.js';
import { MaintenanceLog } from '../models/MaintenanceLog.js';
import { User } from '../models/User.js';
import { getPagination } from '../utils/pagination.js';

export async function listLogs(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const [data, total] = await Promise.all([
      MaintenanceLog.find()
        .populate('issue')
        .populate('updatedBy', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      MaintenanceLog.countDocuments(),
    ]);
    return res.json({
      success: true,
      data,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function addLog(req, res, next) {
  try {
    const log = await MaintenanceLog.create({
      ...req.body,
      updatedBy: req.user.id,
    });
    await log.populate('issue');
    await log.populate('updatedBy', 'name email');
    return res.status(201).json({ success: true, data: log, message: 'Log added' });
  } catch (e) {
    next(e);
  }
}

export async function listStaff(req, res, next) {
  try {
    const staff = await User.find({ role: 'maintenance', isActive: true }).select(
      'name email avatar department'
    );
    return res.json({ success: true, data: staff, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function dashboard(req, res, next) {
  try {
    const userId = req.user.id;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const assignedToMe = await Issue.countDocuments({
      assignedTo: userId,
      status: { $nin: ['resolved', 'closed'] },
    });

    const inProgress = await Issue.countDocuments({
      assignedTo: userId,
      status: 'in_progress',
    });

    const resolvedToday = await Issue.countDocuments({
      assignedTo: userId,
      status: 'resolved',
      resolvedAt: { $gte: startOfDay, $lte: endOfDay },
    });

    const logs = await MaintenanceLog.find({ updatedBy: userId }).sort({
      createdAt: -1,
    });
    let avgResolution = 0;
    const resolvedIssues = await Issue.find({
      assignedTo: userId,
      status: 'resolved',
      resolvedAt: { $exists: true },
    }).limit(50);
    if (resolvedIssues.length) {
      const sum = resolvedIssues.reduce((acc, iss) => {
        const delta =
          new Date(iss.resolvedAt).getTime() - new Date(iss.createdAt).getTime();
        return acc + delta;
      }, 0);
      avgResolution = Math.round(sum / resolvedIssues.length / 60000);
    }

    return res.json({
      success: true,
      data: {
        assignedToMe,
        inProgress,
        resolvedToday,
        avgResolutionMinutes: avgResolution,
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}
