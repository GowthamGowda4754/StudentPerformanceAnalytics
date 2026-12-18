import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Award,
  BookOpen,
  ClipboardCheck,
  ChartNoAxesCombined,
  GraduationCap,
  Search,
  Plus,
  Bell,
  Menu,
  X,
  Trash2,
  Pencil,
  RefreshCw,
  Save,
  TrendingUp,
  FileText,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import Subjects from "./components/Subjects";
import Attendance from "./components/Attendance";
import Reports from "./components/Reports";
import { apiFetch, getSession, loginUser, clearSession } from "./services/api";
import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Marks", icon: Award },
  { name: "Subjects", icon: BookOpen },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Reports", icon: FileText },
];

const emptyStudentForm = {
  name: "",
  usn: "",
  branch: "CSE",
  semester: 2,
  email: "",
  password: "",
};

const emptyMarkForm = {
  studentId: "",
  subject: "",
  marksObtained: "",
  maxMarks: "100",
  examType: "Internal Assessment",
};

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [session, setSession] = useState(() => getSession());
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const isAdmin = session?.role === "ADMIN";
  const isStudent = session?.role === "STUDENT";
  const [studentProfile, setStudentProfile] = useState(null);

  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState(emptyStudentForm);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSaving, setStudentSaving] = useState(false);

  const [showMarkModal, setShowMarkModal] = useState(false);
  const [markForm, setMarkForm] = useState(emptyMarkForm);
  const [markSaving, setMarkSaving] = useState(false);
  const [markError, setMarkError] = useState("");
  const [markSearch, setMarkSearch] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function fetchStudents() {
    try {
      const response = await apiFetch(
        isStudent ? "/students/me" : "/students"
      );
      if (!response.ok) throw new Error("Unable to load students");

      const data = await response.json();

      if (isStudent) {
        setStudentProfile(data);
        setStudents(data ? [data] : []);
      } else {
        setStudents(data);
      }

      setError("");
    } catch (err) {
      console.error("Student loading error:", err);
      setError("Could not load student information. Please refresh.");
    }
  }

  async function fetchMarks() {
    try {
      const response = await apiFetch(
        isStudent ? "/marks/me" : "/marks"
      );
      if (!response.ok) throw new Error("Unable to load marks");

      const data = await response.json();
      setMarks(data);
      setMarkError("");
    } catch {
      setMarkError("Could not load marks. Please check the backend.");
    }
  }

  async function fetchAttendance() {
    try {
      const response = await apiFetch(
        isStudent ? "/attendance/me" : "/attendance"
      );
      if (!response.ok) throw new Error("Unable to load attendance");

      const data = await response.json();
      setAttendance(data);
    } catch (err) {
      console.error("Attendance loading error:", err);
    }
  }

  async function refreshData() {
    if (!getSession()) return;

    setLoading(true);

    await Promise.all([fetchStudents(), fetchMarks(), fetchAttendance()]);

    setLoading(false);
  }

  useEffect(() => {
    if (session) refreshData();
  }, [session]);

  useEffect(() => {
    function handleAuthExpired() {
      setSession(null);
      setStudents([]);
      setMarks([]);
      setAttendance([]);
      setError("Your session has expired. Please log in again.");
    }

    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const data = await loginUser(loginEmail.trim(), loginPassword);
      setSession(data);
      setLoginPassword("");
    } catch (err) {
      setLoginError(err.message || "Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    setStudents([]);
    setMarks([]);
    setAttendance([]);
    setStudentProfile(null);
    setError("");
    setMarkError("");
    setShowStudentModal(false);
    setShowMarkModal(false);
    setActivePage("Dashboard");
  }

  function openAddStudent() {
    setEditingStudent(null);
    setStudentForm(emptyStudentForm);
    setShowStudentModal(true);
  }

  function openEditStudent(student) {
    setEditingStudent(student);

    setStudentForm({
      name: student.name || "",
      usn: student.usn || "",
      branch: student.branch || "CSE",
      semester: student.semester || 1,
      email: student.email || "",
      password: "",
    });

    setShowStudentModal(true);
  }

  async function handleStudentSubmit(event) {
    event.preventDefault();
    setStudentSaving(true);

    try {
      const endpoint = editingStudent
        ? `/students/${editingStudent.id}`
        : "/students";

      const response = await apiFetch(endpoint, {
        method: editingStudent ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: studentForm.name,
          usn: studentForm.usn,
          branch: studentForm.branch,
          semester: Number(studentForm.semester),
          email: studentForm.email,
          ...(!editingStudent ? { password: studentForm.password } : {}),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save student");
      }

      setShowStudentModal(false);
      setStudentForm(emptyStudentForm);
      setEditingStudent(null);

      await fetchStudents();
    } catch (err) {
      alert(err.message || "Could not save student.");
    } finally {
      setStudentSaving(false);
    }
  }

  async function deleteStudent(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await apiFetch(`/students/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Unable to delete student");

      await refreshData();
    } catch (err) {
      alert(err.message || "Could not delete student.");
    }
  }

  function openAddMark() {
    setMarkForm({
      ...emptyMarkForm,
      studentId: students.length ? String(students[0].id) : "",
    });

    setMarkError("");
    setShowMarkModal(true);
  }

  async function handleMarkSubmit(event) {
    event.preventDefault();
    setMarkError("");

    const studentId = Number(markForm.studentId);
    const marksObtained = Number(markForm.marksObtained);
    const maxMarks = Number(markForm.maxMarks);

    if (!studentId || !markForm.subject.trim()) {
      setMarkError("Please select a student and enter a subject.");
      return;
    }

    if (
      !Number.isFinite(marksObtained) ||
      !Number.isFinite(maxMarks) ||
      marksObtained < 0 ||
      maxMarks <= 0 ||
      marksObtained > maxMarks
    ) {
      setMarkError(
        "Enter valid marks. Obtained marks cannot exceed maximum marks.",
      );
      return;
    }

    setMarkSaving(true);

    try {
      const response = await apiFetch("/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          subject: markForm.subject.trim(),
          marksObtained,
          maxMarks,
          examType: markForm.examType,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save marks");
      }

      setShowMarkModal(false);
      setMarkForm(emptyMarkForm);

      await fetchMarks();
    } catch (err) {
      setMarkError(err.message || "Could not save marks.");
    } finally {
      setMarkSaving(false);
    }
  }

  async function deleteMark(id) {
    if (!window.confirm("Delete this marks record?")) return;

    try {
      const response = await apiFetch(`/marks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Unable to delete marks record");

      await fetchMarks();
    } catch (err) {
      alert(err.message || "Could not delete marks record.");
    }
  }

  const filteredStudents = useMemo(() => {
    const search = studentSearch.toLowerCase();

    return students.filter(
      (student) =>
        student.name?.toLowerCase().includes(search) ||
        student.usn?.toLowerCase().includes(search),
    );
  }, [students, studentSearch]);

  const filteredMarks = useMemo(() => {
    const search = markSearch.toLowerCase();

    return marks.filter((mark) => {
      const student = students.find(
        (item) => Number(item.id) === Number(mark.studentId),
      );

      return (
        mark.subject?.toLowerCase().includes(search) ||
        mark.examType?.toLowerCase().includes(search) ||
        student?.name?.toLowerCase().includes(search) ||
        student?.usn?.toLowerCase().includes(search)
      );
    });
  }, [marks, students, markSearch]);

  const averagePercentage = marks.length
    ? marks.reduce(
        (sum, mark) =>
          sum + (Number(mark.marksObtained) / Number(mark.maxMarks)) * 100,
        0,
      ) / marks.length
    : 0;

  if (!session) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-icon">
            <GraduationCap size={32} />
          </div>
          <span className="eyebrow">STUDENT PERFORMANCE ANALYTICS</span>
          <h1>Welcome Back</h1>
          <p>Sign in to access your academic dashboard.</p>

          {loginError && <div className="login-error">{loginError}</div>}

          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            value={loginEmail}
            onChange={(event) => setLoginEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="username"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={loginPassword}
            onChange={(event) => setLoginPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={loginLoading}>
            {loginLoading ? "Signing in..." : "Sign In"}
          </button>

          <span className="login-footer">Secure Admin & Teacher Access</span>
        </form>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>Student Analytics</h2>
            <span>PERFORMANCE PORTAL</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation
            .filter((item) =>
              !isStudent ||
              ["Dashboard", "Marks", "Attendance", "Reports"].includes(item.name)
            )
            .map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">
            {session?.fullName?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <strong>{session?.fullName || "User"}</strong>
            <span>{session?.role || "Student Portal"}</span>
          </div>
          <button className="logout-button" onClick={handleLogout} title="Log out">
            Log out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={refreshData}
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>

            <button className="icon-button" title="Notifications">
              <Bell size={18} />
            </button>

            <div className="topbar-avatar">
              {session?.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <div className="page-content">
          {error && <div className="error-banner">{error}</div>}

          {activePage === "Dashboard" && (
            isStudent ? (
              <StudentDashboard
                profile={studentProfile}
                marks={marks}
                attendance={attendance}
                loading={loading}
              />
            ) : (
              <Dashboard
                students={students}
                marks={marks}
                attendance={attendance}
                averagePercentage={averagePercentage}
                role={session?.role}
                onAddStudent={isAdmin ? openAddStudent : null}
                onNavigate={setActivePage}
                loading={loading}
              />
            )
          )}

          {!isStudent && activePage === "Students" && (
            <StudentsPage
              students={filteredStudents}
              search={studentSearch}
              setSearch={setStudentSearch}
              onAdd={isAdmin ? openAddStudent : null}
              onEdit={isAdmin ? openEditStudent : null}
              onDelete={isAdmin ? deleteStudent : null}
              loading={loading}
            />
          )}

          {activePage === "Marks" && (
            <MarksPage
              marks={filteredMarks}
              students={students}
              search={markSearch}
              setSearch={setMarkSearch}
              onAdd={isStudent ? null : openAddMark}
              onDelete={isAdmin ? deleteMark : null}
              averagePercentage={averagePercentage}
              loading={loading}
            />
          )}

          {activePage === "Subjects" && <Subjects role={session?.role} />}

          {activePage === "Attendance" && (
            isStudent ? (
              <StudentAttendancePage attendance={attendance} loading={loading} />
            ) : (
              <Attendance role={session?.role} />
            )
          )}

          {!isStudent && activePage === "Analytics" && (
            <AnalyticsPage
              students={students}
              marks={marks}
              attendance={attendance}
              loading={loading}
            />
          )}

          {activePage === "Reports" && (
            <Reports
              students={students}
              marks={marks}
              attendance={attendance}
              loading={loading}
            />
          )}
        </div>
      </main>

      {isAdmin && showStudentModal && (
        <div className="modal-overlay">
          <form className="student-modal" onSubmit={handleStudentSubmit}>
            <div className="modal-heading">
              <div>
                <h2>{editingStudent ? "Edit Student" : "Add Student"}</h2>
                <p>Enter the student's academic information.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowStudentModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Full Name</label>
            <input
              required
              value={studentForm.name}
              onChange={(e) =>
                setStudentForm({ ...studentForm, name: e.target.value })
              }
              placeholder="Enter student name"
            />

            <label>USN</label>
            <input
              required
              value={studentForm.usn}
              onChange={(e) =>
                setStudentForm({ ...studentForm, usn: e.target.value })
              }
              placeholder="Enter USN"
            />

            <div className="form-row">
              <div>
                <label>Branch</label>
                <input
                  required
                  value={studentForm.branch}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, branch: e.target.value })
                  }
                />
              </div>

              <div>
                <label>Semester</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="8"
                  value={studentForm.semester}
                  onChange={(e) =>
                    setStudentForm({
                      ...studentForm,
                      semester: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <label>Email</label>
            <input
              type="email"
              required
              value={studentForm.email}
              onChange={(e) =>
                setStudentForm({ ...studentForm, email: e.target.value })
              }
              placeholder="Enter email address"
            />

            {!editingStudent && (
              <>
                <label>Student Login Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={studentForm.password}
                  onChange={(e) =>
                    setStudentForm({
                      ...studentForm,
                      password: e.target.value,
                    })
                  }
                  placeholder="Create student login password"
                />
                <small>
                  Minimum 6 characters. The student will use this password to log in.
                </small>
              </>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowStudentModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={studentSaving}
              >
                {studentSaving ? "Saving..." : "Save Student"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showMarkModal && (
        <div className="modal-overlay">
          <form className="student-modal" onSubmit={handleMarkSubmit}>
            <div className="modal-heading">
              <div>
                <h2>Add Student Marks</h2>
                <p>Enter examination marks for a student.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowMarkModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {markError && <div className="marks-error">{markError}</div>}

            <label>Select Student</label>
            <select
              required
              value={markForm.studentId}
              onChange={(e) =>
                setMarkForm({ ...markForm, studentId: e.target.value })
              }
            >
              <option value="">Choose a student</option>

              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} — {student.usn}
                </option>
              ))}
            </select>

            <label>Subject</label>
            <input
              required
              value={markForm.subject}
              onChange={(e) =>
                setMarkForm({ ...markForm, subject: e.target.value })
              }
              placeholder="Example: Java Programming"
            />

            <label>Exam Type</label>
            <select
              value={markForm.examType}
              onChange={(e) =>
                setMarkForm({ ...markForm, examType: e.target.value })
              }
            >
              <option>Internal Assessment</option>
              <option>Mid Semester Examination</option>
              <option>End Semester Examination</option>
              <option>Assignment</option>
              <option>Practical Examination</option>
            </select>

            <div className="form-row">
              <div>
                <label>Marks Obtained</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={markForm.marksObtained}
                  onChange={(e) =>
                    setMarkForm({
                      ...markForm,
                      marksObtained: e.target.value,
                    })
                  }
                  placeholder="85"
                />
              </div>

              <div>
                <label>Maximum Marks</label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={markForm.maxMarks}
                  onChange={(e) =>
                    setMarkForm({ ...markForm, maxMarks: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="percentage-preview">
              <span>Calculated Percentage</span>
              <strong>
                {Number(markForm.maxMarks) > 0 && markForm.marksObtained !== ""
                  ? (
                      (Number(markForm.marksObtained) /
                        Number(markForm.maxMarks)) *
                      100
                    ).toFixed(2) + "%"
                  : "--"}
              </strong>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowMarkModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={markSaving || students.length === 0}
              >
                <Save size={16} />
                {markSaving ? "Saving..." : "Save Marks"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


function StudentDashboard({ profile, marks, attendance, loading }) {
  const average = marks.length
    ? marks.reduce((sum, item) => {
        const obtained = Number(item.marksObtained || 0);
        const maximum = Number(item.maxMarks || 0);
        return sum + (maximum > 0 ? (obtained / maximum) * 100 : 0);
      }, 0) / marks.length
    : 0;

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>My Student Dashboard</h1>
          <p>Welcome, {profile?.name || "Student"}! Here is your academic overview.</p>
        </div>
      </div>

      {loading && <p>Loading your academic information...</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>My Subjects / Marks Records</span>
          <h2>{marks.length}</h2>
        </div>
        <div className="stat-card">
          <span>Average Percentage</span>
          <h2>{average.toFixed(2)}%</h2>
        </div>
        <div className="stat-card">
          <span>Attendance Records</span>
          <h2>{attendance.length}</h2>
        </div>
      </div>

      <div className="content-card">
        <h2>My Profile</h2>
        {profile ? (
          <div className="student-profile-details">
            <p><strong>Name:</strong> {profile.name || "—"}</p>
            <p><strong>USN:</strong> {profile.usn || "—"}</p>
            <p><strong>Branch:</strong> {profile.branch || "—"}</p>
            <p><strong>Semester:</strong> {profile.semester ?? "—"}</p>
            <p><strong>Email:</strong> {profile.email || "—"}</p>
          </div>
        ) : (
          <p>Your profile information could not be loaded.</p>
        )}
      </div>

      <div className="content-card">
        <h2>Recent Marks</h2>
        {marks.length ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Exam</th>
                  <th>Marks</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((item, index) => {
                  const obtained = Number(item.marksObtained || 0);
                  const maximum = Number(item.maxMarks || 0);
                  const percentage = maximum > 0
                    ? (obtained / maximum) * 100
                    : 0;

                  return (
                    <tr key={item.id || index}>
                      <td>{item.subject || "—"}</td>
                      <td>{item.examType || "—"}</td>
                      <td>{obtained} / {maximum}</td>
                      <td>{percentage.toFixed(2)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No marks have been added yet.</p>
        )}
      </div>
    </div>
  );
}

function StudentAttendancePage({ attendance, loading }) {
  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>My Attendance</h1>
          <p>View your attendance records.</p>
        </div>
      </div>

      {loading && <p>Loading attendance...</p>}

      <div className="content-card">
        {attendance.length ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>{item.date || item.attendanceDate || "—"}</td>
                    <td>{item.subject || "—"}</td>
                    <td>{item.status || (item.present ? "Present" : "—")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No attendance records are available yet.</p>
        )}
      </div>
    </div>
  );
}

function Dashboard({
  students,
  marks,
  attendance,
  averagePercentage,
  role,
  onAddStudent,
  onNavigate,
  loading,
}) {
  const isAdmin = role === "ADMIN";

  const presentCount = attendance.filter(
    (record) => record.status?.toLowerCase() === "present",
  ).length;

  const attendanceRate = attendance.length
    ? (presentCount / attendance.length) * 100
    : 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>{isAdmin ? "Admin Dashboard" : "Teacher Dashboard"}</h1>
          <p>
            {isAdmin
              ? "Manage students, academic records and overall performance."
              : "Monitor student performance, examination marks and attendance."}
          </p>
        </div>

        {isAdmin && (
          <button className="primary-button" onClick={onAddStudent}>
            <Plus size={17} /> Add Student
          </button>
        )}
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<Users />}
          title="Total Students"
          value={students.length}
          color="blue"
          subtitle="Registered students"
        />

        <StatCard
          icon={<BookOpen />}
          title="Marks Records"
          value={marks.length}
          color="purple"
          subtitle="Saved examination records"
        />

        <StatCard
          icon={<TrendingUp />}
          title="Average Score"
          value={marks.length ? `${averagePercentage.toFixed(1)}%` : "--"}
          color="green"
          subtitle="Based on saved marks"
        />

        <StatCard
          icon={<ClipboardCheck />}
          title="Attendance"
          value={`${attendanceRate.toFixed(1)}%`}
          color="orange"
          subtitle={`${attendance.length} attendance records`}
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Performance Overview</h2>
              <p>Open Analytics for actual subject-wise performance</p>
            </div>
          </div>

          <div className="chart-container">
            {marks.length === 0 ? (
              <p className="table-message">
                Add examination marks to view performance.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={marks.map((mark) => ({
                    subject: mark.subject,
                    score:
                      Number(mark.maxMarks) > 0
                        ? (Number(mark.marksObtained) / Number(mark.maxMarks)) *
                          100
                        : 0,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="subject" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar
                    dataKey="score"
                    name="Percentage"
                    fill="#5578e8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage academic information</p>
            </div>
          </div>

          {isAdmin && (
            <button onClick={onAddStudent} className="quick-action">
              <Users size={19} />
              <span>Add new student</span>
              <Plus size={17} />
            </button>
          )}

          <button onClick={() => onNavigate("Marks")} className="quick-action">
            <Award size={19} />
            <span>Enter examination marks</span>
            <Plus size={17} />
          </button>

          <button
            onClick={() => onNavigate("Students")}
            className="quick-action"
          >
            <BookOpen size={19} />
            <span>View student records</span>
            <Plus size={17} />
          </button>

          <button
            onClick={() => onNavigate("Analytics")}
            className="quick-action"
          >
            <ChartNoAxesCombined size={19} />
            <span>View Analytics</span>
            <Plus size={17} />
          </button>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Recently Registered Students</h2>
            <p>Latest student records from the database</p>
          </div>

          <button
            className="text-button"
            onClick={() => onNavigate("Students")}
          >
            View all
          </button>
        </div>

        {loading ? (
          <p className="table-message">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="table-message">No students registered yet.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>USN</th>
                  <th>Branch</th>
                  <th>Semester</th>
                </tr>
              </thead>

              <tbody>
                {students
                  .slice(-5)
                  .reverse()
                  .map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.usn}</td>
                      <td>{student.branch}</td>
                      <td>{student.semester}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function AnalyticsPage({ students, marks, attendance, loading }) {
  const overallAverage = marks.length
    ? marks.reduce((sum, mark) => {
        const max = Number(mark.maxMarks);
        const obtained = Number(mark.marksObtained);

        return sum + (max > 0 ? (obtained / max) * 100 : 0);
      }, 0) / marks.length
    : 0;

  const presentCount = attendance.filter(
    (record) => record.status?.toLowerCase() === "present",
  ).length;

  const absentCount = attendance.filter(
    (record) => record.status?.toLowerCase() === "absent",
  ).length;

  const attendanceRate = attendance.length
    ? (presentCount / attendance.length) * 100
    : 0;

  const subjectMap = {};

  marks.forEach((mark) => {
    const subject = mark.subject || "Unknown";

    if (!subjectMap[subject]) {
      subjectMap[subject] = { total: 0, count: 0 };
    }

    const max = Number(mark.maxMarks);
    const obtained = Number(mark.marksObtained);

    const percentage = max > 0 ? (obtained / max) * 100 : 0;

    subjectMap[subject].total += percentage;
    subjectMap[subject].count += 1;
  });

  const subjectData = Object.entries(subjectMap).map(([subject, data]) => ({
    subject,
    average: Number((data.total / data.count).toFixed(2)),
  }));

  const studentPerformance = students.map((student) => {
    const studentMarks = marks.filter(
      (mark) => Number(mark.studentId) === Number(student.id),
    );

    const average = studentMarks.length
      ? studentMarks.reduce((sum, mark) => {
          const max = Number(mark.maxMarks);
          const obtained = Number(mark.marksObtained);

          return sum + (max > 0 ? (obtained / max) * 100 : 0);
        }, 0) / studentMarks.length
      : 0;

    return {
      ...student,
      average,
      records: studentMarks.length,
    };
  });

  const rankedStudents = [...studentPerformance]
    .filter((student) => student.records > 0)
    .sort((a, b) => b.average - a.average);

  const topStudent = rankedStudents[0];

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACADEMIC INSIGHTS</span>
          <h1>Performance Analytics</h1>
          <p>Analyze student marks, subject performance and attendance.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<Users />}
          title="Total Students"
          value={students.length}
          color="blue"
          subtitle="Registered students"
        />

        <StatCard
          icon={<Award />}
          title="Average Performance"
          value={`${overallAverage.toFixed(1)}%`}
          color="purple"
          subtitle="Based on saved marks"
        />

        <StatCard
          icon={<ClipboardCheck />}
          title="Attendance Rate"
          value={`${attendanceRate.toFixed(1)}%`}
          color="green"
          subtitle={`${presentCount} present records`}
        />

        <StatCard
          icon={<TrendingUp />}
          title="Marks Records"
          value={marks.length}
          color="orange"
          subtitle="Saved examination records"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Subject-wise Performance</h2>
              <p>Average percentage from actual marks records</p>
            </div>
          </div>

          <div className="chart-container">
            {loading ? (
              <p className="table-message">Loading analytics...</p>
            ) : subjectData.length === 0 ? (
              <p className="table-message">
                No marks available to generate analytics.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="subject" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar
                    dataKey="average"
                    name="Average"
                    fill="#5578e8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Attendance Summary</h2>
              <p>Based on saved attendance records</p>
            </div>
          </div>

          <div className="percentage-preview">
            <span>Present</span>
            <strong>{presentCount}</strong>
          </div>

          <div className="percentage-preview">
            <span>Absent</span>
            <strong>{absentCount}</strong>
          </div>

          <div className="percentage-preview">
            <span>Total Records</span>
            <strong>{attendance.length}</strong>
          </div>

          <div className="percentage-preview">
            <span>Attendance Percentage</span>
            <strong>{attendanceRate.toFixed(2)}%</strong>
          </div>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Student Performance Ranking</h2>
            <p>Students ranked by average marks percentage</p>
          </div>
        </div>

        {rankedStudents.length === 0 ? (
          <p className="table-message">
            No examination marks available for ranking.
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>USN</th>
                  <th>Marks Records</th>
                  <th>Average</th>
                </tr>
              </thead>

              <tbody>
                {rankedStudents.map((student, index) => (
                  <tr key={student.id}>
                    <td>#{index + 1}</td>
                    <td>{student.name}</td>
                    <td>{student.usn}</td>
                    <td>{student.records}</td>
                    <td>
                      <strong>{student.average.toFixed(2)}%</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>Top Performer</h2>
            <p>Highest average marks percentage</p>
          </div>
        </div>

        {topStudent ? (
          <div className="percentage-preview">
            <span>
              {topStudent.name} ({topStudent.usn})
            </span>
            <strong>{topStudent.average.toFixed(2)}%</strong>
          </div>
        ) : (
          <p className="table-message">
            Add examination marks to identify the top performer.
          </p>
        )}
      </section>
    </>
  );
}

function StatCard({ icon, title, value, color, subtitle }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>

      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

function StudentsPage({
  students,
  search,
  setSearch,
  onAdd,
  onEdit,
  onDelete,
  loading,
}) {
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">MANAGEMENT</span>
          <h1>Students</h1>
          <p>Add, update, search and manage student records.</p>
        </div>

        {onAdd && (
          <button className="primary-button" onClick={onAdd}>
            <Plus size={17} /> Add Student
          </button>
        )}
      </div>

      <section className="panel">
        <div className="panel-heading student-list-heading">
          <div>
            <h2>Student Directory</h2>
            <p>{students.length} student records</p>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or USN"
            />
          </div>
        </div>

        {loading ? (
          <p className="table-message">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="table-message">No matching students found.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>USN</th>
                  <th>Branch</th>
                  <th>Semester</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.usn}</td>
                    <td>{student.branch}</td>
                    <td>{student.semester}</td>
                    <td>{student.email || "--"}</td>
                    <td>
                      <div className="action-buttons">
                        {onEdit && (
                          <button
                            className="table-action"
                            onClick={() => onEdit(student)}
                            title="Edit student"
                          >
                            <Pencil size={16} />
                          </button>
                        )}

                        {onDelete && (
                          <button
                            className="table-action delete"
                            onClick={() => onDelete(student.id)}
                            title="Delete student"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function MarksPage({
  marks,
  students,
  search,
  setSearch,
  onAdd,
  onDelete,
  averagePercentage,
  loading,
}) {
  function getStudent(studentId) {
    return students.find((student) => Number(student.id) === Number(studentId));
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACADEMIC RECORDS</span>
          <h1>Marks Management</h1>
          <p>Record and monitor examination performance.</p>
        </div>

        {onAdd && (
          <button
            className="primary-button"
            onClick={onAdd}
            disabled={students.length === 0}
          >
            <Plus size={17} /> Add Marks
          </button>
        )}
      </div>

      <div className="marks-summary-grid">
        <div className="marks-summary-card">
          <span>Total Marks Records</span>
          <strong>{marks.length}</strong>
          <Award size={22} />
        </div>

        <div className="marks-summary-card">
          <span>Average Percentage</span>
          <strong>
            {marks.length ? `${averagePercentage.toFixed(2)}%` : "--"}
          </strong>
          <TrendingUp size={22} />
        </div>

        <div className="marks-summary-card">
          <span>Students Registered</span>
          <strong>{students.length}</strong>
          <Users size={22} />
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading student-list-heading">
          <div>
            <h2>Examination Records</h2>
            <p>Marks saved in your MySQL database</p>
          </div>

          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or subject"
            />
          </div>
        </div>

        {loading ? (
          <p className="table-message">Loading marks...</p>
        ) : marks.length === 0 ? (
          <p className="table-message">
            No marks records found. Click Add Marks to enter the first record.
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>USN</th>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Percentage</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {marks.map((mark) => {
                  const student = getStudent(mark.studentId);

                  const percentage =
                    Number(mark.maxMarks) > 0
                      ? (Number(mark.marksObtained) / Number(mark.maxMarks)) *
                        100
                      : 0;

                  return (
                    <tr key={mark.id}>
                      <td>{student?.name || `Student #${mark.studentId}`}</td>
                      <td>{student?.usn || "--"}</td>
                      <td>{mark.subject}</td>
                      <td>{mark.examType}</td>
                      <td>
                        <strong>
                          {mark.marksObtained}/{mark.maxMarks}
                        </strong>
                      </td>
                      <td>
                        <span className="marks-percentage">
                          {percentage.toFixed(2)}%
                        </span>
                      </td>
                      <td>
                        {onDelete && (
                          <button
                            className="table-action delete"
                            onClick={() => onDelete(mark.id)}
                            title="Delete marks"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export default App;
