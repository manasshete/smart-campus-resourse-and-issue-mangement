import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Issue } from '../models/Issue.js';
import { Resource } from '../models/Resource.js';
import { User } from '../models/User.js';

function daysParams(req, def = 30) {
  const raw = req.query.days || req.query.period;
  const n = Math.min(365, Math.max(1, parseInt(raw || def, 10) || def));
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - n);
  return { days: n, start, end };
}

export async function overview(req, res, next) {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const totalResources = await Resource.countDocuments();

    const [students, faculty, maintenance, admins] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'faculty', isActive: true }),
      User.countDocuments({ role: 'maintenance', isActive: true }),
      User.countDocuments({ role: 'admin', isActive: true }),
    ]);

    const totalUsersActive = await User.countDocuments({ isActive: true });

    const bookingsToday = await Booking.countDocuments({
      date: { $gte: todayStart, $lte: todayEnd },
      status: { $nin: ['cancelled'] },
    });

    const bookingsThisWeek = await Booking.countDocuments({
      createdAt: { $gte: weekStart },
      status: { $nin: ['cancelled'] },
    });

    const openIssues = await Issue.countDocuments({
      status: { $nin: ['resolved', 'closed'] },
    });

    const resolvedThisWeek = await Issue.countDocuments({
      status: 'resolved',
      resolvedAt: { $gte: weekStart },
    });

    const resourcesUnderMaintenance = await Resource.countDocuments({
      status: 'under_maintenance',
    });

    const resolvedIssues = await Issue.find({
      status: 'resolved',
      resolvedAt: { $gte: weekStart },
    }).select('createdAt resolvedAt');

    let avgResolutionMs = 0;
    if (resolvedIssues.length) {
      const sum = resolvedIssues.reduce((acc, i) => {
        return acc + (new Date(i.resolvedAt) - new Date(i.createdAt));
      }, 0);
      avgResolutionMs = sum / resolvedIssues.length;
    }

    const avgResolutionTimeHours = avgResolutionMs / (1000 * 60 * 60);

    return res.json({
      success: true,
      data: {
        totalResources,
        totalUsers: {
          total: totalUsersActive,
          students,
          faculty,
          maintenance,
          admins,
        },
        bookingsToday,
        bookingsThisWeek,
        openIssues,
        resolvedThisWeek,
        resourcesUnderMaintenance,
        avgResolutionTimeHours: Number(avgResolutionTimeHours.toFixed(2)),
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function resourceUtilization(req, res, next) {
  try {
    const { days, start, end } = daysParams(req, 30);

    const resources = await Resource.find().select('_id name type').lean();
    const bookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
    }).select('resource duration');

    const minutesMap = {};
    for (const r of resources) minutesMap[r._id.toString()] = { resourceId: r._id, resourceName: r.name, type: r.type, minutes: 0 };

    for (const b of bookings) {
      const key = String(b.resource);
      if (!minutesMap[key]) continue;
      minutesMap[key].minutes += b.duration || 0;
    }

    const workingHoursPerDay = 12;
    const denomMinutes = days * workingHoursPerDay * 60;

    const data = Object.values(minutesMap).map((row) => {
      const totalHoursBooked = row.minutes / 60;
      const utilizationPercent = denomMinutes
        ? Math.min(100, Math.round((row.minutes / denomMinutes) * 1000) / 10)
        : 0;
      return {
        resourceId: row.resourceId,
        resourceName: row.resourceName,
        type: row.type,
        totalBookings: bookings.filter((x) => String(x.resource) === String(row.resourceId)).length,
        totalHoursBooked: Number(totalHoursBooked.toFixed(2)),
        utilizationPercent,
      };
    });

    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function bookingTrends(req, res, next) {
  try {
    const { days, start, end } = daysParams(req, 30);

    const bookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
    }).select('createdAt');

    const perDay = {};
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      perDay[key] = 0;
    }
    for (const b of bookings) {
      const key = new Date(b.createdAt).toISOString().slice(0, 10);
      if (perDay[key] !== undefined) perDay[key] += 1;
    }

    const data = Object.entries(perDay).map(([date, count]) => ({ date, count }));
    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function issueFrequency(req, res, next) {
  try {
    const { start, end } = daysParams(req, 30);

    const issues = await Issue.find({ createdAt: { $gte: start, $lte: end } });

    const byCategory = {};
    const byPriority = {};
    const byStatus = {};

    for (const i of issues) {
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
      byPriority[i.priority] = (byPriority[i.priority] || 0) + 1;
      byStatus[i.status] = (byStatus[i.status] || 0) + 1;
    }

    return res.json({
      success: true,
      data: {
        byCategory: Object.entries(byCategory).map(([category, count]) => ({ category, count })),
        byPriority: Object.entries(byPriority).map(([priority, count]) => ({ priority, count })),
        byStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function resolutionTime(req, res, next) {
  try {
    const { days, start, end } = daysParams(req, 30);

    const issues = await Issue.find({
      status: 'resolved',
      resolvedAt: { $gte: start, $lte: end },
    });

    const buckets = { low: [], medium: [], high: [], critical: [] };
    for (const i of issues) {
      const hrs = (new Date(i.resolvedAt) - new Date(i.createdAt)) / (1000 * 60 * 60);
      if (buckets[i.priority]) buckets[i.priority].push(hrs);
    }

    const data = ['low', 'medium', 'high', 'critical'].map((priority) => {
      const arr = buckets[priority];
      if (!arr.length) {
        return { priority, avgHours: 0, minHours: 0, maxHours: 0, totalResolved: 0 };
      }
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      return {
        priority,
        avgHours: Number(avg.toFixed(2)),
        minHours: Number(Math.min(...arr).toFixed(2)),
        maxHours: Number(Math.max(...arr).toFixed(2)),
        totalResolved: arr.length,
      };
    });

    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function topResources(req, res, next) {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 5));
    const { days, start, end } = daysParams(req, 30);

    const bookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
    }).select('resource duration');

    const counts = {};
    const minutes = {};
    for (const b of bookings) {
      const id = String(b.resource);
      counts[id] = (counts[id] || 0) + 1;
      minutes[id] = (minutes[id] || 0) + (b.duration || 0);
    }

    const ids = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, limit);

    const resources = await Resource.find({ _id: { $in: ids } }).select('name type');
    const map = {};
    resources.forEach((r) => {
      map[String(r._id)] = r;
    });

    const denomMinutes = days * 12 * 60;
    const data = ids.map((id) => {
      const r = map[id];
      const utilPct = denomMinutes ? Math.min(100, Math.round(((minutes[id] || 0) / denomMinutes) * 1000) / 10) : 0;
      return {
        resourceId: id,
        resourceName: r?.name || '',
        type: r?.type || '',
        bookingCount: counts[id],
        utilizationPercent: utilPct,
      };
    });

    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function userActivity(req, res, next) {
  try {
    const { days, start } = daysParams(req, 30);

    const aggBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: start }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$bookedBy', bookingCount: { $sum: 1 } } },
    ]);

    const aggIssues = await Issue.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: '$reportedBy', issueCount: { $sum: 1 } } },
    ]);

    const userIds = new Set([
      ...aggBookings.map((x) => String(x._id)),
      ...aggIssues.map((x) => String(x._id)),
    ]);

    const oidList = [...userIds].filter((id) => mongoose.isValidObjectId(id)).map((id) => new mongoose.Types.ObjectId(id));

    if (!oidList.length) {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const newUsersThisMonth = await User.countDocuments({ createdAt: { $gte: monthStart } });
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const activeBookingUsers = await Booking.distinct('bookedBy', {
        createdAt: { $gte: weekAgo },
      });
      const activeIssueUsers = await Issue.distinct('reportedBy', {
        createdAt: { $gte: weekAgo },
      });
      const activeUsersThisWeek = new Set([
        ...activeBookingUsers.map(String),
        ...activeIssueUsers.map(String),
      ]).size;

      return res.json({
        success: true,
        data: {
          mostActiveUsers: [],
          newUsersThisMonth,
          activeUsersThisWeek,
        },
        message: 'OK',
      });
    }

    const users = await User.find({ _id: { $in: oidList } }).select('name role');

    const bcMap = Object.fromEntries(aggBookings.map((x) => [String(x._id), x.bookingCount]));
    const icMap = Object.fromEntries(aggIssues.map((x) => [String(x._id), x.issueCount]));

    const mostActiveUsers = users
      .map((u) => ({
        userId: u._id,
        name: u.name,
        role: u.role,
        bookingCount: bcMap[String(u._id)] || 0,
        issueCount: icMap[String(u._id)] || 0,
      }))
      .sort((a, b) => b.bookingCount + b.issueCount - (a.bookingCount + a.issueCount))
      .slice(0, 15);

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const newUsersThisMonth = await User.countDocuments({ createdAt: { $gte: monthStart } });

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const activeBookingUsers = await Booking.distinct('bookedBy', {
      createdAt: { $gte: weekAgo },
    });
    const activeIssueUsers = await Issue.distinct('reportedBy', {
      createdAt: { $gte: weekAgo },
    });
    const activeUsersThisWeek = new Set([
      ...activeBookingUsers.map(String),
      ...activeIssueUsers.map(String),
    ]).size;

    return res.json({
      success: true,
      data: {
        mostActiveUsers,
        newUsersThisMonth,
        activeUsersThisWeek,
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}
