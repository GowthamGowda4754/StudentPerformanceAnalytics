import { useMemo, useState } from "react";
import {
  FileText,
  Download,
  UserRound,
  Award,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./Reports.css";

function Reports({
  students = [],
  marks = [],
  attendance = [],
  loading = false,
}) {
  const [selectedStudentId, setSelectedStudentId] = useState("");

  const selectedStudent = students.find(
    (student) => String(student.id) === String(selectedStudentId),
  );

  const studentMarks = useMemo(
    () =>
      marks.filter(
        (mark) => Number(mark.studentId) === Number(selectedStudentId),
      ),
    [marks, selectedStudentId],
  );

  const studentAttendance = useMemo(
    () =>
      attendance.filter(
        (record) => Number(record.studentId) === Number(selectedStudentId),
      ),
    [attendance, selectedStudentId],
  );

  const markDetails = studentMarks.map((mark) => {
    const obtained = Number(mark.marksObtained) || 0;
    const maximum = Number(mark.maxMarks) || 0;
    const percentage = maximum > 0 ? (obtained / maximum) * 100 : 0;

    return {
      ...mark,
      percentage,
    };
  });

  const average = markDetails.length
    ? markDetails.reduce((sum, mark) => sum + mark.percentage, 0) /
      markDetails.length
    : null;

  const presentCount = studentAttendance.filter(
    (record) => record.status?.toLowerCase() === "present",
  ).length;

  const absentCount = studentAttendance.filter(
    (record) => record.status?.toLowerCase() === "absent",
  ).length;

  const attendancePercentage = studentAttendance.length
    ? (presentCount / studentAttendance.length) * 100
    : null;

  function getPerformanceStatus(value) {
    if (value === null) return "No marks available";
    if (value >= 75) return "Good";
    if (value >= 50) return "Needs Improvement";
    return "At Risk";
  }

  function downloadPDF() {
    if (!selectedStudent) return;

    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("STUDENT PERFORMANCE REPORT", 14, 20);

    doc.setFontSize(11);
    doc.text(`Name: ${selectedStudent.name}`, 14, 34);
    doc.text(`USN: ${selectedStudent.usn}`, 14, 42);
    doc.text(`Branch: ${selectedStudent.branch}`, 14, 50);
    doc.text(`Semester: ${selectedStudent.semester}`, 14, 58);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 66);

    doc.setFontSize(14);
    doc.text("Academic Performance", 14, 82);

    autoTable(doc, {
      startY: 88,
      head: [["Subject", "Exam Type", "Marks", "Maximum", "Percentage"]],
      body: markDetails.length
        ? markDetails.map((mark) => [
            mark.subject || "N/A",
            mark.examType || "N/A",
            mark.marksObtained,
            mark.maxMarks,
            `${mark.percentage.toFixed(2)}%`,
          ])
        : [["No marks recorded", "-", "-", "-", "-"]],
      theme: "grid",
    });

    const afterMarks = doc.lastAutoTable?.finalY || 110;

    doc.setFontSize(14);
    doc.text("Attendance Summary", 14, afterMarks + 15);

    autoTable(doc, {
      startY: afterMarks + 20,
      head: [["Total Records", "Present", "Absent", "Attendance"]],
      body: [
        [
          studentAttendance.length,
          presentCount,
          absentCount,
          attendancePercentage === null
            ? "No records"
            : `${attendancePercentage.toFixed(2)}%`,
        ],
      ],
      theme: "grid",
    });

    const afterAttendance = doc.lastAutoTable?.finalY || afterMarks + 45;

    doc.setFontSize(12);
    doc.text(
      `Average Marks: ${average === null ? "Not available" : `${average.toFixed(2)}%`}`,
      14,
      afterAttendance + 15,
    );
    doc.text(
      `Performance Status: ${getPerformanceStatus(average)}`,
      14,
      afterAttendance + 23,
    );

    doc.save(`${selectedStudent.usn}_Performance_Report.pdf`);
  }

  return (
    <div className="reports-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACADEMIC DOCUMENTS</span>
          <h1>Student Reports</h1>
          <p>Generate an individual academic performance report.</p>
        </div>
      </div>

      <section className="report-selector panel">
        <div className="report-selector-icon">
          <UserRound size={24} />
        </div>

        <div className="report-selector-content">
          <label htmlFor="report-student">Select Student</label>
          <select
            id="report-student"
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
          >
            <option value="">Choose a student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} — {student.usn}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading && <p className="table-message">Loading report data...</p>}

      {!loading && students.length === 0 && (
        <section className="panel report-empty">
          <UserRound size={35} />
          <h2>No students available</h2>
          <p>Add a student before generating a report.</p>
        </section>
      )}

      {!loading && students.length > 0 && !selectedStudent && (
        <section className="panel report-empty">
          <FileText size={35} />
          <h2>Your report will appear here</h2>
          <p>Select a student above to view their academic report.</p>
        </section>
      )}

      {selectedStudent && (
        <>
          <section className="panel report-student-card">
            <div>
              <span className="eyebrow">STUDENT PROFILE</span>
              <h2>{selectedStudent.name}</h2>
              <p>{selectedStudent.usn}</p>
            </div>

            <div className="report-student-details">
              <span>{selectedStudent.branch}</span>
              <span>Semester {selectedStudent.semester}</span>
            </div>
          </section>

          <div className="report-stat-grid">
            <div className="panel report-stat">
              <Award size={22} />
              <span>Average Marks</span>
              <strong>
                {average === null ? "N/A" : `${average.toFixed(2)}%`}
              </strong>
            </div>

            <div className="panel report-stat">
              <BookOpen size={22} />
              <span>Exam Records</span>
              <strong>{studentMarks.length}</strong>
            </div>

            <div className="panel report-stat">
              <ClipboardCheck size={22} />
              <span>Attendance</span>
              <strong>
                {attendancePercentage === null
                  ? "N/A"
                  : `${attendancePercentage.toFixed(2)}%`}
              </strong>
            </div>
          </div>

          <section className="panel report-section">
            <div className="panel-heading">
              <div>
                <h2>Subject-wise Performance</h2>
                <p>Marks and percentage for each examination record</p>
              </div>
            </div>

            {studentMarks.length === 0 ? (
              <p className="table-message">
                No marks recorded for this student.
              </p>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Exam Type</th>
                      <th>Marks</th>
                      <th>Maximum</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {markDetails.map((mark) => (
                      <tr key={mark.id}>
                        <td>{mark.subject || "N/A"}</td>
                        <td>{mark.examType || "N/A"}</td>
                        <td>{mark.marksObtained}</td>
                        <td>{mark.maxMarks}</td>
                        <td>{mark.percentage.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel report-section">
            <div className="panel-heading">
              <div>
                <h2>Attendance Summary</h2>
                <p>Attendance records for the selected student</p>
              </div>
            </div>

            <div className="attendance-report-grid">
              <div>
                <span>Total Records</span>
                <strong>{studentAttendance.length}</strong>
              </div>
              <div>
                <span>Present</span>
                <strong>{presentCount}</strong>
              </div>
              <div>
                <span>Absent</span>
                <strong>{absentCount}</strong>
              </div>
              <div>
                <span>Attendance Rate</span>
                <strong>
                  {attendancePercentage === null
                    ? "N/A"
                    : `${attendancePercentage.toFixed(2)}%`}
                </strong>
              </div>
            </div>
          </section>

          <section className="panel report-status">
            <div>
              <span className="eyebrow">OVERALL PERFORMANCE</span>
              <h2>{getPerformanceStatus(average)}</h2>
              <p>
                Status guide: 75% and above — Good; 50% to below 75% — Needs
                Improvement; below 50% — At Risk.
              </p>
            </div>

            <button className="primary-button" onClick={downloadPDF}>
              <Download size={18} />
              Download PDF Report
            </button>
          </section>
        </>
      )}
    </div>
  );
}

export default Reports;
