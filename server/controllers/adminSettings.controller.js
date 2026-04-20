import { SystemSettings } from '../models/SystemSettings.js';

const ALLOWED = new Set([
  'maxBookingDurationHours',
  'advanceBookingDays',
  'bookingCancellationHours',
  'maintenanceNotificationEmails',
  'systemName',
  'systemLogo',
  'emailOnCriticalIssue',
  'emailOnUnresolved48h',
  'emailOnBookingConflict',
  'resourceTypes',
]);

export async function getSettings(req, res, next) {
  try {
    let doc = await SystemSettings.findOne();
    if (!doc) {
      doc = await SystemSettings.create({});
    }
    return res.json({ success: true, data: doc, message: 'OK' });
  } catch (e) {
    next(e);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const updates = {};
    for (const k of ALLOWED) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    updates.updatedBy = req.user.id;

    const doc = await SystemSettings.findOneAndUpdate({}, { $set: updates }, {
      new: true,
      upsert: true,
      runValidators: true,
    });

    return res.json({ success: true, data: doc, message: 'Updated' });
  } catch (e) {
    next(e);
  }
}
