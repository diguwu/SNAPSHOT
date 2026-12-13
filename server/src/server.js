require('dotenv').config();
const { createApp } = require('./app');
const { connectDB } = require('./config/db');
const { SEED_PHOTOS } = require('./data/seedPhotos');
const { Photo } = require('./models/Photo');

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';
const AUTO_SEED = process.env.AUTO_SEED !== 'false';

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    if (AUTO_SEED) {
      const existingCount = await Photo.countDocuments();
      if (existingCount === 0) {
        await Photo.insertMany(SEED_PHOTOS);
        console.log(`Seeded ${SEED_PHOTOS.length} starter photographs.`);
      }
    }

    const app = createApp({ clientOrigin: CLIENT_ORIGIN });
    app.listen(PORT, () => {
      console.log(`SNAPSHOT Express API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
