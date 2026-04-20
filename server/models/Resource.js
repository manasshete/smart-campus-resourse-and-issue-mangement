import mongoose from 'mongoose';
import { RESOURCE_TYPES, RESOURCE_STATUSES } from '../config/constants.js';

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: RESOURCE_TYPES, required: true },
    building: { type: String, default: '' },
    floor: { type: String, default: '' },
    capacity: { type: Number, default: 0 },
    description: { type: String, default: '' },
    amenities: [{ type: String }],
    images: [{ type: String }],
    status: {
      type: String,
      enum: RESOURCE_STATUSES,
      default: 'available',
    },
    managedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const Resource =
  mongoose.models.Resource || mongoose.model('Resource', resourceSchema);
