require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { SEED_PHOTOS } = require('./data/seedPhotos');
const { Photo } = require('./models/Photo');

async function runSeed() {
  try {
    await connectDB(process.env.MONGODB_URI);
    const operations = SEED_PHOTOS.map((photo) => ({
      updateOne: {
        filter: { id: photo.id },
        update: { $setOnInsert: photo },
        upsert: true,
      },
    }));
    await Photo.bulkWrite(operations);
    const total = await Photo.countDocuments();
    console.log(`MongoDB Atlas seed complete. Total photos: ${total}`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
