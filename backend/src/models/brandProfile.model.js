import mongoose from "mongoose";

const brandProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    contactPhone: {
      type: String,
      trim: true,
    },
    Image: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

export const BrandProfile = mongoose.model("BrandProfile", brandProfileSchema);

export default BrandProfile;
