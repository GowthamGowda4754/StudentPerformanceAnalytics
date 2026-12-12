
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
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
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./App.css";

const API_URL = "http://localhost:8080/api/students";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    usn: "",
    branch: "CSE",
    semester: 2,
    email: "",
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: Users },
    { name: "Subjects", icon: BookOpen },
    { name: "Attendance", icon: ClipboardCheck },
    { name: "Analytics", icon: ChartNoAxesCombined },
  ];

  async function fetchStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch students");
      }

      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError("Cannot connect to backend. Check that Spring Boot is running on port 8080.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "semester" ? Number(value) : value,
    }));
  }

  function openAddForm() {
    setEditingStudent(null);
    setFormData({
      name: "",
      usn: "",
      branch: "CSE",
      semester: 2,
      email: "",
    });
    setShowForm(true);
  }

  function openEditForm(student) {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      usn: student.usn,
      branch: student.branch || "CSE",
      semester: student.semester,
      email: student.email || "",
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const url = editingStudent
        ? `${API_URL}/${editingStudent.id}`
        : API_URL;

      const response = await fetch(url, {
        method: editingStudent ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save student");
      }

      setShowForm(false);
      setEditingStudent(null);
      await fetchStudents();
    } catch (err) {
      alert(err.message || "Something went wrong");
    }
  }

  async function deleteStudent(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete student");
      }

      await fetchStudents();
    } catch (err) {
      alert(err.message);
    }
  }

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.usn} ${student.branch}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const chartData = [
    { subject: "Java", score: 78 },
    { subject: "DSA", score: 85 },
    { subject: "DBMS", score: 72 },
    { subject: "Python", score: 90 },
    { subject: "OS", score: 68 },
  ];

  return (
    <div className="app-layout">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <div>
            <h2>EduMetrics</h2>
            <span>STUDENT ANALYTICS</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <GraduationCap size={25} />
            <h4>Learning made smarter</h4>
            <p>Track student progress and improve academic performance.</p>
          </div>
          <p className="sidebar-version">Student Analytics System v1.0</p>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="breadcrumb">Pages / {activePage}</p>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="topbar-right">
            <span className="academic-year">Academic Year 2026–27</span>
            <button className="icon-button" title="Notifications">
              <Bell size={19} />
            </button>
            <div className="profile-avatar">G</div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <h1>Welcome back!</h1>
                <p>Here's what's happening with your students today.</p>
              </div>
              <button className="refresh-button" onClick={fetchStudents}>
                <RefreshCw size={16} />
                Refresh data
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <Users size={22} />
                </div>
                <p>Total Students</p>
                <h2>{loading ? "..." : students.length}</h2>
                <span>Registered students</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">
                  <BookOpen size={22} />
                </div>
                <p>Subjects</p>
                <h2>05</h2>
                <span>Academic subjects</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <ClipboardCheck size={22} />
                </div>
                <p>Attendance</p>
                <h2>--</h2>
                <span>Not configured yet</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">
                  <ChartNoAxesCombined size={22} />
                </div>
                <p>Average Score</p>
                <h2>--</h2>
                <span>Marks not entered yet</span>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="panel performance-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Subject Performance</h3>
                    <p>Illustrative sample scores, not student records</p>
                  </div>
                  <span className="sample-label">DEMO DATA</span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#edf0f5"
                      />
                      <XAxis
                        dataKey="subject"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#7c8495", fontSize: 12 }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#7c8495", fontSize: 12 }}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="score"
                        fill="#6658d3"
                        radius={[6, 6, 0, 0]}
                        barSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel quick-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Quick Actions</h3>
                    <p>Manage academic records</p>
                  </div>
                </div>

                <button
                  className="quick-action"
                  onClick={openAddForm}
                >
                  <span className="quick-icon purple">
                    <Plus size={20} />
                  </span>
                  <span>
                    <strong>Add Student</strong>
                    <small>Register a new student</small>
                  </span>
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Students")}
                >
                  <span className="quick-icon blue">
                    <Users size={20} />
                  </span>
                  <span>
                    <strong>View Students</strong>
                    <small>Manage student records</small>
                  </span>
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage("Analytics")}
                >
                  <span className="quick-icon green">
                    <ChartNoAxesCombined size={20} />
                  </span>
                  <span>
                    <strong>View Analytics</strong>
                    <small>Explore performance</small>
                  </span>
                </button>
              </div>
            </div>

            <div className="panel recent-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recently Registered Students</h3>
                  <p>Student records fetched from MySQL</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setActivePage("Students")}
                >
                  View all
                </button>
              </div>

              <StudentTable
                students={students.slice(0, 5)}
                loading={loading}
                onEdit={openEditForm}
                onDelete={deleteStudent}
              />
            </div>
          </section>
        )}

        {activePage === "Students" && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <h1>Student Management</h1>
                <p>Register, view, update and manage student records.</p>
              </div>
              <button className="primary-button" onClick={openAddForm}>
                <Plus size={18} />
                Add Student
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="panel student-panel">
              <div className="student-toolbar">
                <div>
                  <h3>All Students</h3>
                  <p>{students.length} registered students</p>
                </div>

                <div className="search-box">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="Search name, USN or branch..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>

              <StudentTable
                students={filteredStudents}
                loading={loading}
                onEdit={openEditForm}
                onDelete={deleteStudent}
              />
            </div>
          </section>
        )}

        {!["Dashboard", "Students"].includes(activePage) && (
          <section className="page-content">
            <div className="coming-soon">
              <div className="coming-icon">
                <GraduationCap size={34} />
              </div>
              <h1>{activePage}</h1>
              <p>
                This section is coming next. We'll connect it to your
                student database as we build the system.
              </p>
            </div>
          </section>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="student-modal">
            <div className="modal-heading">
              <div>
                <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>
                <p>Enter the student's academic details.</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter student name"
                required
              />

              <label>University Seat Number (USN)</label>
              <input
                name="usn"
                value={formData.usn}
                onChange={handleInputChange}
                placeholder="Enter USN"
                required
              />

              <div className="form-row">
                <div>
                  <label>Branch</label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleInputChange}
                  >
                    <option value="CSE">CSE</option>
                    <option value="ISE">ISE</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="ME">Mechanical</option>
                    <option value="CIVIL">Civil</option>
                  </select>
                </div>

                <div>
                  <label>Semester</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                      <option key={semester} value={semester}>
                        {semester}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="student@example.com"
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  {editingStudent ? "Update Student" : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentTable({ students, loading, onEdit, onDelete }) {
  if (loading) {
    return <div className="table-message">Loading student records...</div>;
  }

  if (students.length === 0) {
    return <div className="table-message">No student records found.</div>;
  }

  return (
    <div className="table-scroll">
      <table className="student-table">
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>USN</th>
            <th>BRANCH</th>
            <th>SEMESTER</th>
            <th>EMAIL</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>
                <div className="student-name-cell">
                  <div className="student-avatar">
                    {student.name?.charAt(0).toUpperCase()}
                  </div>
                  <strong>{student.name}</strong>
                </div>
              </td>
              <td>{student.usn}</td>
              <td>
                <span className="branch-tag">{student.branch}</span>
              </td>
              <td>{student.semester}</td>
              <td>{student.email || "—"}</td>
              <td>
                <div className="action-buttons">
                  <button
                    className="table-action edit"
                    title="Edit"
                    onClick={() => onEdit(student)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="table-action delete"
                    title="Delete"
                    onClick={() => onDelete(student.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
