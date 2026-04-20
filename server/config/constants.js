export const ROLES = ['student', 'faculty', 'maintenance', 'admin'];

export const RESOURCE_TYPES = [
  'classroom',
  'laboratory',
  'equipment',
  'conference_room',
  'sports_facility',
];

export const RESOURCE_STATUSES = ['available', 'booked', 'under_maintenance', 'inactive'];

export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'];

export const ISSUE_STATUSES = ['reported', 'assigned', 'in_progress', 'resolved', 'closed'];

export const ISSUE_CATEGORIES = [
  'electrical',
  'plumbing',
  'hvac',
  'it_equipment',
  'furniture',
  'structural',
  'other',
];

export const NOTIFICATION_TYPES = [
  'booking_confirmed',
  'booking_cancelled',
  'issue_reported',
  'issue_assigned',
  'issue_resolved',
  'issue_status_changed',
];
