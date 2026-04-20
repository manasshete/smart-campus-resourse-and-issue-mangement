import mongoose from 'mongoose';
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES, ISSUE_STATUSES } from '../config/constants.js';
import { Resource } from './Resource.js';

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: 'medium',
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'reported',
    },
    category: {
      type: String,
      enum: ISSUE_CATEGORIES,
      required: true,
    },
    photos: [{ type: String }],
    resolutionNotes: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

issueSchema.pre('save', async function (next) {
  try {
    if (this.isModified('status') && this.status === 'resolved') {
      this.resolvedAt = new Date();
      await Resource.findByIdAndUpdate(this.resource, { status: 'available' });
    }
    next();
  } catch (e) {
    next(e);
  }
});

issueSchema.post('save', async function (doc) {
  if (doc.status === 'resolved' || doc.status === 'closed') return;
  if (['high', 'critical'].includes(doc.priority)) {
    await Resource.findByIdAndUpdate(doc.resource, { status: 'under_maintenance' });
  }
});

export const Issue = mongoose.models.Issue || mongoose.model('Issue', issueSchema);
