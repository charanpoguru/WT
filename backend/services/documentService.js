// Business logic for documents
const { documents } = require("../models/data");
const {
  getDocumentById,
  getDocumentsByStudent,
  getDocumentsByStatus,
  updateDocumentStatus,
  deleteDocument,
  createDocument
} = require("../models/documents");
const fs = require("fs");
const path = require("path");

// Path to persistent storage file
const DOCUMENTS_FILE = path.join(__dirname, "../documents.json");

// Load documents from file
function loadDocumentsFromFile() {
  try {
    if (fs.existsSync(DOCUMENTS_FILE)) {
      const data = fs.readFileSync(DOCUMENTS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn("Failed to load documents from file:", error.message);
  }
  return [];
}

// Save documents to file
function saveDocumentsToFile(docs) {
  try {
    fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(docs, null, 2), 'utf-8');
  } catch (error) {
    console.error("Failed to save documents to file:", error.message);
  }
}

// Initialize in-memory storage from file
let persistedDocuments = loadDocumentsFromFile();

async function getAllDocuments(filters = {}) {
  // Try database first
  let dbDocs = null;
  if (filters.studentId) {
    dbDocs = await getDocumentsByStudent(filters.studentId);
  } else if (filters.status) {
    dbDocs = await getDocumentsByStatus(filters.status);
  }

  if (dbDocs) return dbDocs;

  // Fall back to persisted documents
  let result = persistedDocuments;
  if (filters.studentId) {
    result = result.filter((d) => d.studentId === filters.studentId);
  }
  if (filters.status) {
    result = result.filter((d) => d.status.toLowerCase() === String(filters.status).toLowerCase());
  }
  return result;
}

async function getDocumentByIdService(id) {
  // Try database first
  const dbDoc = await getDocumentById(id);
  if (dbDoc) return dbDoc;

  // Fall back to persisted
  return persistedDocuments.find((d) => String(d.id) === String(id));
}

async function updateDocumentStatusService(id, status) {
  // Try database first
  const updated = await updateDocumentStatus(id, status);
  if (updated) return updated;

  // Fall back to persisted
  const doc = persistedDocuments.find((d) => String(d.id) === String(id));
  if (!doc) return null;

  doc.status = status;
  saveDocumentsToFile(persistedDocuments);
  return doc;
}

function deleteDocumentService(id, uploadsDir) {
  const docIndex = persistedDocuments.findIndex((d) => String(d.id) === String(id));
  if (docIndex === -1) return null;

  const doc = persistedDocuments[docIndex];

  // Delete file from uploads directory if it exists
  if (doc.url && uploadsDir) {
    const filePath = path.join(uploadsDir, doc.url.split("/").pop());
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  persistedDocuments.splice(docIndex, 1);
  saveDocumentsToFile(persistedDocuments);
  return doc;
}

function addDocument(newDoc) {
  persistedDocuments.push(newDoc);
  saveDocumentsToFile(persistedDocuments);
  return newDoc;
}

module.exports = {
  getAllDocuments,
  getDocumentByIdService,
  updateDocumentStatusService,
  deleteDocumentService,
  addDocument,
  // Legacy exports
  getDocumentById: getDocumentByIdService,
  updateDocumentStatus: updateDocumentStatusService,
  deleteDocument: deleteDocumentService,
};
