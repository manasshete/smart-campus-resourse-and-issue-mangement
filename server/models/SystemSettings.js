import mongoose from 'mongoose';

const resourceTypeEntrySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const systemSettingsSchema = new mongoose.Schema(
  {
    systemName: { type: String, default: 'SCRIMS', trim: true },
    instituteName: { type: String, default: '', trim: true },
    instituteCode: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    officeEmail: { type: String, default: '', trim: true },
    website: { type: String, default: '', trim: true },
    affiliatedTo: { type: String, default: '', trim: true },
    approvedBy: { type: String, default: '', trim: true },
    campusName: { type: String, default: '', trim: true },
    maxBookingDurationHours: { type: Number, default: 4, min: 1 },
    advanceBookingDays: { type: Number, default: 14, min: 1 },
    bookingCancellationHours: { type: Number, default: 2, min: 0 },
    maintenanceNotificationEmails: [{ type: String, trim: true }],
    systemLogo: { type: String, default: '' },
    emailOnCriticalIssue: { type: Boolean, default: true },
    emailOnUnresolved48h: { type: Boolean, default: false },
    emailOnBookingConflict: { type: Boolean, default: true },
    resourceTypes: { type: [resourceTypeEntrySchema], default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const SystemSettings =
  mongoose.models.SystemSettings ||
  mongoose.model('SystemSettings', systemSettingsSchema);
