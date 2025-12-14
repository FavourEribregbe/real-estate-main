import User from "../models/user.model";
import {connect} from "../mongodb/mongoose";

export const createOrUpdateUser = async (userData: {
  clerkId: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
}) => {
  try {
    await connect();

    // Check if user already exists
    const user = await User.findOne({ clerkId: userData.clerkId });

    if (user) {
      // Update user using .set()
      user.set({
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        profilePicture: userData.profilePicture,
      });

      await user.save();
      console.log("✅ User updated:", user.email);
      return user;
    }

    // Create new user if not found
    const newUser = await User.create(userData);
    console.log("🆕 New user created:", newUser.email);
    return newUser;
  } catch (error) {
    console.error("❌ Error in createOrUpdateUser:", error);
    throw new Error("Failed to create or update user");
  }
};

export const deleteUser = async (clerkId: string) => {
  try {
    await connect();

    const deletedUser = await User.findOneAndDelete({ clerkId });

    if (!deletedUser) {
      console.log("⚠️ No user found to delete with clerkId:", clerkId);
      return { success: false, message: "User not found" };
    }

    console.log("🗑️ User deleted:", deletedUser.email);
    return { success: true, message: "User deleted successfully" };
  } catch (error) {
    console.error("❌ Error deleting user:", error);
    return { success: false, message: "Failed to delete user" };
  }
};