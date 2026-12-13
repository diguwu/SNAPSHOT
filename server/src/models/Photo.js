const mongoose = require('mongoose');

const VALID_CATEGORIES = [
  'Nature',
  'Architecture',
  'Street',
  'Portrait',
  'Minimal',
];

function slugifyTitle(title) {
  return String(title || 'photo')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const photoSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Photo title is required'],
      trim: true,
      maxlength: 120,
    },
    photographer: {
      type: String,
      required: [true, 'Photographer name is required'],
      trim: true,
      maxlength: 80,
    },
    location: {
      type: String,
      trim: true,
      default: 'Studio Archive',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: VALID_CATEGORIES,
        message: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
      },
      index: true,
    },
    aspectRatio: {
      type: String,
      default: '4 / 3',
    },
    camera: {
      type: String,
      trim: true,
      default: 'Digital Archive',
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
      min: 1900,
      max: 2100,
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    palette: {
      type: [String],
      default: ['#2c4a3e', '#88a898', '#e6dfd3'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

photoSchema.index({
  title: 'text',
  photographer: 'text',
  location: 'text',
  tags: 'text',
});

const Photo = mongoose.model('Photo', photoSchema);

module.exports = { Photo, VALID_CATEGORIES, slugifyTitle };
