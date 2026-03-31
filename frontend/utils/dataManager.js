// Data manager talks to the Express API. No frontend mock data.

const API_BASE_URL = window.API_BASE_URL || "http://localhost:5000";

const STORAGE_KEYS = {
    USERS: "campus_tc_users",
    REQUESTS: "campus_tc_requests",
    DOCUMENTS: "campus_tc_documents",
    CURRENT_USER: "campus_tc_current_user",
    STUDENTS: "campus_tc_students",
};

function persistSession(token, user) {
    // Add dept alias for department for backward compatibility
    const userWithAlias = {
        ...user,
        dept: user.department
    };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithAlias));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify({ token }));
}

async function apiFetch(path, options = {}) {
    const url = `${API_BASE_URL}${path}`;
    const headers = options.headers || {};
    
    // Add cache-busting parameters
    const separator = path.includes('?') ? '&' : '?';
    const urlWithCache = `${url}${separator}_t=${Date.now()}`;
    
    // Get token from localStorage and add to headers
    const userStorage = localStorage.getItem(STORAGE_KEYS.USERS);
    if (userStorage) {
        try {
            const userData = JSON.parse(userStorage);
            if (userData.token) {
                headers.Authorization = `Bearer ${userData.token}`;
            }
        } catch (e) {
            // Ignore parse errors
        }
    }
    
    const opts = { ...options, headers: { "Content-Type": "application/json", ...headers, "Cache-Control": "no-cache, no-store, must-revalidate" } };

    const response = await fetch(urlWithCache, opts);
    const text = await response.text();
    
    if (!response.ok) {
        // Try to parse as JSON for better error messages
        try {
            const errorData = JSON.parse(text);
            const errorMessage = errorData.error || `Request failed: ${response.status}`;
            const err = new Error(errorMessage);
            err.status = response.status;
            err.data = errorData;
            throw err;
        } catch (parseError) {
            const err = new Error(text || `Request failed: ${response.status}`);
            err.status = response.status;
            throw err;
        }
    }
    
    if (response.status === 204) return null;
    
    // Parse JSON response
    let data = {};
    if (text) {
        data = JSON.parse(text);
    }
    
    // If response has a data field (new format), return just the data
    // Otherwise return the whole response (for backward compatibility)
    return data.data !== undefined ? data.data : data;
}

async function loginUser(role, email, password = "password") {
    try {
        const data = await apiFetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        persistSession(data.token, data.user);
        return data.user;
    } catch (error) {
        throw error;
    }
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
}

function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

async function getStudents() {
    try {
        return await apiFetch("/api/students");
    } catch (error) {
        console.error("Failed to load students", error.message);
        return [];
    }
}

async function getFaculty() {
    try {
        return await apiFetch("/api/faculty");
    } catch (error) {
        console.error("Failed to load faculty", error.message);
        return [];
    }
}

async function getAllDocuments(filters = {}) {
    const params = new URLSearchParams();
    if (filters.studentId) params.append("studentId", filters.studentId);
    if (filters.status) params.append("status", filters.status);

    try {
        const path = `/api/documents${params.toString() ? `?${params.toString()}` : ""}`;
        return await apiFetch(path);
    } catch (error) {
        console.error("Failed to load documents", error.message);
        return [];
    }
}

async function getRequests(role, userId) {
    try {
        const params = new URLSearchParams();
        if (role) params.append("role", role);
        if (userId) params.append("userId", userId);
        const path = `/api/requests${params.toString() ? `?${params.toString()}` : ""}`;
        return await apiFetch(path);
    } catch (error) {
        console.error("Failed to load requests", error.message);
        return [];
    }
}

async function createRequest(requestData) {
    try {
        return await apiFetch("/api/requests", {
            method: "POST",
            body: JSON.stringify(requestData),
        });
    } catch (error) {
        console.error("Failed to create request", error.message);
        throw error;
    }
}

async function updateRequestStatus(requestId, status, remarks) {
    try {
        return await apiFetch(`/api/requests/${requestId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status, remarks }),
        });
    } catch (error) {
        console.error("Failed to update request status", error.message);
        throw error;
    }
}

async function uploadDocument(studentId, documentType, file) {
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('studentId', studentId);
        formData.append('documentType', documentType);

        // Get token from localStorage
        const userStorage = localStorage.getItem(STORAGE_KEYS.USERS);
        const headers = {};
        if (userStorage) {
            try {
                const userData = JSON.parse(userStorage);
                if (userData.token) {
                    headers.Authorization = `Bearer ${userData.token}`;
                }
            } catch (e) {
                // Ignore parse errors
            }
        }

        const url = `${API_BASE_URL}/api/documents/upload`;
        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: formData,
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `Upload failed: ${response.status}`);
        }

        return response.json();
    } catch (error) {
        console.error("File upload failed", error.message);
        throw error;
    }
}

async function getStudentDocuments(studentId) {
    try {
        return await apiFetch(`/api/documents/student/${studentId}`);
    } catch (error) {
        console.error("Failed to load student documents", error.message);
        return [];
    }
}

async function updateDocument(documentId, updates) {
    try {
        return await apiFetch(`/api/documents/${documentId}/update`, {
            method: "PATCH",
            body: JSON.stringify(updates),
        });
    } catch (error) {
        console.error("Failed to update document", error.message);
        throw error;
    }
}

async function deleteDocument(documentId) {
    try {
        return await apiFetch(`/api/documents/${documentId}`, {
            method: "DELETE",
        });
    } catch (error) {
        console.error("Failed to delete document", error.message);
        throw error;
    }
}