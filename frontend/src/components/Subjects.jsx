import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, RefreshCw, X, BookOpen } from "lucide-react";
import { apiFetch } from "../services/api";

function Subjects({ role }) {
  const isAdmin = role === 'ADMIN';
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    subjectCode: "",
    subjectName: "",
    semester: "",
    department: "CSE",
  };

  const [form, setForm] = useState(emptyForm);

  async function fetchSubjects() {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("/subjects");

      if (!response.ok) {
        throw new Error("Unable to load subjects.");
      }

      const data = await response.json();
      setSubjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSubjects();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(subject) {
    setEditingId(subject.id);
    setForm({
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      semester: String(subject.semester),
      department: subject.department || "CSE",
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const payload = {
      subjectCode: form.subjectCode.trim(),
      subjectName: form.subjectName.trim(),
      semester: Number(form.semester),
      department: form.department.trim(),
    };

    try {
      const response = await apiFetch(
        editingId ? `/subjects/${editingId}` : "/subjects",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save subject.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchSubjects();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subject?",
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(`/subjects/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete subject.");
      }

      await fetchSubjects();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="subjects-page">
      <div className="subjects-heading">
        <div>
          <h2>Subjects Management</h2>
          <p>Manage academic subjects and semester details.</p>
        </div>

        <div className="subjects-actions">
          <button className="subject-refresh-btn" onClick={fetchSubjects}>
            <RefreshCw size={16} /> Refresh
          </button>

          {isAdmin && <button className="subject-add-btn" onClick={openAddForm}>
            <Plus size={17} /> Add Subject
          </button>}
        </div>
      </div>

      {error && <div className="subject-error">{error}</div>}

      {isAdmin && showForm && (
        <form className="subject-form" onSubmit={handleSubmit}>
          <div className="subject-form-heading">
            <h3>{editingId ? "Edit Subject" : "Add New Subject"}</h3>
            <button
              type="button"
              className="subject-close-btn"
              onClick={() => setShowForm(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="subject-form-grid">
            <label>
              Subject Code
              <input
                name="subjectCode"
                value={form.subjectCode}
                onChange={handleChange}
                placeholder="Example: CS501"
                required
              />
            </label>

            <label>
              Subject Name
              <input
                name="subjectName"
                value={form.subjectName}
                onChange={handleChange}
                placeholder="Example: Advanced Java"
                required
              />
            </label>

            <label>
              Semester
              <input
                name="semester"
                type="number"
                min="1"
                max="8"
                value={form.semester}
                onChange={handleChange}
                placeholder="Example: 5"
                required
              />
            </label>

            <label>
              Department
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="Example: CSE"
                required
              />
            </label>
          </div>

          <div className="subject-form-buttons">
            <button type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="subject-save-btn">
              {editingId ? "Update Subject" : "Save Subject"}
            </button>
          </div>
        </form>
      )}

      <div className="subject-summary">
        <div className="subject-summary-icon">
          <BookOpen size={23} />
        </div>
        <div>
          <span>Total Subjects</span>
          <h3>{subjects.length}</h3>
        </div>
      </div>

      <div className="subjects-table-container">
        <div className="subjects-table-heading">
          <h3>Subject List</h3>
          <span>{subjects.length} subjects</span>
        </div>

        {loading ? (
          <p className="subject-message">Loading subjects...</p>
        ) : subjects.length === 0 ? (
          <div className="subject-empty">
            <BookOpen size={35} />
            <h3>No subjects added yet</h3>
            <p>Click Add Subject to create your first subject.</p>
          </div>
        ) : (
          <div className="subject-table-scroll">
            <table className="subjects-table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Name</th>
                  <th>Semester</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.id}>
                    <td>
                      <strong>{subject.subjectCode}</strong>
                    </td>
                    <td>{subject.subjectName}</td>
                    <td>{subject.semester}</td>
                    <td>{subject.department}</td>
                    <td>
                      {isAdmin && <div className="subject-row-actions">
                        <button
                          className="subject-edit-btn"
                          onClick={() => openEditForm(subject)}
                          title="Edit subject"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="subject-delete-btn"
                          onClick={() => handleDelete(subject.id)}
                          title="Delete subject"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>}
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

export default Subjects;
