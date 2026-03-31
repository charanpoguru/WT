// Request handlers for documents
const documentService = require("../services/documentService");
const path = require("path");

async function getDocuments(req, res) {
  try {
    const { studentId, status } = req.query;
    const docs = await documentService.getAllDocuments({ studentId, status });
    return res.json(docs);
  } catch (error) {
    console.error("Error fetching documents:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch documents",
    });
  }
}

async function getStudentDocuments(req, res) {
  try {
    const { studentId } = req.params;
    const docs = await documentService.getAllDocuments({ studentId });
    return res.json(docs);
  } catch (error) {
    console.error("Error fetching student documents:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to fetch documents",
    });
  }
}

async function updateDocumentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const updated = await documentService.updateDocumentStatus(id, status);

    if (!updated) {
      return res.status(404).json({ error: "Document not found" });
    }

    return res.json(updated);
  } catch (error) {
    console.error("Error updating document:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to update document",
    });
  }
}

async function updateDocument(req, res) {
  try {
    const { id } = req.params;
    const { status, comments } = req.body;

    const doc = documentService.getDocumentById(id);
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    if (status) doc.status = status;
    if (comments) doc.comments = comments;

    return res.json(doc);
  } catch (error) {
    console.error("Error updating document:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to update document",
    });
  }
}

async function deleteDocument(req, res) {
  try {
    const { id } = req.params;
    const uploadsDir = path.join(__dirname, "../uploads");

    const deleted = documentService.deleteDocument(id, uploadsDir);

    if (!deleted) {
      return res.status(404).json({
        error: "Document not found",
        requestedId: id,
      });
    }

    return res.json({
      message: "Document deleted successfully",
      id: id,
    });
  } catch (error) {
    console.error("Error deleting document:", error);
    return res.status(500).json({
      success: false,
      status: 500,
      error: "Failed to delete document",
      details: error.message,
    });
  }
}

async function uploadDocument(req, res) {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const { studentId, documentType } = req.body;
    if (!studentId || !documentType) {
      return res.status(400).json({ error: "studentId and documentType are required" });
    }

    const file = req.files.file;
    const uploadsDir = path.join(__dirname, "../uploads");
    const fileExtension = path.extname(file.name);
    const fileName = `${studentId}_${documentType}_${Date.now()}${fileExtension}`;
    const filePath = path.join(uploadsDir, fileName);

    // Move uploaded file
    await file.mv(filePath);

    // Create document record
    const newDocId = Math.max(...(await documentService.getAllDocuments()).map(d => d.id || 0), 0) + 1;
    const apiBaseUrl = req.protocol + '://' + req.get('host');
    const newDocument = {
      id: newDocId,
      name: documentType.replace(/_/g, " ").charAt(0).toUpperCase() + documentType.replace(/_/g, " ").slice(1),
      type: documentType,
      status: "uploaded",
      fileName: file.name,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      url: `${apiBaseUrl}/uploads/${fileName}`,
      studentId: studentId,
      studentName: "Student",
    };

    const added = documentService.addDocument(newDocument);
    return res.status(201).json(added);
  } catch (error) {
    console.error("File upload error:", error);
    return res.status(500).json({
      error: "File upload failed",
      details: error.message,
    });
  }
}

module.exports = {
  getDocuments,
  getStudentDocuments,
  updateDocumentStatus,
  updateDocument,
  deleteDocument,
  uploadDocument,
};
