// Middleware for file persistence
const fs = require("fs");
const path = require("path");

const documentsFilePath = path.join(__dirname, "../documents.json");

// Load documents from file if it exists
function loadDocumentsFromFile() {
  try {
    if (fs.existsSync(documentsFilePath)) {
      const data = fs.readFileSync(documentsFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn("Failed to load documents from file:", error.message);
  }
  return null;
}

// Save documents to file
function saveDocumentsToFile(docs) {
  try {
    fs.writeFileSync(documentsFilePath, JSON.stringify(docs, null, 2), 'utf-8');
  } catch (error) {
    console.error("Failed to save documents to file:", error.message);
  }
}

module.exports = {
  loadDocumentsFromFile,
  saveDocumentsToFile,
};
