import { Notification } from '../models/Notification.js';

export async function sendNotification({
  recipient,
  type,
  title,
  message,
  relatedId,
  relatedModel,
}) {
  await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedId,
    relatedModel,
  });
}
