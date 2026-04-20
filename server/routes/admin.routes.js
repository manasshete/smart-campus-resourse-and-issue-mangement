import { Router } from 'express';
import * as adminUsers from '../controllers/adminUsers.controller.js';
import * as adminBookings from '../controllers/adminBookings.controller.js';
import * as adminIssues from '../controllers/adminIssues.controller.js';
import * as adminAnalytics from '../controllers/adminAnalytics.controller.js';
import * as adminSettings from '../controllers/adminSettings.controller.js';
import * as adminActivity from '../controllers/adminActivity.controller.js';
import * as adminSystem from '../controllers/adminSystem.controller.js';
import { authenticate } from '../middleware/auth.js';
import { exportRateLimit } from '../middleware/exportRateLimit.js';
import { requireRoles } from '../middleware/roleCheck.js';

const r = Router();

r.use(authenticate);
r.use(requireRoles('admin'));

/** Users */
r.get('/users', adminUsers.listUsers);
r.get('/users/:id', adminUsers.getUser);
r.get('/users/:id/recent', adminUsers.userRecentActivity);
r.post('/users', ...adminUsers.createUserValidators, adminUsers.createUser);
r.put('/users/:id', adminUsers.updateUser);
r.put('/users/:id/role', adminUsers.updateUserRole);
r.put('/users/:id/toggle-status', adminUsers.toggleUserStatus);
r.delete('/users/:id', adminUsers.deleteUser);

/** Bookings */
r.get('/bookings', adminBookings.listBookings);
r.get('/bookings/export', exportRateLimit, adminBookings.exportBookings);
r.put('/bookings/:id', adminBookings.updateBooking);
r.delete('/bookings/:id', adminBookings.deleteBooking);

/** Issues */
r.get('/issues', adminIssues.listIssues);
r.get('/issues/export', exportRateLimit, adminIssues.exportIssues);
r.put('/issues/:id/assign', adminIssues.assignIssue);
r.put('/issues/:id/status', adminIssues.updateIssueStatus);
r.put('/issues/:id/priority', adminIssues.updateIssuePriority);
r.delete('/issues/:id', adminIssues.deleteIssue);

/** Analytics */
r.get('/analytics/overview', adminAnalytics.overview);
r.get('/analytics/resource-utilization', adminAnalytics.resourceUtilization);
r.get('/analytics/booking-trends', adminAnalytics.bookingTrends);
r.get('/analytics/issue-frequency', adminAnalytics.issueFrequency);
r.get('/analytics/resolution-time', adminAnalytics.resolutionTime);
r.get('/analytics/top-resources', adminAnalytics.topResources);
r.get('/analytics/user-activity', adminAnalytics.userActivity);

/** Settings */
r.get('/settings', adminSettings.getSettings);
r.put('/settings', adminSettings.updateSettings);

/** Activity */
r.get('/activity/recent', adminActivity.recentActivity);

/** System */
r.get('/system/export-data', exportRateLimit, adminSystem.exportDatabase);
r.post('/system/clear-old-issues', adminSystem.clearResolvedIssues);
r.post('/system/reset-token', adminSystem.issueResetToken);
r.post('/system/reset', adminSystem.resetSystem);

export default r;
