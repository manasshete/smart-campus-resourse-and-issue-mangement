import { Issue } from '../models/Issue.js';
import { MaintenanceLog } from '../models/MaintenanceLog.js';
import { User } from '../models/User.js';
import { uploadIssuePhotos } from '../utils/cloudinaryUpload.js';
import { sendNotification } from '../utils/sendNotification.js';
import { getPagination } from '../utils/pagination.js';

function listQueryForRole(role, userId) {
  if (role === 'admin' || role === 'faculty' || role === 'maintenance') return {};
  if (role === 'student') return { reportedBy: userId };
  return {};
}

export async function listIssues(req, res, next) {
  try {
    if (req.query.format === 'csv') {
      return await exportIssuesCsv(req, res, next);
    }
    const { page, limit, skip } = getPagination(req);
    const { status, priority, resource, startDate, endDate } = req.query;
    const base = listQueryForRole(req.user.role, req.user.id);
    const q = { ...base };
    if (status) q.status = status;
    if (priority) q.priority = priority;
    if (resource) q.resource = resource;
    if (startDate || endDate) {
      q.createdAt = {};
      if (startDate) q.createdAt.$gte = new Date(startDate);
      if (endDate) q.createdAt.$lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      Issue.find(q)
        .populate('resource')
        .populate('reportedBy', 'name email avatar')
        .populate('assignedTo', 'name email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Issue.countDocuments(q),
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

async function exportIssuesCsv(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    const { status, priority, resource, startDate, endDate } = req.query;
    const q = {};
    if (status) q.status = status;
    if (priority) q.priority = priority;
    if (resource) q.resource = resource;
    if (startDate || endDate) {
      q.createdAt = {};
      if (startDate) q.createdAt.$gte = new Date(startDate);
      if (endDate) q.createdAt.$lte = new Date(endDate);
    }
    const issues = await Issue.find(q)
      .populate('resource')
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    const esc = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const header = [
      'id',
      'title',
      'status',
      'priority',
      'category',
      'resource',
      'reportedBy',
      'assignedTo',
      'createdAt',
    ].join(',');
    const lines = issues.map((i) =>
      [
        esc(i._id),
        esc(i.title),
        esc(i.status),
        esc(i.priority),
        esc(i.category),
        esc(i.resource?.name),
        esc(i.reportedBy?.email),
        esc(i.assignedTo?.email),
        esc(i.createdAt?.toISOString()),
      ].join(',')
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="issues.csv"');
    return res.send([header, ...lines].join('\n'));
  } catch (e) {
    next(e);
  }
}

export async function getIssue(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('resource')
      .populate('reportedBy', 'name email avatar')
      .populate('assignedTo', 'name email avatar');

    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    if (req.user.role === 'student' && issue.reportedBy._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    const logs = await MaintenanceLog.find({ issue: issue._id })
      .populate('updatedBy', 'name email avatar')
      .sort({ createdAt: 1 });

    return res.json({
      success: true,
      data: { issue, logs },
      message: 'OK',
    });
  } catch (e) {
    next(e);
  }
}

export async function createIssue(req, res, next) {
  try {
    let photos = [];
    if (req.files?.length) {
      photos = await uploadIssuePhotos(req.files);
    }

    const issue = await Issue.create({
      ...req.body,
      reportedBy: req.user.id,
      photos,
    });

    await issue.populate('resource');

    const admins = await User.find({ role: 'admin', isActive: true });
    await Promise.all(
      admins.map((a) =>
        sendNotification({
          recipient: a._id,
          type: 'issue_reported',
          title: 'New issue reported',
          message: issue.title,
          relatedId: issue._id,
          relatedModel: 'Issue',
        })
      )
    );

    await sendNotification({
      recipient: req.user.id,
      type: 'issue_reported',
      title: 'Issue submitted',
      message: 'Your issue report has been received.',
      relatedId: issue._id,
      relatedModel: 'Issue',
    });

    return res.status(201).json({
      success: true,
      data: issue,
      message: 'Issue reported',
    });
  } catch (e) {
    next(e);
  }
}

export async function updateIssue(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    if (
      req.user.role === 'student' &&
      issue.reportedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    const prevStatus = issue.status;
    Object.assign(issue, req.body);
    await issue.save();

    if (prevStatus !== issue.status) {
      await sendNotification({
        recipient: issue.reportedBy,
        type: 'issue_status_changed',
        title: 'Issue status updated',
        message: `Status is now ${issue.status}.`,
        relatedId: issue._id,
        relatedModel: 'Issue',
      });
    }

    await issue.populate('resource');
    await issue.populate('assignedTo', 'name email avatar');

    return res.json({ success: true, data: issue, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}

export async function deleteIssue(req, res, next) {
  try {
    await Issue.findByIdAndDelete(req.params.id);
    return res.json({ success: true, data: null, message: 'Deleted' });
  } catch (e) {
    next(e);
  }
}

export async function assignIssue(req, res, next) {
  try {
    const { assignedTo } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    const prevStatus = issue.status;
    issue.assignedTo = assignedTo;
    if (issue.status === 'reported') issue.status = 'assigned';
    await issue.save();

    await sendNotification({
      recipient: assignedTo,
      type: 'issue_assigned',
      title: 'Issue assigned to you',
      message: issue.title,
      relatedId: issue._id,
      relatedModel: 'Issue',
    });

    await MaintenanceLog.create({
      issue: issue._id,
      updatedBy: req.user.id,
      previousStatus: prevStatus,
      newStatus: issue.status,
      notes: 'Assignment updated',
    });

    return res.json({ success: true, data: issue, message: 'Assigned' });
  } catch (e) {
    next(e);
  }
}

export async function resolveIssue(req, res, next) {
  try {
    const { resolutionNotes, timeSpent } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ success: false, error: 'Not found' });

    const prevStatus = issue.status;
    issue.status = 'resolved';
    issue.resolutionNotes = resolutionNotes || '';
    await issue.save();

    await MaintenanceLog.create({
      issue: issue._id,
      updatedBy: req.user.id,
      previousStatus: prevStatus,
      newStatus: 'resolved',
      notes: resolutionNotes || '',
      timeSpent: Number(timeSpent) || 0,
    });

    await sendNotification({
      recipient: issue.reportedBy,
      type: 'issue_resolved',
      title: 'Issue resolved',
      message: issue.title,
      relatedId: issue._id,
      relatedModel: 'Issue',
    });

    return res.json({ success: true, data: issue, message: 'Resolved' });
  } catch (e) {
    next(e);
  }
}
