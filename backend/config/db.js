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

    if (
      error.message.includes('tlsv1 alert internal error') ||
      error.message.includes('SSL alert number 80') ||
      error.name === 'MongooseServerSelectionError'
    ) {
      console.error(
        'Hint: MongoDB Atlas rejected the connection. Check Atlas -> Security -> Network Access and add your current IP (or 0.0.0.0/0 for dynamic IPs), and verify your cluster is Active (not Paused).'
      );
    }

    throw error;
  }
};

module.exports = connectDB;
