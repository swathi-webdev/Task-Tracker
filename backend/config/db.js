const mongoose = require('mongoose');

/**
 * Connects the application to MongoDB Atlas using Mongoose.
 * Fails fast if MONGO_URI is missing or the initial connection fails.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri === 'your_mongodb_atlas_connection_string') {
    throw new Error(
      'MONGO_URI is not configured. Copy backend/.env.example to backend/.env and set your MongoDB Atlas connection string.'
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    // Log only the host (never the full URI, which contains credentials).
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
