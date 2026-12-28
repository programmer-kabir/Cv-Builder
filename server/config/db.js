import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DB_NAME,
      serverSelectionTimeoutMS: 5000,
    })
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`⚠️ MongoDB Connection Error: ${error.message}`)
    console.warn('👉 Please ensure your current IP is whitelisted in MongoDB Atlas (Network Access -> Add 0.0.0.0/0).')
  }
}

export default connectDB

