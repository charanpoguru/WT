// Business logic for users
const { updateUser, getUserById } = require("../models/users");

async function updateUserService(id, updates) {
  // Update in database
  const result = await updateUser(id, updates);
  if (result) return result;
  
  console.error("Failed to update user in database:", id);
  return null;
}

async function getUserByIdService(id) {
  // Get from database
  const result = await getUserById(id);
  return result;
}

module.exports = {
  updateUserService,
  getUserByIdService,
  // Legacy exports
  updateUser: updateUserService,
  getUserById: getUserByIdService,
};
