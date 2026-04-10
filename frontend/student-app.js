// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
          <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-red-100 dark:border-red-900">
            <div className="icon-circle-alert text-4xl text-red-500 mx-auto mb-4"></div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Something went wrong</h1>
            <p className="text-gray-600 dark:text-slate-400 mb-4">We encountered an unexpected error.</p>
            <button onClick={() => window.location.reload()} className="btn btn-primary">Reload Page</button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function StudentApp() {
    const [activePage, setActivePage] = React.useState('dashboard');
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    const [showUploadModal, setShowUploadModal] = React.useState(false);
    const [showDocPreview, setShowDocPreview] = React.useState(false);
    const [selectedDoc, setSelectedDoc] = React.useState(null);
    const [selectedDocType, setSelectedDocType] = React.useState(null);
    const [uploadProgress, setUploadProgress] = React.useState(0);
    const [notification, setNotification] = React.useState(null);
    const [currentUser, setCurrentUser] = React.useState(getCurrentUser());
    const [myRequests, setMyRequests] = React.useState([]);
    const [faculty, setFaculty] = React.useState([]);
    const [documents, setDocuments] = React.useState([
        { id: 1, name: 'Aadhaar', type: 'aadhaar', status: 'pending', fileName: null, date: null, url: null, comments: '', required: true },
        { id: 2, name: 'Bonafide', type: 'bonafide', status: 'pending', fileName: null, date: null, url: null, comments: '', required: true },
        { id: 3, name: 'Fee Receipt', type: 'fee_receipt', status: 'pending', fileName: null, date: null, url: null, comments: '', required: true },
        { id: 4, name: 'ID Card', type: 'id_card', status: 'pending', fileName: null, date: null, url: null, comments: '', required: false }
    ]);
    const [editingProfile, setEditingProfile] = React.useState(false);
    const [profileData, setProfileData] = React.useState({
        name: currentUser?.name || '',
        rollNumber: '',
        email: currentUser?.email || '',
        phone: '',
        department: currentUser?.department || '',
        year: '',
        address: '',
        dateOfBirth: '',
        fatherName: '',
        motherName: '',
        bloodGroup: '',
        nationality: ''
    });

    // Define loadData outside useEffect so it can be called from other handlers
    const loadData = React.useCallback(async () => {
        try {
            const reqs = await getRequests('student', currentUser.id);
            setMyRequests(Array.isArray(reqs) ? reqs : []);
        } catch (error) {
            console.error('Failed to load requests', error);
        }

        // Load profile from backend
        try {
            // Get token from localStorage (stored by loginUser function)
            let token = null;
            const userStorage = localStorage.getItem('campus_tc_users');
            if (userStorage) {
                try {
                    const userData = JSON.parse(userStorage);
                    token = userData.token;
                } catch (e) {
                    console.warn('Could not parse user storage');
                }
            }
            
            if (!token) {
                throw new Error('No token available');
            }
            
            const response = await fetch(`${API_BASE_URL}/api/students/profile/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const raw = await response.json();
                const student = raw?.data || raw;
                console.log('Loaded profile from server:', student);
                // Update profile data from server - use explicit null/undefined checks instead of ||
                setProfileData(prev => ({
                    ...prev,
                    name: student.name != null ? student.name : prev.name,
                    email: student.email != null ? student.email : prev.email,
                    phone: student.phone != null ? student.phone : prev.phone,
                    dateOfBirth: student.date_of_birth != null ? student.date_of_birth : prev.dateOfBirth,
                    bloodGroup: student.blood_group != null ? student.blood_group : prev.bloodGroup,
                    nationality: student.nationality != null ? student.nationality : prev.nationality,
                    fatherName: student.father_name != null ? student.father_name : prev.fatherName,
                    motherName: student.mother_name != null ? student.mother_name : prev.motherName,
                    address: student.address != null ? student.address : prev.address,
                    department: student.department != null ? student.department : prev.department,
                    year: student.year != null ? student.year : prev.year,
                    rollNumber: student.registration_number != null ? student.registration_number : prev.rollNumber
                }));
            } else {
                console.warn('Profile API returned:', response.status, response.statusText);
            }
        } catch (error) {
            console.warn('Failed to load profile from server:', error.message);
        }

        // Note: Students don't have permission to fetch faculty list
        // Using mock faculty data that matches seeded accounts
        try {
            // const facData = await getFaculty(); // Disabled - students have no permission
            setFaculty([
                { id: "f-001", name: "Dr. Alan Thompson", role: "Head of Dept", dept: "Computer Science", email: "alan.t@univ.edu" },
                { id: "f-002", name: "Dr. Sarah Wilson", role: "Class Advisor", dept: "Engineering", email: "sarah.wilson@univ.edu" },
                { id: "f-003", name: "Dr. James Patel", role: "Faculty", dept: "Mathematics", email: "james.patel@univ.edu" },
                { id: "f-004", name: "Dr. Monica Sharma", role: "Faculty", dept: "Physics", email: "monica.sharma@univ.edu" },
                { id: "f-005", name: "Dr. Robert Chen", role: "Faculty", dept: "Chemistry", email: "robert.chen@univ.edu" },
            ]);
        } catch (error) {
            console.error('Failed to load faculty', error);
            // Set mock faculty as fallback
            setFaculty([
                { id: "f-001", name: "Dr. Alan Thompson", role: "Head of Dept", dept: "Computer Science", email: "alan.t@univ.edu" },
                { id: "f-002", name: "Dr. Sarah Wilson", role: "Class Advisor", dept: "Engineering", email: "sarah.wilson@univ.edu" },
                { id: "f-003", name: "Dr. James Patel", role: "Faculty", dept: "Mathematics", email: "james.patel@univ.edu" },
                { id: "f-004", name: "Dr. Monica Sharma", role: "Faculty", dept: "Physics", email: "monica.sharma@univ.edu" },
                { id: "f-005", name: "Dr. Robert Chen", role: "Faculty", dept: "Chemistry", email: "robert.chen@univ.edu" },
            ]);
        }

        try {
            const remoteDocs = await getAllDocuments({ studentId: currentUser.id });
            if (Array.isArray(remoteDocs) && remoteDocs.length > 0) {
                setDocuments(prev => prev.map(doc => {
                    const match = remoteDocs.find(d => d.type === doc.type);
                    return match ? { ...doc, ...match } : doc;
                }));
                localStorage.setItem('student_documents_' + currentUser.id, JSON.stringify(remoteDocs));
                return;
            }
        } catch (error) {
            console.warn('Falling back to local documents', error.message);
        }

        const studentDocs = JSON.parse(localStorage.getItem('student_documents_' + currentUser.id) || '[]');
        if (studentDocs.length > 0) {
            setDocuments(prev => prev.map(doc => {
                const uploaded = studentDocs.find(d => d.type === doc.type);
                return uploaded ? { ...doc, ...uploaded } : doc;
            }));
        }
    }, [currentUser]);

    React.useEffect(() => {
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }

        loadData();

        // Auto-refresh requests every 3 seconds when on request or history page
        let refreshInterval = null;
        if (activePage === 'request' || activePage === 'history') {
            refreshInterval = setInterval(loadData, 3000);
        }

        return () => {
            if (refreshInterval) clearInterval(refreshInterval);
        };
    }, [activePage, currentUser, loadData]);

    if (!currentUser) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Redirecting to login...</p>
                </div>
            </div>
        );
    }

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        // Check if profile is complete
        const profileRequired = ['name', 'email', 'rollNumber', 'department', 'phone', 'dateOfBirth'];
        const isProfileComplete = profileRequired.every(field => {
            const value = profileData[field];
            return value && value.trim() !== '';
        });
        
        if (!isProfileComplete) {
            showNotification('Please complete your profile details before uploading documents', 'error');
            setShowUploadModal(false);
            setTimeout(() => setActivePage('profile'), 500);
            return;
        }
        
        setUploadProgress(10);
        
        const uploadToServer = async () => {
            try {
                setUploadProgress(30);
                const uploadedDoc = await uploadDocument(currentUser.id, selectedDocType, file);
                setUploadProgress(90);
                
                // Update document using the correct ID from the uploaded document
                const updatedDocs = documents.map(doc => {
                    if (doc.type === selectedDocType) {
                        return { 
                            ...uploadedDoc,
                            comments: 'Pending faculty verification',
                            required: doc.required
                        };
                    }
                    return doc;
                });
                setDocuments(updatedDocs);
                localStorage.setItem('student_documents_' + currentUser.id, JSON.stringify(updatedDocs));
                
                setUploadProgress(100);
                setShowUploadModal(false);
                setUploadProgress(0);
                setSelectedDocType(null);
                showNotification(`Successfully uploaded ${file.name}`, 'success');
            } catch (error) {
                console.error('Upload failed:', error);
                showNotification(`Upload failed: ${error.message}`, 'error');
                setUploadProgress(0);
                setSelectedDocType(null);
                setShowUploadModal(false);
            }
        };
        
        uploadToServer();
    };

    const handleViewDocument = (doc) => {
        if (doc.url) {
            setSelectedDoc(doc);
            setShowDocPreview(true);
        } else {
            showNotification('No document file available to view', 'error');
        }
    };

    const handleDeleteDocument = async (doc) => {
        console.log("Delete document:", doc, "with ID:", doc.id);
        
        if (!confirm(`Are you sure you want to delete "${doc.name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            // First delete from backend
            await deleteDocument(doc.id);
            
            // Then reset the document in frontend
            setDocuments(prev => prev.map(d => 
                d.type === doc.type 
                    ? { ...d, id: doc.id, status: 'pending', fileName: null, date: null, url: null, comments: '' }
                    : d
            ));
            
            // Update localStorage
            const updatedDocs = documents.map(d =>
                d.type === doc.type
                    ? { ...d, id: doc.id, status: 'pending', fileName: null, date: null, url: null, comments: '' }
                    : d
            );
            localStorage.setItem('student_documents_' + currentUser.id, JSON.stringify(updatedDocs));
            
            showNotification(`Document deleted successfully. You can upload a new one.`, 'success');
        } catch (error) {
            console.error('Failed to delete document:', error);
            showNotification(`Failed to delete document: ${error.message}`, 'error');
        }
    };

    const getRequiredDocumentsStatus = () => {
        const requiredDocs = documents.filter(d => d.required);
        const uploadedRequiredDocs = requiredDocs.filter(d => d.status === 'uploaded');
        return {
            allUploaded: requiredDocs.length === uploadedRequiredDocs.length,
            uploaded: uploadedRequiredDocs.length,
            required: requiredDocs.length
        };
    };

    const handleSendRequest = async (faculty) => {
        const docStatus = getRequiredDocumentsStatus();
        
        // Check if profile is complete
        const profileRequired = ['name', 'email', 'rollNumber', 'department', 'phone', 'dateOfBirth'];
        const isProfileComplete = profileRequired.every(field => {
            const value = profileData[field];
            return value && value.trim() !== '';
        });
        
        if (!isProfileComplete) {
            showNotification('Please complete your profile details before sending requests', 'error');
            setActivePage('profile');
            return;
        }
        
        if (!docStatus.allUploaded) {
            showNotification(`Please upload all required documents (${docStatus.uploaded}/${docStatus.required} uploaded)`, 'error');
            setActivePage('documents');
            return;
        }

        if(confirm(`Send approval request to ${faculty.name}?`)) {
            try {
                console.log("Sending request with currentUser:", currentUser);
                const requestData = {
                    studentId: currentUser.id,
                    studentName: currentUser.name,
                    facultyId: faculty.id,
                    facultyName: faculty.name,
                    dept: profileData.department,
                    reason: 'Requesting approval for Transfer Certificate.',
                    type: 'Transfer Certificate'
                };
                console.log("Request data being sent:", requestData);
                const newReq = await createRequest(requestData);
                console.log("Request created, newReq:", newReq);
                
                // Add new request to state
                setMyRequests(prev => {
                    const updated = [...prev, newReq];
                    console.log("Updated myRequests state:", updated);
                    return updated;
                });
                
                showNotification(`Request sent to ${faculty.name} successfully!`, 'success');
                setActivePage('history');
                
                // Refresh requests from backend to ensure sync
                const refreshInterval = setInterval(async () => {
                    try {
                        const reqs = await getRequests('student', currentUser.id);
                        setMyRequests(Array.isArray(reqs) ? reqs : []);
                        console.log("Refreshed requests from backend:", reqs);
                    } catch (err) {
                        console.error('Failed to refresh requests:', err);
                    }
                }, 2000);
                
                // Stop refreshing after 30 seconds
                setTimeout(() => clearInterval(refreshInterval), 30000);
            } catch (error) {
                console.error('Failed to create request', error);
                showNotification(`Could not send request: ${error.message || 'Please try again.'}`, 'error');
            }
        }
    };

    const renderDocPreview = () => {
        const isImage = selectedDoc?.url && /\.(jpg|jpeg|png|gif|webp)$/i.test(selectedDoc.url);
        const isPdf = selectedDoc?.url && /\.pdf$/i.test(selectedDoc.url);

        return (
        <div className="fixed top-0 left-0 right-0 bottom-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setShowDocPreview(false)}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{selectedDoc?.name}</h3>
                    <button onClick={() => setShowDocPreview(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <div className="icon-x text-2xl"></div>
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-4 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                    {selectedDoc?.url ? (
                        isImage ? (
                            <img src={selectedDoc.url} alt="Document" className="max-w-full max-h-[70vh] object-contain shadow-lg rounded" onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'block'; }} />
                        ) : isPdf ? (
                            <div className="text-center">
                                <p className="text-slate-600 dark:text-slate-400 mb-4">PDF Document</p>
                                <a href={selectedDoc.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                    Open PDF
                                </a>
                            </div>
                        ) : (
                            <div className="text-center">
                                <p className="text-slate-600 dark:text-slate-400 mb-4">File: {selectedDoc?.fileName}</p>
                                <a href={selectedDoc.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                    Download
                                </a>
                            </div>
                        )
                    ) : (
                        <div className="text-slate-500">Preview not available</div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                    <button className="btn btn-primary" onClick={() => setShowDocPreview(false)}>Close</button>
                </div>
            </div>
        </div>
        );
    };

    const renderUploadModal = () => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">Upload Document</h3>
                    <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <div className="icon-x text-xl"></div>
                    </button>
                </div>
                <div className="p-6">
                    {uploadProgress > 0 ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 mx-auto mb-4 border-4 border-indigo-100 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-500 rounded-full animate-spin"></div>
                            <h4 className="font-medium text-slate-900 dark:text-white mb-1">Uploading...</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{uploadProgress}% Complete</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors cursor-pointer group relative">
                                <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileUpload} accept=".pdf,.jpg,.jpeg,.png" />
                                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                                    <div className="icon-cloud-upload text-xl"></div>
                                </div>
                                <h4 className="font-medium text-slate-900 dark:text-white mb-1">Click to upload or drag and drop</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">PDF, JPG or PNG (Max 5MB)</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        switch(activePage) {
            case 'dashboard':
                return (
                    <div className="space-y-8 animate-fade-in">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-white">Welcome back, {currentUser.name.split(' ')[0]}! 👋</h1>
                                <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage your TC application and documents efficiently.</p>
                            </div>
                            <button onClick={() => setActivePage('request')} className="btn btn-primary shadow-lg shadow-indigo-200 dark:shadow-none hover:shadow-xl transition-shadow">
                                <div className="icon-plus text-lg"></div>
                                New Request
                            </button>
                        </div>

                        {/* Status Cards - Enhanced Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            <StatCard 
                                title="Total Requests" 
                                value={myRequests.length} 
                                icon="icon-inbox" 
                                color="indigo"
                                subtext={`${myRequests.filter(r => r.status === 'Pending').length} pending`}
                            />
                            <StatCard 
                                title="Approved" 
                                value={myRequests.filter(r => r.status === 'Approved').length} 
                                icon="icon-circle-check" 
                                color="green"
                                subtext="Completed"
                            />
                            <StatCard 
                                title="Pending" 
                                value={myRequests.filter(r => r.status === 'Pending').length} 
                                icon="icon-clock" 
                                color="amber"
                                subtext="Under Review"
                            />
                            <StatCard 
                                title="Uploaded Docs" 
                                value={documents.filter(d => d.status === 'uploaded' || d.status === 'verified').length} 
                                icon="icon-file-text" 
                                color="blue"
                                subtext={`of ${documents.length}`}
                            />
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Recent Requests Section */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="card p-0 overflow-hidden">
                                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-800">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Requests</h3>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Your latest TC requests</p>
                                        </div>
                                        <button onClick={() => setActivePage('history')} className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition">View All →</button>
                                    </div>
                                    {myRequests.length === 0 ? (
                                        <div className="p-12 text-center">
                                            <div className="text-5xl mb-3">📋</div>
                                            <p className="text-slate-500 dark:text-slate-400 font-medium">No requests yet</p>
                                            <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Create your first request to start the approval process</p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-slate-100 dark:divide-slate-700">
                                            {myRequests.slice(0, 5).map(req => {
                                                const statusLower = (req.status || '').toLowerCase();
                                                return (
                                                <div key={req.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors flex items-center justify-between group">
                                                    <div className="flex items-center gap-4 flex-1">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                                                            statusLower === 'approved' ? 'bg-green-500 dark:bg-green-600' :
                                                            statusLower === 'rejected' ? 'bg-red-500 dark:bg-red-600' :
                                                            'bg-amber-500 dark:bg-amber-600'
                                                        }`}>
                                                            <div className={
                                                                statusLower === 'approved' ? 'icon-check text-lg' :
                                                                statusLower === 'rejected' ? 'icon-x text-lg' : 'icon-clock text-lg'
                                                            }></div>
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-medium text-slate-900 dark:text-white">{req.facultyName}</div>
                                                            <div className="text-xs text-slate-500 dark:text-slate-400">Request ID: {req.id}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                                            statusLower === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' :
                                                            statusLower === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' :
                                                            'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
                                                        }`}>
                                                            {req.status}
                                                        </span>
                                                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{req.createdAt}</div>
                                                    </div>
                                                </div>
                                            );
                                            })}
                                        </div>
                                    )}
                                </div>

                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    <div className="card p-4 text-center">
                                        <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{myRequests.length}</div>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 uppercase font-medium">Total</p>
                                    </div>
                                    <div className="card p-4 text-center">
                                        <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{myRequests.filter(r => (r.status || '').toLowerCase() === 'pending').length}</div>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 uppercase font-medium">Pending</p>
                                    </div>
                                    <div className="card p-4 text-center">
                                        <div className="text-3xl font-bold text-green-600 dark:text-green-400">{myRequests.filter(r => (r.status || '').toLowerCase() === 'approved').length}</div>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 uppercase font-medium">Approved</p>
                                    </div>
                                </div>
                            </div>

                            {/* Documents Status Sidebar */}
                            <div className="space-y-6">
                                <div className="card p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">Required Documents</h3>
                                        <div className="text-xs font-bold bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full">
                                            {documents.filter(d => d.status !== 'pending').length}/{documents.length}
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        {documents.map(doc => (
                                            <div key={doc.id} className={`p-3 rounded-lg border-l-4 transition-all ${
                                                doc.status === 'verified' ? 'bg-green-50 dark:bg-green-900/10 border-l-green-500' :
                                                doc.status === 'uploaded' ? 'bg-blue-50 dark:bg-blue-900/10 border-l-blue-500' : 'bg-slate-50 dark:bg-slate-700/20 border-l-amber-500'
                                            }`}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                                                        doc.status === 'verified' ? 'bg-green-500' :
                                                        doc.status === 'uploaded' ? 'bg-blue-500' : 'bg-amber-300'
                                                    }`}></div>
                                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{doc.name}</span>
                                                    {doc.status === 'verified' && <div className="icon-check-circle text-green-500 text-sm ml-auto"></div>}
                                                </div>
                                                {doc.status === 'pending' && (
                                                    <button 
                                                        onClick={() => { setSelectedDocType(doc.type); setShowUploadModal(true); }} 
                                                        className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium hover:underline"
                                                    >
                                                        Upload now →
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <button onClick={() => setActivePage('documents')} className="btn btn-outline w-full text-sm mt-4">
                                        <div className="icon-file-text"></div>
                                        View All Documents
                                    </button>
                                </div>

                                {/* Quick Actions */}
                                <div className="card p-6 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border-indigo-200 dark:border-indigo-800">
                                    <h3 className="font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
                                    <div className="space-y-2">
                                        <button onClick={() => setActivePage('profile')} className="w-full text-left p-3 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="icon-user text-indigo-600 dark:text-indigo-400"></div>
                                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">View Profile</span>
                                            </div>
                                        </button>
                                        <button onClick={() => setActivePage('request')} className="w-full text-left p-3 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="icon-plus text-indigo-600 dark:text-indigo-400"></div>
                                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">New Request</span>
                                            </div>
                                        </button>
                                        <button onClick={() => setActivePage('documents')} className="w-full text-left p-3 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700/30 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="icon-upload text-indigo-600 dark:text-indigo-400"></div>
                                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload Documents</span>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'request':
                const docStatus = getRequiredDocumentsStatus();
                return (
                    <div className="max-w-4xl mx-auto animate-fade-in">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Send Approval Request</h1>
                            <p className="text-slate-500 dark:text-slate-400">Select a faculty member to send your approval request.</p>
                        </div>

                        {!docStatus.allUploaded && (
                            <div className="card p-4 mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                                <div className="flex items-start gap-3">
                                    <div className="icon-alert-circle text-amber-600 dark:text-amber-400 text-xl mt-0.5"></div>
                                    <div>
                                        <h4 className="font-bold text-amber-900 dark:text-amber-200">Missing Required Documents</h4>
                                        <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                                            Please upload all required documents before sending a request. ({docStatus.uploaded}/{docStatus.required} uploaded)
                                        </p>
                                        <button 
                                            onClick={() => setActivePage('documents')}
                                            className="mt-3 btn btn-outline text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 border-amber-300 dark:border-amber-700"
                                        >
                                            <div className="icon-file-text"></div> Upload Documents
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <div className="grid md:grid-cols-2 gap-4">
                            {faculty.map(facMember => {
                                // Check for different request statuses (case-insensitive)
                                const pendingReq = myRequests.find(r => 
                                    r.facultyId === facMember.id && 
                                    (r.status === 'Pending' || r.status === 'PENDING' || r.status === 'pending')
                                );
                                const approvedReq = myRequests.find(r => 
                                    r.facultyId === facMember.id && 
                                    (r.status === 'Approved' || r.status === 'APPROVED' || r.status === 'approved')
                                );
                                const rejectedReq = myRequests.find(r => 
                                    r.facultyId === facMember.id && 
                                    (r.status === 'Rejected' || r.status === 'REJECTED' || r.status === 'rejected')
                                );
                                const isDisabled = !docStatus.allUploaded || pendingReq || approvedReq;
                                return (
                                    <div key={facMember.id} className="card p-6 hover:shadow-md transition-all flex flex-col justify-between dark:hover:border-indigo-500/30">
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-lg font-bold">
                                                {facMember.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white">{facMember.name}</h3>
                                                <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">{facMember.role}</div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">{facMember.dept}</div>
                                            </div>
                                        </div>
                                        
                                        {approvedReq ? (
                                            <button className="btn bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 cursor-default w-full" disabled>
                                                <div className="icon-circle-check"></div> ✓ Request Approved
                                            </button>
                                        ) : pendingReq ? (
                                            <button className="btn bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400 cursor-not-allowed w-full" disabled>
                                                <div className="icon-clock"></div> ⏳ Request Pending
                                            </button>
                                        ) : rejectedReq ? (
                                            <button 
                                                onClick={() => handleSendRequest(facMember)}
                                                disabled={!docStatus.allUploaded}
                                                className={`btn w-full ${!docStatus.allUploaded ? 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500 cursor-not-allowed' : 'btn-primary'}`}
                                                title={!docStatus.allUploaded ? 'Please upload all required documents first' : 'Send new request'}
                                            >
                                                <div className="icon-send"></div> Retry Request
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => handleSendRequest(facMember)}
                                                disabled={isDisabled}
                                                className={`btn w-full ${isDisabled ? 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500 cursor-not-allowed' : 'btn-primary'}`}
                                                title={!docStatus.allUploaded ? 'Please upload all required documents first' : ''}
                                            >
                                                <div className="icon-send"></div> Send Request
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );

            case 'history':
                return (
                    <div className="max-w-5xl mx-auto animate-fade-in">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Request History</h1>
                                <p className="text-slate-500 dark:text-slate-400 mt-2">Track all your TC requests and their status.</p>
                            </div>
                            <div className="text-lg font-semibold text-slate-700 dark:text-slate-300">
                                Total: <span className="text-indigo-600 dark:text-indigo-400">{myRequests.length}</span>
                            </div>
                        </div>

                        {/* Request Statistics */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                            <div className="card p-4 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800">
                                <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium uppercase">Total Requests</div>
                                <div className="text-3xl font-bold text-indigo-700 dark:text-indigo-300 mt-2">{myRequests.length}</div>
                            </div>
                            <div className="card p-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                                <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium uppercase">Pending</div>
                                <div className="text-3xl font-bold text-yellow-700 dark:text-yellow-300 mt-2">{myRequests.filter(r => r.status === 'Pending').length}</div>
                            </div>
                            <div className="card p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                <div className="text-sm text-green-600 dark:text-green-400 font-medium uppercase">Approved</div>
                                <div className="text-3xl font-bold text-green-700 dark:text-green-300 mt-2">{myRequests.filter(r => r.status === 'Approved').length}</div>
                            </div>
                            <div className="card p-4 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                                <div className="text-sm text-red-600 dark:text-red-400 font-medium uppercase">Rejected</div>
                                <div className="text-3xl font-bold text-red-700 dark:text-red-300 mt-2">{myRequests.filter(r => r.status === 'Rejected').length}</div>
                            </div>
                        </div>

                        {/* Request List */}
                        {myRequests.length > 0 ? (
                            <div className="space-y-4">
                                {myRequests.map(req => (
                                    <div key={req.id} className={`card p-6 hover:shadow-lg transition-all border-l-4 ${
                                        req.status === 'Approved' ? 'border-l-green-500' :
                                        req.status === 'Rejected' ? 'border-l-red-500' : 'border-l-yellow-500'
                                    }`}>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">TC Request</h3>
                                                <div className="space-y-2">
                                                    <p className="text-slate-700 dark:text-slate-300">
                                                        <span className="font-medium">Faculty:</span> {req.facultyName}
                                                    </p>
                                                    <p className="text-slate-700 dark:text-slate-300">
                                                        <span className="font-medium">Created:</span> {req.createdAt}
                                                    </p>
                                                    <p className="text-slate-700 dark:text-slate-300">
                                                        <span className="font-medium">Request ID:</span> <code className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">{req.id}</code>
                                                    </p>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-3">Status Progress</div>
                                                {req.status === 'Pending' && (
                                                    <div className="space-y-2">
                                                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                                                            <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-3 rounded-full animate-pulse" style={{width: '40%'}}></div>
                                                        </div>
                                                        <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Under Review...</p>
                                                    </div>
                                                )}
                                                {req.status === 'Approved' && (
                                                    <div className="space-y-2">
                                                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                                                            <div className="bg-gradient-to-r from-green-400 to-green-500 h-3 rounded-full" style={{width: '100%'}}></div>
                                                        </div>
                                                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">✓ Approved</p>
                                                    </div>
                                                )}
                                                {req.status === 'Rejected' && (
                                                    <div className="inline-block px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg font-medium text-sm">
                                                        ✕ Rejected
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <div className={`inline-block px-4 py-2 rounded-lg font-bold text-sm uppercase tracking-wide ${
                                                    req.status === 'Approved' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 
                                                    req.status === 'Rejected' ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400' : 
                                                    'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400'
                                                }`}>
                                                    {req.status}
                                                </div>
                                                {req.remarks && (
                                                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-200 dark:border-slate-700">
                                                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 font-bold uppercase">Remarks</p>
                                                        <p className="text-sm text-slate-700 dark:text-slate-300">{req.remarks}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="card p-12 text-center">
                                <div className="text-6xl mb-4">📋</div>
                                <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">No requests yet</p>
                                <p className="text-slate-400 dark:text-slate-500 mt-2">Create your first request to get started with the TC application process.</p>
                            </div>
                        )}
                    </div>
                );

            case 'documents':
                return (
                    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Document Center</h1>
                                <p className="text-slate-500 dark:text-slate-400 mt-2">Upload and manage your required documents.</p>
                            </div>
                            {(() => {
                                // Check if all documents are uploaded
                                const allDocumentsUploaded = documents.every(doc => 
                                    doc.status === 'uploaded' || doc.status === 'approved' || doc.status === 'verified'
                                );
                                
                                return (
                                    <button 
                                        onClick={() => { setSelectedDocType(null); setShowUploadModal(true); }} 
                                        disabled={allDocumentsUploaded}
                                        className={`btn ${allDocumentsUploaded ? 'opacity-50 cursor-not-allowed bg-slate-400 dark:bg-slate-600' : 'btn-primary'}`}
                                        title={allDocumentsUploaded ? 'All documents already uploaded' : 'Upload a new document'}
                                    >
                                        <div className="icon-plus"></div>
                                        Upload Document
                                    </button>
                                );
                            })()}
                        </div>

                        {/* Document Statistics */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="card p-4 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800">
                                <div className="text-sm text-indigo-600 dark:text-indigo-400 font-medium uppercase">Total Documents</div>
                                <div className="text-3xl font-bold text-indigo-700 dark:text-indigo-300 mt-2">{documents.length}</div>
                            </div>
                            <div className="card p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                <div className="text-sm text-green-600 dark:text-green-400 font-medium uppercase">Verified</div>
                                <div className="text-3xl font-bold text-green-700 dark:text-green-300 mt-2">{documents.filter(d => d.status === 'verified').length}</div>
                            </div>
                            <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                <div className="text-sm text-blue-600 dark:text-blue-400 font-medium uppercase">Uploaded</div>
                                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">{documents.filter(d => d.status === 'uploaded').length}</div>
                            </div>
                            <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
                                <div className="text-sm text-amber-600 dark:text-amber-400 font-medium uppercase">Pending</div>
                                <div className="text-3xl font-bold text-amber-700 dark:text-amber-300 mt-2">{documents.filter(d => d.status === 'pending').length}</div>
                            </div>
                        </div>

                        {/* Documents Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {documents.map(doc => (
                                <div key={doc.id} className={`card p-6 hover:shadow-lg transition-all ${
                                    doc.status === 'verified' ? 'border-l-4 border-l-green-500' :
                                    doc.status === 'uploaded' ? 'border-l-4 border-l-blue-500' : 'border-l-4 border-l-amber-500'
                                } relative`}>
                                    {doc.required && (
                                        <div className="absolute top-4 right-4 text-red-500 text-lg" title="Required document">
                                            <div className="icon-alert-circle"></div>
                                        </div>
                                    )}
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl ${
                                            doc.status === 'verified' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                                            doc.status === 'uploaded' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                                        }`}>
                                            <div className="icon-file-text"></div>
                                        </div>
                                        <div className="flex-1 pr-6">
                                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">{doc.name}</h3>
                                            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                                doc.status === 'verified' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                doc.status === 'uploaded' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                            }`}>
                                                {doc.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Document Details */}
                                    <div className="space-y-3 mb-4 p-4 bg-slate-50 dark:bg-slate-700/20 rounded-lg">
                                        {doc.fileName && (
                                            <div>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase">File Name</p>
                                                <p className="text-slate-900 dark:text-white mt-1 truncate">{doc.fileName}</p>
                                            </div>
                                        )}
                                        {doc.date && (
                                            <div>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase">Uploaded Date</p>
                                                <p className="text-slate-900 dark:text-white mt-1">{doc.date}</p>
                                            </div>
                                        )}
                                        {doc.comments && (
                                            <div>
                                                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase">Comments</p>
                                                <p className="text-slate-900 dark:text-white mt-1">{doc.comments}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        {doc.status === 'pending' && (
                                            <button onClick={() => { setSelectedDocType(doc.type); setShowUploadModal(true); }} className="flex-1 btn btn-primary text-sm">
                                                <div className="icon-upload"></div>
                                                Upload
                                            </button>
                                        )}
                                        {doc.status !== 'pending' && (
                                            <>
                                                <button onClick={() => handleViewDocument(doc)} className="flex-1 btn btn-outline text-sm">
                                                    <div className="icon-eye"></div>
                                                    View
                                                </button>
                                                {doc.status === 'uploaded' && (
                                                    <button onClick={() => { setSelectedDocType(doc.type); setShowUploadModal(true); }} className="btn btn-outline text-sm px-4" title="Replace document">
                                                        <div className="icon-refresh-cw"></div>
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'profile':
                return (
                    <div className="max-w-5xl mx-auto animate-fade-in space-y-6">
                        <div className="flex justify-between items-center">
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                            <button 
                                onClick={() => setActivePage('edit-profile')}
                                className="btn btn-primary"
                            >
                                <div className="icon-edit"></div>
                                Edit Profile
                            </button>
                        </div>

                        {/* Profile Header Card */}
                        <div className="card p-8 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border-indigo-200 dark:border-indigo-800">
                            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                                <div className="w-24 h-24 rounded-full bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-4xl border-4 border-white dark:border-slate-800 shadow-lg">
                                    {profileData.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{profileData.name}</h2>
                                    <div className="space-y-1">
                                        <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Roll Number:</span> {profileData.rollNumber}</p>
                                        <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Department:</span> {profileData.department}</p>
                                        <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Year:</span> {profileData.year}</p>
                                        <p className="text-slate-700 dark:text-slate-300"><span className="font-medium">Email:</span> {profileData.email}</p>
                                    </div>
                                </div>
                                <div className="ml-auto">
                                    <div className="inline-block px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full font-medium">
                                        <div className="flex items-center gap-2">
                                            <div className="icon-check-circle"></div>
                                            Active Status
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Personal Information */}
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                    <div className="icon-user"></div>
                                    Personal Information
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Full Name</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.name}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Date of Birth</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.dateOfBirth}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Blood Group</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.bloodGroup}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Nationality</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.nationality}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Academic Information */}
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                    <div className="icon-book-open"></div>
                                    Academic Information
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Roll Number</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.rollNumber}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Department</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.department}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Year of Study</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.year}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                    <div className="icon-phone"></div>
                                    Contact Information
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Email Address</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.email}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Phone Number</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.phone}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Address</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.address}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Family Information */}
                            <div className="card p-6">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                    <div className="icon-users"></div>
                                    Family Information
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Father's Name</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.fatherName}</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Mother's Name</label>
                                        <div className="text-slate-900 dark:text-white font-medium mt-1">{profileData.motherName}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'edit-profile':
                return (
                    <div className="max-w-2xl mx-auto animate-fade-in">
                        <div className="mb-6">
                            <button onClick={() => setActivePage('profile')} className="text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-2 hover:underline">
                                ← Back to Profile
                            </button>
                        </div>

                        <div className="card p-8">
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Edit Profile</h1>
                            <p className="text-slate-500 dark:text-slate-400 mb-8">Update your personal information</p>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                
                                try {
                                    // Get token from localStorage (stored by loginUser function)
                                    let token = null;
                                    const userStorage = localStorage.getItem('campus_tc_users');
                                    if (userStorage) {
                                        try {
                                            const userData = JSON.parse(userStorage);
                                            token = userData.token;
                                        } catch (e) {
                                            console.warn('Could not parse user storage');
                                        }
                                    }
                                    
                                    if (!token) {
                                        throw new Error('No authentication token found. Please login again.');
                                    }
                                    
                                    console.log('Sending profile update:', profileData);
                                    const response = await fetch(`${API_BASE_URL}/api/students/profile/me`, {
                                        method: 'PATCH',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                        },
                                        body: JSON.stringify(profileData)
                                    });

                                    console.log('Profile update response:', response.status, response.statusText);
                                    
                                    if (!response.ok) {
                                        const text = await response.text();
                                        console.error('Response body:', text);
                                        let error = 'Failed to update profile';
                                        try {
                                            const data = JSON.parse(text);
                                            error = data.error || error;
                                        } catch (e) {
                                            // Response wasn't JSON
                                        }
                                        throw new Error(error);
                                    }

                                    const raw = await response.json();
                                    const result = raw?.data || raw;
                                    console.log('Profile updated successfully (API result):', result);
                                    const mergedProfile = {
                                        ...profileData,
                                        name: result.name ?? profileData.name,
                                        email: result.email ?? profileData.email,
                                        phone: result.phone ?? profileData.phone,
                                        department: result.department ?? profileData.department,
                                        year: result.year ?? profileData.year,
                                        rollNumber: result.registration_number ?? profileData.rollNumber,
                                        dateOfBirth: result.date_of_birth ?? profileData.dateOfBirth,
                                        bloodGroup: result.blood_group ?? profileData.bloodGroup,
                                        nationality: result.nationality ?? profileData.nationality,
                                        fatherName: result.father_name ?? profileData.fatherName,
                                        motherName: result.mother_name ?? profileData.motherName,
                                        address: result.address ?? profileData.address
                                    };
                                    setProfileData(mergedProfile);
                                    
                                    showNotification('Profile updated successfully!', 'success');
                                    setEditingProfile(false);
                                    
                                    // Re-fetch profile immediately from backend to guarantee sync with DB.
                                    await loadData();
                                    setActivePage('profile');
                                } catch (error) {
                                    console.error('Profile update error:', error);
                                    showNotification('Failed to update profile: ' + error.message, 'error');
                                }
                            }} className="space-y-6">
                                
                                {/* Personal Information */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Personal Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                                            <input type="text" value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} className="w-full input-field" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email</label>
                                            <input type="email" value={profileData.email} onChange={(e) => setProfileData({...profileData, email: e.target.value})} className="w-full input-field" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Date of Birth (up to today only)</label>
                                            <input 
                                                type="date" 
                                                value={profileData.dateOfBirth} 
                                                onChange={(e) => {
                                                    const selectedDate = new Date(e.target.value);
                                                    const today = new Date();
                                                    if (selectedDate <= today) {
                                                        setProfileData({...profileData, dateOfBirth: e.target.value});
                                                    }
                                                }} 
                                                max={new Date().toISOString().split('T')[0]}
                                                className="w-full input-field" 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Phone (10 digits only)</label>
                                            <input 
                                                type="tel" 
                                                value={profileData.phone} 
                                                onChange={(e) => {
                                                    const digits = e.target.value.replace(/\D/g, '');
                                                    if (digits.length <= 10) {
                                                        setProfileData({...profileData, phone: digits});
                                                    }
                                                }} 
                                                placeholder="Enter 10-digit number"
                                                maxLength="10"
                                                className="w-full input-field" 
                                            />
                                            {profileData.phone && profileData.phone.length !== 10 && (
                                                <p className="text-xs text-red-500 mt-1">Phone must be exactly 10 digits</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Blood Group</label>
                                            <input type="text" value={profileData.bloodGroup} onChange={(e) => setProfileData({...profileData, bloodGroup: e.target.value})} className="w-full input-field" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Nationality (letters and spaces only)</label>
                                            <input 
                                                type="text" 
                                                value={profileData.nationality} 
                                                onChange={(e) => {
                                                    const text = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                                                    setProfileData({...profileData, nationality: text});
                                                }} 
                                                placeholder="Enter nationality"
                                                className="w-full input-field" 
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Academic Information */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Academic Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Roll Number (alphanumeric only)</label>
                                            <input 
                                                type="text" 
                                                value={profileData.rollNumber} 
                                                onChange={(e) => {
                                                    const text = e.target.value.replace(/[^a-zA-Z0-9]/g, '');
                                                    setProfileData({...profileData, rollNumber: text});
                                                }} 
                                                placeholder="Enter roll number"
                                                className="w-full input-field" 
                                                required 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Department (letters and spaces only)</label>
                                            <input 
                                                type="text" 
                                                value={profileData.department} 
                                                onChange={(e) => {
                                                    const text = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                                                    setProfileData({...profileData, department: text});
                                                }} 
                                                placeholder="Enter department"
                                                className="w-full input-field" 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Year</label>
                                            <select value={profileData.year} onChange={(e) => setProfileData({...profileData, year: e.target.value})} className="w-full input-field">
                                                <option value="">Select Year</option>
                                                <option value="1st Year">1st Year</option>
                                                <option value="2nd Year">2nd Year</option>
                                                <option value="3rd Year">3rd Year</option>
                                                <option value="4th Year">4th Year</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Family Information */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Family Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Father Name (letters and spaces only)</label>
                                            <input 
                                                type="text" 
                                                value={profileData.fatherName} 
                                                onChange={(e) => {
                                                    const text = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                                                    setProfileData({...profileData, fatherName: text});
                                                }} 
                                                placeholder="Enter father's name"
                                                className="w-full input-field" 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Mother Name (letters and spaces only)</label>
                                            <input 
                                                type="text" 
                                                value={profileData.motherName} 
                                                onChange={(e) => {
                                                    const text = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                                                    setProfileData({...profileData, motherName: text});
                                                }} 
                                                placeholder="Enter mother's name"
                                                className="w-full input-field" 
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Address Information */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Address</h3>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Address</label>
                                        <textarea value={profileData.address} onChange={(e) => setProfileData({...profileData, address: e.target.value})} className="w-full input-field" rows="3"></textarea>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-4 pt-6 border-t border-slate-200 dark:border-slate-700">
                                    <button type="submit" className="btn btn-primary flex-1">
                                        <div className="icon-save"></div>
                                        Save Changes
                                    </button>
                                    <button type="button" onClick={() => setActivePage('profile')} className="btn btn-ghost flex-1">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                );

            default: return null;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors duration-300" data-name="student-app">
            {notification && (
                <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 animate-slide-in ${
                    notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                }`}>
                    <div className={notification.type === 'success' ? 'icon-circle-check' : 'icon-circle-alert'}></div>
                    <span className="font-medium">{notification.message}</span>
                </div>
            )}
            {showUploadModal && renderUploadModal()}
            {showDocPreview && renderDocPreview()}

            <Sidebar role="student" activePage={activePage} onNavigate={setActivePage} mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} currentUser={currentUser} />
            
            <div className="flex-1 md:ml-64 transition-all">
                <div className="md:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex justify-between items-center sticky top-0 z-30 shadow-sm">
                    <h1 className="font-bold text-lg text-slate-800 dark:text-white">CampusTC</h1>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <button onClick={() => setMobileMenuOpen(true)}><div className="icon-menu text-2xl text-slate-600 dark:text-slate-300"></div></button>
                    </div>
                </div>
                
                {/* Desktop Header for Theme Toggle */}
                <div className="hidden md:flex justify-end px-8 py-4">
                    <ThemeToggle />
                </div>

                <main className="p-6 md:p-8 max-w-7xl mx-auto pt-0 md:pt-0">{renderContent()}</main>
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <ThemeProvider>
        <StudentApp />
    </ThemeProvider>
  </ErrorBoundary>
);