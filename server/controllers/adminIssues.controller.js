import { Parser } from 'json2csv';
import { Issue } from '../models/Issue.js';
import { MaintenanceLog } from '../models/MaintenanceLog.js';
import { Resource } from '../models/Resource.js';
import { User } from '../models/User.js';
import { ISSUE_PRIORITIES } from '../config/constants.js';
import { getPagination } from '../utils/pagination.js';
import { sendNotification } from '../utils/sendNotification.js';

function adminIssueQuery(req) {
  const { status, priority, category, resourceId, assignedTo, dateFrom, dateTo } = req.query;
  const q = {};
  if (status) q.status = status;
  if (priority) q.priority = priority;
  if (category) q.category = category;
  if (resourceId) q.resource = resourceId;
  if (assignedTo) q.assignedTo = assignedTo;
  if (dateFrom || dateTo) {
    q.createdAt = {};
    if (dateFrom) q.createdAt.$gte = new Date(dateFrom);
    if (dateTo) q.createdAt.$lte = new Date(dateTo);
  }
  return q;
}

export async function listIssues(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req);
    const q = adminIssueQuery(req);

    const [issues, total] = await Promise.all([
      Issue.find(q)
        .populate('resource', 'name building type status')
        .populate('reportedBy', 'name role email avatar')
        .populate('assignedTo', 'name email avatar')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Issue.countDocuments(q),
    ]);

    const ids = issues.map((i) => i._id);
    const logs = await MaintenanceLog.find({ issue: { $in: ids } })
      .sort({ createdAt: -1 })
      .populate('updatedBy', 'name avatar');

    const latestByIssue = {};
    for (const log of logs) {
      const key = String(log.issue);
      if (!latestByIssue[key]) latestByIssue[key] = log;
    }

    const data = issues.map((issue) => ({
      ...issue.toObject(),
      latestLog: latestByIssue[String(issue._id)] || null,
    }));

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

export async function assignIssue(req, res, next) {
  try {
    const { assignedTo } = req.body;
    if (!assignedTo) {
      return res.status(400).json({ success: false, error: 'assignedTo required' });
    }

    const staff = await User.findById(assignedTo);
    if (!staff || staff.role !== 'maintenance') {
      return res.status(400).json({
        success: false,
        error: 'Issue can only be assigned to maintenance staff.',
      });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    const prevStatus = issue.status;
    issue.assignedTo = staff._id;
    issue.status = 'assigned';
    await issue.save();

    await MaintenanceLog.create({
      issue: issue._id,
      updatedBy: req.user.id,
      previousStatus: prevStatus,
      newStatus: 'assigned',
      notes: `Assigned to ${staff.name}`,
    });

    await sendNotification({
      recipient: staff._id,
      type: 'issue_assigned',
      title: 'Issue assigned to you',
      message: `"${issue.title}" — please review.`,
      relatedId: issue._id,
      relatedModel: 'Issue',
    }).catch(() => {});

    const populated = await Issue.findById(issue._id)
      .populate('resource', 'name building type status')
      .populate('reportedBy', 'name role avatar')
      .populate('assignedTo', 'name email avatar');

    return res.json({ success: true, data: populated, message: 'Assigned' });
  } catch (e) {
    next(e);
  }
}

export async function updateIssueStatus(req, res, next) {
  try {
    const { status, notes } = req.body;
    if (!status) return res.status(400).json({ success: false, error: 'status required' });

    const issue = await Issue.findById(req.params.id).populate('resource');
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    const prevStatus = issue.status;
    issue.status = status;
    if (typeof notes === 'string') issue.resolutionNotes = notes.trim() || issue.resolutionNotes;

    if (status === 'resolved') {
      issue.resolvedAt = new Date();
      await Resource.findByIdAndUpdate(issue.resource._id || issue.resource, {
        status: 'available',
      });
    }

    await issue.save();

    await MaintenanceLog.create({
      issue: issue._id,
      updatedBy: req.user.id,
      previousStatus: prevStatus,
      newStatus: status,
      notes: notes || '',
    });

    const populated = await Issue.findById(issue._id)
      .populate('resource', 'name building type status')
      .populate('reportedBy', 'name role avatar')
      .populate('assignedTo', 'name email avatar');

    return res.json({ success: true, data: populated, message: 'Status updated' });
  } catch (e) {
    next(e);
  }
}

export async function updateIssuePriority(req, res, next) {
  try {
    const { priority } = req.body;
    if (!priority || !ISSUE_PRIORITIES.includes(priority)) {
      return res.status(400).json({ success: false, error: 'Invalid priority' });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    issue.priority = priority;
    await issue.save();

    if (['high', 'critical'].includes(priority)) {
      await Resource.findByIdAndUpdate(issue.resource, { status: 'under_maintenance' });
    }

    const populated = await Issue.findById(issue._id)
      .populate('resource', 'name building type status')
      .populate('reportedBy', 'name role avatar')
      .populate('assignedTo', 'name email avatar');

    return res.json({ success: true, data: populated, message: 'Priority updated' });
  } catch (e) {
    next(e);
  }
}

export async function deleteIssue(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });
    if (!['resolved', 'closed'].includes(issue.status)) {
      return res.status(400).json({
        success: false,
        error: 'Only resolved or closed issues can be deleted.',
      });
    }
    await MaintenanceLog.deleteMany({ issue: issue._id });
    await Issue.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Issue deleted' });
  } catch (e) {
    next(e);
  }
}

export async function exportIssues(req, res, next) {
  try {
    const q = adminIssueQuery(req);
    const issues = await Issue.find(q)
      .populate('resource', 'name building')
      .populate('reportedBy', 'name email role')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(5000);

    const rows = issues.map((i) => {
      let resolutionHrs = '';
      if (i.resolvedAt && i.createdAt) {
        resolutionHrs = (
          (new Date(i.resolvedAt) - new Date(i.createdAt)) /
          (1000 * 60 * 60)
        ).toFixed(2);
      }
      return {
        issueId: String(i._id),
        title: i.title,
        category: i.category,
        priority: i.priority,
        status: i.status,
        resource: i.resource?.name || '',
        reportedBy: i.reportedBy?.email || '',
        assignedTo: i.assignedTo?.email || '',
        createdAt: i.createdAt?.toISOString?.() || '',
        resolvedAt: i.resolvedAt?.toISOString?.() || '',
        resolutionHours: resolutionHrs,
      };
    });

    const fields = [
      'issueId',
      'title',
      'category',
      'priority',
      'status',
      'resource',
      'reportedBy',
      'assignedTo',
      'createdAt',
      'resolvedAt',
      'resolutionHours',
    ];
    const parser = new Parser({ fields });
    const csv = parser.parse(rows.length ? rows : [{}]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="scrims-issues.csv"');
    return res.send(csv);
  } catch (e) {
    next(e);
  }
}
