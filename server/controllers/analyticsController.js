import { Booking } from '../models/Booking.js';
import { Issue } from '../models/Issue.js';
import { Resource } from '../models/Resource.js';

function daysRange(n) {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - n);
  return { start, end };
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

    const bookingsToday = await Booking.countDocuments({
      date: { $gte: todayStart, $lte: todayEnd },
      status: { $nin: ['cancelled'] },
    });

    const openIssues = await Issue.countDocuments({
      status: { $nin: ['resolved', 'closed'] },
    });

    const resolvedWeek = await Issue.countDocuments({
      status: 'resolved',
      resolvedAt: { $gte: weekStart },
    });

    return res.json({
      success: true,
      data: {
        totalResources,
        bookingsToday,
        openIssues,
        resolvedThisWeek: resolvedWeek,
      },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function resourceUtilization(req, res, next) {
  try {
    const { start, end } = daysRange(30);
    const resources = await Resource.find();
    const bookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
    });

    const minutesPerResource = {};
    for (const r of resources) minutesPerResource[r._id.toString()] = { total: 0, name: r.name };

    for (const b of bookings) {
      const key = String(b.resource);
      if (!minutesPerResource[key]) continue;
      minutesPerResource[key].total += b.duration || 0;
    }

    const maxMinutes = 30 * 24 * 60;
    const data = Object.values(minutesPerResource).map((x) => ({
      name: x.name,
      utilizationPct: Math.min(100, Math.round((x.total / maxMinutes) * 100)),
    }));

    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function issueFrequency(req, res, next) {
  try {
    const { start, end } = daysRange(30);
    const issues = await Issue.find({ createdAt: { $gte: start, $lte: end } });
    const byCat = {};
    const byPri = {};
    for (const i of issues) {
      byCat[i.category] = (byCat[i.category] || 0) + 1;
      const k = `${i.category}:${i.priority}`;
      byPri[k] = (byPri[k] || 0) + 1;
    }
    return res.json({
      success: true,
      data: { byCategory: byCat, byCategoryPriority: byPri, issues },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function resolutionTime(req, res, next) {
  try {
    const { start, end } = daysRange(30);
    const issues = await Issue.find({
      status: 'resolved',
      resolvedAt: { $gte: start, $lte: end },
    });
    const buckets = { low: [], medium: [], high: [], critical: [] };
    for (const i of issues) {
      const hrs =
        (new Date(i.resolvedAt) - new Date(i.createdAt)) / (1000 * 60 * 60);
      if (buckets[i.priority]) buckets[i.priority].push(hrs);
    }
    const data = Object.entries(buckets).map(([priority, arr]) => ({
      priority,
      avgHours: arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0,
    }));
    return res.json({ success: true, data, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function bookingTrends(req, res, next) {
  try {
    const { start, end } = daysRange(30);
    const bookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
    });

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
