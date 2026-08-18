import mongoose from "mongoose";

const connectDb = async () => {
  try {
    const connectionInstance = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DATABASE,
    });
    console.log(`\n MongoDb Connected`);
  } catch (error) {
    console.log("MongoDb connection Failed", error);
    process.exit(1);
  }
};
export default connectDb;
