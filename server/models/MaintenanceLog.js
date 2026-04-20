import mongoose from 'mongoose';

const maintenanceLogSchema = new mongoose.Schema(
  {
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue',
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    previousStatus: { type: String, default: '' },
    newStatus: { type: String, default: '' },
    notes: { type: String, default: '' },
    timeSpent: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const MaintenanceLog =
  mongoose.models.MaintenanceLog ||
  mongoose.model('MaintenanceLog', maintenanceLogSchema);
