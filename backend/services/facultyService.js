// Business logic for faculty
const { faculty } = require("../models/data");
const { getAllFaculty, getFacultyById } = require("../models/users");

async function getAllFacultyService() {
  // Try database first, fall back to in-memory
  const dbFaculty = await getAllFaculty();
  if (dbFaculty) return dbFaculty;
  return faculty;
}

function getFacultyByIdService(id) {
  // Try database first, fall back to in-memory
  return getFacultyById(id).then(result => result || faculty.find((f) => f.id === id));
}

function findFacultyByEmail(email) {
  return faculty.find((f) => f.email === email);
}

module.exports = {
  getAllFacultyService,
  getFacultyByIdService,
  findFacultyByEmail,
  // Legacy exports
  getAllFaculty: getAllFacultyService,
  getFacultyById: getFacultyByIdService,
};
