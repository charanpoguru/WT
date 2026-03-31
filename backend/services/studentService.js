// Business logic for students
const { students } = require("../models/data");
const { getAllStudents, getStudentById, getStudentByUserId, updateStudent, createStudent } = require("../models/users");

async function getAllStudentsService() {
  // Try database first, fall back to in-memory
  const dbStudents = await getAllStudents();
  if (dbStudents) return dbStudents;
  return students;
}

function getStudentByIdService(id) {
  // Try database first, fall back to in-memory
  return getStudentById(id).then(result => result || students.find((s) => s.id === id));
}

async function getStudentByUserIdService(userId) {
  // Try database first
  const dbStudent = await getStudentByUserId(userId);
  if (dbStudent) return dbStudent;
  // Fall back to in-memory (search by email or other field if available)
  return null;
}

async function createStudentService(studentData) {
  // Always write to database if available
  return createStudent(studentData);
}

async function updateStudentService(id, updates) {
  // Production behavior: do not silently fall back to in-memory for writes.
  // A failed DB update must be surfaced to caller.
  return updateStudent(id, updates);
}

function findStudentByEmail(email) {
  return students.find((s) => s.email === email);
}

module.exports = {
  getAllStudentsService,
  getStudentByIdService,
  getStudentByUserIdService,
  createStudentService,
  updateStudentService,
  findStudentByEmail,
  // Legacy exports
  getAllStudents: getAllStudentsService,
  getStudentById: getStudentByIdService,
  getStudentByUserId: getStudentByUserIdService,
  createStudent: createStudentService,
  updateStudent: updateStudentService,
};
