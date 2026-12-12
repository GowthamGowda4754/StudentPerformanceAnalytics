import { useEffect, useState } from "react";
import { Plus, Trash2, RefreshCw, CalendarCheck } from "lucide-react";
import { apiFetch } from "../services/api";

function Attendance({ role }) {
  const isAdmin = role === 'ADMIN';
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    studentId: "",
    subjectId: "",
    attendanceDate: new Date().toISOString().split("T")[0],
    status: "Present",
  });

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [attendanceRes, studentsRes, subjectsRes] = await Promise.all([
        apiFetch("/attendance"),
        apiFetch("/students"),
        apiFetch("/subjects"),
      ]);

      if (!attendanceRes.ok || !studentsRes.ok || !subjectsRes.ok) {
        throw new Error("Unable to load attendance data.");
      }

      const [attendanceData, studentsData, subjectsData] = await Promise.all([
        attendanceRes.json(),
        studentsRes.json(),
        subjectsRes.json(),
      ]);

      setRecords(attendanceData);
      setStudents(studentsData);
      setSubjects(subjectsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.studentId || !form.subjectId) {
      setError("Please select both a student and a subject.");
      return;
    }

    try {
      const response = await apiFetch("/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: Number(form.studentId),
          subjectId: Number(form.subjectId),
          attendanceDate: form.attendanceDate,
          status: form.status,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save attendance.");
      }

      setShowForm(false);
      setForm({
        studentId: "",
        subjectId: "",
        attendanceDate: new Date().toISOString().split("T")[0],
        status: "Present",
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this attendance record?")) return;

    try {
      const response = await apiFetch(`/attendance/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete attendance record.");
      }

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function getStudentName(id) {
    return (
      students.find((student) => student.id === id)?.name || `Student #${id}`
    );
  }

  function getSubjectName(id) {
    return (
      subjects.find((subject) => subject.id === id)?.subjectName ||
      `Subject #${id}`
    );
  }

  const presentCount = records.filter(
    (record) => record.status === "Present",
  ).length;

  const absentCount = records.filter(
    (record) => record.status === "Absent",
  ).length;

  const attendancePercentage = records.length
    ? ((presentCount / records.length) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="attendance-page">
      <div className="attendance-heading">
        <div>
          <h2>Attendance Management</h2>
          <p>Track and manage student attendance records.</p>
        </div>

        <div className="attendance-actions">
          <button className="attendance-refresh" onClick={loadData}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            className="attendance-add"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={17} /> Mark Attendance
          </button>
        </div>
      </div>

      {error && <div className="attendance-error">{error}</div>}

      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <span>Total Records</span>
          <h3>{records.length}</h3>
        </div>
        <div className="attendance-stat-card">
          <span>Present</span>
          <h3>{presentCount}</h3>
        </div>
        <div className="attendance-stat-card">
          <span>Absent</span>
          <h3>{absentCount}</h3>
        </div>
        <div className="attendance-stat-card">
          <span>Attendance Rate</span>
          <h3>{attendancePercentage}%</h3>
        </div>
      </div>

      {showForm && (
        <form className="attendance-form" onSubmit={handleSubmit}>
          <h3>Mark Student Attendance</h3>

          <div className="attendance-form-grid">
            <label>
              Student
              <select
                value={form.studentId}
                onChange={(e) =>
                  setForm({ ...form, studentId: e.target.value })
                }
                required
              >
                <option value="">Select Student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.usn})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Subject
              <select
                value={form.subjectId}
                onChange={(e) =>
                  setForm({ ...form, subjectId: e.target.value })
                }
                required
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subjectCode} - {subject.subjectName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Attendance Date
              <input
                type="date"
                value={form.attendanceDate}
                onChange={(e) =>
                  setForm({ ...form, attendanceDate: e.target.value })
                }
                required
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </label>
          </div>

          <div className="attendance-form-buttons">
            <button type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="attendance-save">
              Save Attendance
            </button>
          </div>
        </form>
      )}

      <div className="attendance-table-card">
        <div className="attendance-table-heading">
          <h3>Attendance Records</h3>
          <CalendarCheck size={22} />
        </div>

        {loading ? (
          <p className="attendance-empty">Loading attendance...</p>
        ) : records.length === 0 ? (
          <div className="attendance-empty">
            <CalendarCheck size={35} />
            <h3>No attendance records yet</h3>
            <p>Click Mark Attendance to add your first record.</p>
          </div>
        ) : (
          <div className="attendance-table-scroll">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{getStudentName(record.studentId)}</td>
                    <td>{getSubjectName(record.subjectId)}</td>
                    <td>{record.attendanceDate}</td>
                    <td>
                      <span
                        className={`attendance-badge ${record.status.toLowerCase()}`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td>
                      {isAdmin && <button
                        className="attendance-delete"
                        onClick={() => handleDelete(record.id)}
                        title="Delete record"
                      >
                        <Trash2 size={16} />
                      </button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
