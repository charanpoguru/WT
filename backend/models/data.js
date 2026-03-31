// Data models and in-memory storage
const students = [
  { id: "s1", name: "Alex Student", dept: "Computer Science", year: "4th Year", email: "alex@univ.edu", status: "Active" },
  { id: "s2", name: "Maria Garcia", dept: "Electrical Eng.", year: "3rd Year", email: "maria@univ.edu", status: "Active" },
  { id: "s3", name: "John Doe", dept: "Mechanical Eng.", year: "4th Year", email: "john@univ.edu", status: "Graduating" },
  { id: "s4", name: "Samantha Lee", dept: "Computer Science", year: "2nd Year", email: "sam@univ.edu", status: "Active" },
];

const faculty = [
  { id: "f1", name: "Dr. Sarah Wilson", role: "Class Advisor", dept: "Computer Science", email: "sarah.w@univ.edu" },
  { id: "f2", name: "Prof. Alan Turing", role: "Head of Dept", dept: "Computer Science", email: "alan.t@univ.edu" },
  { id: "f3", name: "Dr. James Principal", role: "Principal", dept: "Administration", email: "principal@univ.edu" },
  { id: "f4", name: "Mrs. Emily Librarian", role: "Librarian", dept: "Library", email: "library@univ.edu" },
];

const documents = [
  { id: 1, name: "No Dues Certificate", type: "no_dues", status: "verified", fileName: "no_dues_signed.pdf", date: "Mar 5, 2026", url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000&auto=format&fit=crop", studentId: "s1", studentName: "Alex Student" },
  { id: 2, name: "College ID Card", type: "id_card", status: "uploaded", fileName: "id_card_front.jpg", date: "Mar 8, 2026", url: "https://images.unsplash.com/photo-1589330694653-4a8b243aaf96?q=80&w=1000&auto=format&fit=crop", studentId: "s1", studentName: "Alex Student" },
  { id: 3, name: "Semester Marksheets", type: "marksheets", status: "pending", fileName: null, date: null, url: null, studentId: "s1", studentName: "Alex Student" },
  { id: 4, name: "Internship Certificate", type: "internship", status: "verified", fileName: "intern_cert.pdf", date: "Feb 10, 2026", url: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=1000&auto=format&fit=crop", studentId: "s2", studentName: "Maria Garcia" },
  { id: 5, name: "Library Clearance", type: "library_clearance", status: "verified", fileName: "lib_clearance.pdf", date: "Mar 3, 2026", url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=1000&auto=format&fit=crop", studentId: "s2", studentName: "Maria Garcia" },
  { id: 6, name: "Hostel Clearance", type: "hostel_clearance", status: "uploaded", fileName: "hostel_clearance.jpg", date: "Mar 1, 2026", url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1000&auto=format&fit=crop", studentId: "s3", studentName: "John Doe" },
  { id: 7, name: "College ID Card", type: "id_card", status: "verified", fileName: "id_card.jpg", date: "Feb 15, 2026", url: "https://images.unsplash.com/photo-1589330694653-4a8b243aaf96?q=80&w=1000&auto=format&fit=crop", studentId: "s3", studentName: "John Doe" },
  { id: 8, name: "Semester Marksheets", type: "marksheets", status: "verified", fileName: "marksheets_sem8.pdf", date: "Feb 20, 2026", url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000&auto=format&fit=crop", studentId: "s3", studentName: "John Doe" },
  { id: 9, name: "No Dues Certificate", type: "no_dues", status: "uploaded", fileName: "no_dues.pdf", date: "Mar 6, 2026", url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000&auto=format&fit=crop", studentId: "s4", studentName: "Samantha Lee" },
  { id: 10, name: "College ID Card", type: "id_card", status: "verified", fileName: "id_card.jpg", date: "Feb 28, 2026", url: "https://images.unsplash.com/photo-1589330694653-4a8b243aaf96?q=80&w=1000&auto=format&fit=crop", studentId: "s4", studentName: "Samantha Lee" },
];

const requests = [
  {
    id: "REQ-001",
    studentId: "s1",
    studentName: "Alex Student",
    facultyId: "f2",
    facultyName: "Prof. Alan Turing",
    dept: "Computer Science",
    type: "Transfer Certificate",
    status: "Pending",
    documents: ["id_card", "marksheets"],
    createdAt: "Mar 8, 2026",
    reason: "Graduation",
  },
  {
    id: "REQ-002",
    studentId: "s2",
    studentName: "Maria Garcia",
    facultyId: "f2",
    facultyName: "Prof. Alan Turing",
    dept: "Electrical Eng.",
    type: "Transfer Certificate",
    status: "Pending",
    documents: ["internship"],
    createdAt: "Mar 7, 2026",
    reason: "Job requirement",
  },
];

module.exports = {
  students,
  faculty,
  documents,
  requests,
};
