// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900">
          <div className="text-center bg-white dark:bg-slate-800 p-8 rounded-xl shadow">
            <h1 className="text-xl font-bold mb-3 text-red-500">
              Something went wrong
            </h1>
            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function FacultyApp() {

  const [activePage, setActivePage] = React.useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [selectedRequest, setSelectedRequest] = React.useState(null);
  const [currentUser, setCurrentUser] = React.useState(getCurrentUser());
  const [pendingRequests, setPendingRequests] = React.useState([]);
  const [students, setStudents] = React.useState([]);
  const [allDocuments, setAllDocuments] = React.useState([]);
  const [verifiedDocs, setVerifiedDocs] = React.useState([]);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [searchFilter, setSearchFilter] = React.useState("all");
  const [selectedStudent, setSelectedStudent] = React.useState(null);

  async function refreshRequests() {

    if (!currentUser) return;

    try {
      console.log(`Faculty ${currentUser.id} (${currentUser.name}) loading requests...`);
      const reqs = await getRequests("faculty", currentUser.id);
      console.log(`Loaded ${reqs.length} requests for faculty:`, reqs);
      reqs.sort((a, b) => {
        const statusA = (a.status || '').toLowerCase();
        const statusB = (b.status || '').toLowerCase();
        if (statusA === 'pending') return -1;
        if (statusB === 'pending') return 1;
        return 0;
      });
      setPendingRequests(reqs);
    } catch (error) {
      console.error("Failed to load requests", error);
    }
  }

  React.useEffect(() => {

    if (!currentUser) {
      window.location.href = "login.html";
      return;
    }

    const loadData = async () => {
      await refreshRequests();

      try {
        const people = await getStudents();
        setStudents(Array.isArray(people) ? people : []);
      } catch (error) {
        console.error("Failed to load students", error);
      }

      try {
        const docs = await getAllDocuments();
        setAllDocuments(Array.isArray(docs) ? docs : []);
        setVerifiedDocs(Array.isArray(docs) ? docs.filter(d => d.status === "verified") : []);
      } catch (error) {
        console.error("Failed to load documents", error);
      }
    };

    loadData();

  }, [currentUser?.id]); // Reload when user changes, not when activePage changes

  const handleAction = async (id, status) => {

    if (!confirm(`Are you sure you want to ${status} this request?`)) return;

    try {
      await updateRequestStatus(id, status);
      await refreshRequests();
      setActivePage("dashboard");
    } catch (error) {
      console.error("Failed to update request", error);
      alert("Could not update request status. Please try again.");
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Redirecting...
      </div>
    );
  }

  const filteredStudents = students.filter(student => {
    const searchLower = searchTerm.toLowerCase();

    // Search across multiple fields
    const matchesSearch = !searchTerm ||
      student.name?.toLowerCase().includes(searchLower) ||
      student.id?.toLowerCase().includes(searchLower) ||
      student.email?.toLowerCase().includes(searchLower) ||
      student.dept?.toLowerCase().includes(searchLower) ||
      student.year?.toLowerCase().includes(searchLower) ||
      student.status?.toLowerCase().includes(searchLower);

    // Apply specific filters
    const matchesDeptFilter = searchFilter === "all" || searchFilter === "" ||
      student.dept === searchFilter ||
      student.year === searchFilter ||
      student.status === searchFilter;

    return matchesSearch && matchesDeptFilter;
  });

  const allDocs = allDocuments;

  const renderContent = () => {

    if (activePage === "view_request" && selectedRequest) {

      return (
        <div className="max-w-4xl mx-auto">

          <button
            onClick={() => setActivePage("dashboard")}
            className="mb-6 text-indigo-600"
          >
            ← Back to Dashboard
          </button>

          <div className="card p-6">

            <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">
              TC Request Details
            </h2>

            {/* Student Basic Info */}
            <div className="grid md:grid-cols-2 gap-6 mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-3">Student Information</h3>
                <div className="space-y-2">
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-semibold">Name:</span> {selectedRequest.studentName}</p>
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-semibold">Roll Number:</span> {selectedRequest.registration_number || 'N/A'}</p>
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-semibold">Department:</span> {selectedRequest.dept}</p>
                  <p className="text-slate-700 dark:text-slate-300"><span className="font-semibold">Request Date:</span> {selectedRequest.createdAt}</p>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-3">Request Status</h3>
                <div className="space-y-2">
                  <div>
                    <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold uppercase ${
                      selectedRequest.status === 'Approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      selectedRequest.status === 'Rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {selectedRequest.status}
                    </span>
                  </div>
                  {selectedRequest.remarks && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Remarks:</p>
                      <p className="text-slate-700 dark:text-slate-300 text-sm">{selectedRequest.remarks}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Request Details */}
            <div className="mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3">Request Details</h3>
              <div className="space-y-2">
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Request ID:</span> <code className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">{selectedRequest.id}</code>
                </p>
                {selectedRequest.reason && (
                  <p className="text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">Reason:</span> {selectedRequest.reason}
                  </p>
                )}
                {selectedRequest.type && (
                  <p className="text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">Request Type:</span> {selectedRequest.type}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {(selectedRequest.status === "Pending" || selectedRequest.status === "PENDING" || selectedRequest.status === "pending") && (
              <div className="flex gap-4 mt-6">

                <button
                  className="btn btn-success flex-1"
                  onClick={() =>
                    handleAction(selectedRequest.id, "Approved")
                  }
                >
                  Approve
                </button>

                <button
                  className="btn btn-danger flex-1"
                  onClick={() =>
                    handleAction(selectedRequest.id, "Rejected")
                  }
                >
                  Reject
                </button>

              </div>
            )}

          </div>

        </div>
      );
    }

    switch (activePage) {

      case "dashboard":

        return (

          <div className="space-y-6">

            <h1 className="text-3xl font-bold">
              Faculty Dashboard
            </h1>

            <div className="grid md:grid-cols-4 gap-4">
              <div className="card p-4 text-center">
                <div className="text-2xl font-bold text-indigo-600">{pendingRequests.length}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div className="card p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">
                  {pendingRequests.filter(r => {
                    const status = (r.status || '').toLowerCase();
                    return status === 'pending';
                  }).length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
              <div className="card p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {pendingRequests.filter(r => {
                    const status = (r.status || '').toLowerCase();
                    return status === 'approved';
                  }).length}
                </div>
                <div className="text-sm text-gray-600">Approved</div>
              </div>
              <div className="card p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{students.length}</div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
            </div>

            <div className="card p-6">

              <h2 className="font-bold mb-4">
                Pending Approval Requests
              </h2>

              {pendingRequests.filter(r => {
                const status = (r.status || '').toLowerCase();
                return status === 'pending';
              }).length === 0 ? (
                <p className="text-gray-500">No pending requests</p>
              ) : (

                pendingRequests.filter(r => {
                  const status = (r.status || '').toLowerCase();
                  return status === 'pending';
                }).map(req => (

                  <div
                    key={req.id}
                    className="border-b py-4 flex justify-between items-center"
                  >

                    <div>
                      <p className="font-semibold">
                        {req.studentName}
                      </p>
                      <p className="text-sm text-gray-500">
                        ID: {req.studentId} | Dept: {req.dept}
                      </p>
                      <p className="text-xs text-gray-400">
                        {req.createdAt} | {req.reason}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        className="btn btn-success"
                        onClick={() => handleAction(req.id, "Approved")}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleAction(req.id, "Rejected")}
                      >
                        Reject
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => {
                          setSelectedRequest(req);
                          setActivePage("view_request");
                        }}
                      >
                        View Details
                      </button>
                    </div>

                  </div>

                ))

              )}

            </div>

          </div>
        );

      case "requests":

        return (
          <div>

            <h1 className="text-3xl font-bold mb-6">
              TC Approval Requests
            </h1>

            <div className="card p-4 mb-6">
              <input
                type="text"
                placeholder="Search by student name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full input-field"
              />
            </div>

            <div className="space-y-4">
              {pendingRequests.filter(r =>
                (r.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                (r.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) || false)
              ).map(req => (
                <div
                  key={req.id}
                  className="card p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{req.studentName}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">ID: {req.studentId} | Dept: {req.dept}</p>
                      <p className="text-xs text-slate-500 mt-1">Requested: {req.createdAt}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold uppercase ${
                        (req.status || '').toLowerCase() === 'approved' ? 'bg-green-100 text-green-700' :
                        (req.status || '').toLowerCase() === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {req.status}
                      </span>

                      <div className="flex gap-2 mt-4">
                        {(req.status || '').toLowerCase() === 'pending' && (
                          <>
                            <button
                              onClick={async () => {
                                try {
                                  await updateRequestStatus(req.id, 'Approved');
                                  await refreshRequests();
                                } catch (error) {
                                  console.error('Failed to approve request', error);
                                  alert('Failed to approve request');
                                }
                              }}
                              className="btn btn-success text-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={async () => {
                                try {
                                  await updateRequestStatus(req.id, 'Rejected');
                                  await refreshRequests();
                                } catch (error) {
                                  console.error('Failed to reject request', error);
                                  alert('Failed to reject request');
                                }
                              }}
                              className="btn btn-danger text-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setActivePage('view_request');
                          }}
                          className="btn btn-outline text-sm"
                        >
                          Details
                        </button>

                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        );

      case "students":

        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold mb-6">Student Directory</h1>

            {/* Search and Filter Controls */}
            <div className="card p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Search Students</label>
                <input
                  type="text"
                  placeholder="Search by name, ID, email, department, year, or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full input-field"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Search across all student fields simultaneously
                </p>
              </div>

              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Department</label>
                  <select
                    value={searchFilter === "all" ? "all" : (["Computer Science", "Electrical Eng.", "Mechanical Eng."].includes(searchFilter) ? searchFilter : "all")}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full input-field"
                  >
                    <option value="all">All Departments</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Eng.">Electrical Engineering</option>
                    <option value="Mechanical Eng.">Mechanical Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Year</label>
                  <select
                    value={searchFilter === "all" ? "all" : (["2nd Year", "3rd Year", "4th Year"].includes(searchFilter) ? searchFilter : "all")}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full input-field"
                  >
                    <option value="all">All Years</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <select
                    value={searchFilter === "all" ? "all" : (["Active", "Graduating"].includes(searchFilter) ? searchFilter : "all")}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full input-field"
                  >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Graduating">Graduating</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSearchFilter("all");
                    }}
                    className="btn btn-outline w-full"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            </div>

            {/* Students List */}
            <div className="space-y-4">
              {filteredStudents.length === 0 ? (
                <div className="card p-8 text-center">
                  <p className="text-gray-500">No students found matching your criteria.</p>
                </div>
              ) : (
                filteredStudents.map(student => (
                  <div key={student.id} className="card p-6 hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">{student.name}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          ID: {student.id} | Dept: {student.dept} | Year: {student.year}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Email: {student.email}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          student.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                          student.status === 'Graduating' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                          'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                        }`}>
                          {student.status}
                        </span>
                        <div className="mt-4">
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setActivePage('student_details');
                            }}
                            className="btn btn-primary"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case "profile":

        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold mb-6">Faculty Profile</h1>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Profile Information */}
              <div className="card p-6">
                <h2 className="text-xl font-bold mb-4">Personal Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                    <p className="text-lg font-semibold">{currentUser?.name || 'Prof. Alan Turing'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <p className="text-lg">{currentUser?.email || 'alan.t@univ.edu'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                    <p className="text-lg">{currentUser?.dept || 'Computer Science'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                    <p className="text-lg">{currentUser?.role || 'Head of Department'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Employee ID</label>
                    <p className="text-lg">{currentUser?.id || 'f2'}</p>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="card p-6">
                <h2 className="text-xl font-bold mb-4">Activity Summary</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Total Requests Reviewed</span>
                    <span className="font-bold text-lg">{pendingRequests.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Approved</span>
                    <span className="font-bold text-lg text-green-600">
                      {pendingRequests.filter(r => r.status === 'Approved').length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Rejected</span>
                    <span className="font-bold text-lg text-red-600">
                      {pendingRequests.filter(r => r.status === 'Rejected').length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Pending</span>
                    <span className="font-bold text-lg text-yellow-600">
                      {pendingRequests.filter(r => r.status === 'Pending').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {pendingRequests.slice(0, 5).map(req => (
                  <div key={req.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                    <div>
                      <p className="font-medium">{req.studentName}</p>
                      <p className="text-sm text-gray-500">ID: {req.studentId} | {req.createdAt}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                ))}
                {pendingRequests.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent activity</p>
                )}
              </div>
            </div>
          </div>
        );

      case "student_details":

        if (!selectedStudent) {
          return (
            <div className="p-10 text-center">
              <p className="text-gray-500">No student selected</p>
              <button
                onClick={() => setActivePage("students")}
                className="btn btn-primary mt-4"
              >
                Back to Students
              </button>
            </div>
          );
        }

        // Get student's documents
        const studentDocs = allDocs.filter(doc => doc.studentId === selectedStudent.id);

        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={() => setActivePage("students")}
                className="text-indigo-600 hover:text-indigo-800"
              >
                ← Back to Students
              </button>
              <h1 className="text-3xl font-bold">Student Details</h1>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Student Information */}
              <div className="card p-6">
                <h2 className="text-xl font-bold mb-4">Student Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                    <p className="text-lg font-semibold">{selectedStudent.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Student ID</label>
                    <p className="text-lg">{selectedStudent.id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                    <p className="text-lg">{selectedStudent.dept}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Year</label>
                    <p className="text-lg">{selectedStudent.year}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <p className="text-lg">{selectedStudent.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      selectedStudent.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                      selectedStudent.status === 'Graduating' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                    }`}>
                      {selectedStudent.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div className="card p-6">
                <h2 className="text-xl font-bold mb-4">Academic Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Semester</label>
                    <p className="text-lg">{selectedStudent.year === '4th Year' ? '8th Semester' : selectedStudent.year === '3rd Year' ? '6th Semester' : selectedStudent.year === '2nd Year' ? '4th Semester' : '2nd Semester'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">CGPA</label>
                    <p className="text-lg">{selectedStudent.id === 's1' ? '8.7' : selectedStudent.id === 's2' ? '8.9' : selectedStudent.id === 's3' ? '8.5' : '9.1'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Backlogs</label>
                    <p className="text-lg">{selectedStudent.id === 's1' ? '0' : selectedStudent.id === 's2' ? '1' : selectedStudent.id === 's3' ? '0' : '0'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Attendance %</label>
                    <p className="text-lg">{selectedStudent.id === 's1' ? '92%' : selectedStudent.id === 's2' ? '88%' : selectedStudent.id === 's3' ? '95%' : '91%'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Documents Section */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">Uploaded Documents</h2>
              {studentDocs.length === 0 ? (
                <p className="text-gray-500">No documents uploaded yet.</p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {studentDocs.map(doc => (
                    <div key={doc.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-all">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center flex-shrink-0">
                          <div className="icon-file-text text-indigo-600 dark:text-indigo-400"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{doc.name}</h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {doc.fileName || 'No file uploaded'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {doc.date || 'Not uploaded'}
                          </p>
                          <div className="mt-2">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                              doc.status === 'verified' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                              doc.status === 'uploaded' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                              'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                            }`}>
                              {doc.status}
                            </span>
                          </div>
                          {doc.url && (
                            <button
                              onClick={() => window.open(doc.url, '_blank')}
                              className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                            >
                              View Document
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* TC Request History */}
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">TC Request History</h2>
              {pendingRequests.filter(req => req.studentId === selectedStudent.id).length === 0 ? (
                <p className="text-gray-500">No TC requests submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {pendingRequests.filter(req => req.studentId === selectedStudent.id).map(req => (
                    <div key={req.id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                      <div>
                        <p className="font-medium">Request #{req.id}</p>
                        <p className="text-sm text-gray-500">Submitted: {req.createdAt}</p>
                        <p className="text-sm text-gray-500">Reason: {req.reason}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                        req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="p-10 text-center">
            <h2 className="text-xl font-bold mb-4">Page Not Found</h2>
            <p className="text-gray-500 mb-6">The page you're looking for doesn't exist.</p>
            <button
              onClick={() => setActivePage("dashboard")}
              className="btn btn-primary"
            >
              Go to Dashboard
            </button>
          </div>
        );
    }

  };

  return (

    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">

      <Sidebar
        role="faculty"
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        currentUser={currentUser}
      />

      <div className="flex-1 md:ml-64">

        <div className="flex justify-end p-6">
          <ThemeToggle />
        </div>

        <main className="p-6 max-w-6xl mx-auto">
          {renderContent()}
        </main>

      </div>

    </div>

  );
}

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(
  <ErrorBoundary>
    <ThemeProvider>
      <FacultyApp />
    </ThemeProvider>
  </ErrorBoundary>
);