// Request handlers for faculty
const facultyService = require("../services/facultyService");

async function getAllFaculty(req, res) {
  try {
    const faculty = await facultyService.getAllFaculty();
    return res.json(faculty);
  } catch (error) {
    console.error("Error fetching faculty:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch faculty",
    });
  }
}

module.exports = {
  getAllFaculty,
};
