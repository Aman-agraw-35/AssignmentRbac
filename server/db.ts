import mongoose from "mongoose";
import { config } from "./config";

let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    console.log("MongoDB already connected");
    return;
  }
  
  console.log("Attempting to connect to MongoDB...");
  console.log("Connection string:", config.mongoUri.replace(/\/\/.*@/, "//***:***@"));
  
  try {
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log("✓ Connected to MongoDB successfully");
  } catch (error) {
    console.error("✗ MongoDB connection failed");
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorName = error instanceof Error && 'name' in error ? (error as { name?: string }).name : undefined;
    console.error("Error details:", errorMessage);
    
    if (errorName === "MongooseServerSelectionError") {
      throw new Error(
        `Cannot connect to MongoDB at ${config.mongoUri}\n` +
        `MongoDB server is not running or not accessible.\n\n` +
        `Solutions:\n` +
        `1. Start MongoDB locally: Run 'mongod' in a terminal\n` +
        `2. Use MongoDB Atlas: Set MONGODB_URI in .env.local to your Atlas connection string\n` +
        `   Example: MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/rbac_dashboard`
      );
    }
    
    throw error;
  }
}
