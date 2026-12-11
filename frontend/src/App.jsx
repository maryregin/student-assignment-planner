import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/api/assignments";

const emptyForm = {
  student_name: "",
  title: "",
  subject: "",
  due_date: "",
};

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(dateValue));
}

function App() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  async function loadAssignments() {
    try {
      setError("");
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load assignments");
      }

      const data = await response.json();
      setAssignments(data);
      return true;
    } catch (loadError) {
      setError(loadError.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
    setSubmitMessage("");
  }

  function handleEdit(assignment) {
    setEditingId(assignment.id);
    setFormData({
      student_name: assignment.student_name,
      title: assignment.title,
      subject: assignment.subject,
      due_date: assignment.due_date.slice(0, 10),
    });
    setSubmitMessage("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormData(emptyForm);
    setSubmitMessage("");
  }
  // confirm deletion
  async function handleDelete(assignment) {
    const shouldDelete = window.confirm(
      `Delete “${assignment.title}”? This cannot be undone.`
    );

    if (!shouldDelete) {
      return;
    }

    setSubmitMessage("Deleting assignment...");

    try {
      const response = await fetch(`${API_URL}/${assignment.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete assignment");
      }

      if (editingId === assignment.id) {
        setEditingId(null);
        setFormData(emptyForm);
      }

      await loadAssignments();
      setSubmitMessage("Assignment deleted successfully!");
    } catch (deleteError) {
      setSubmitMessage(deleteError.message);
    }
  }

  async function handleSave(assignment) {
    setSubmitMessage("Saving assignment as completed...");

    try {
      const response = await fetch(`${API_URL}/${assignment.id}/status`, {
        method: "PATCH",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save assignment");
      }

      await loadAssignments();
      setSubmitMessage("Assignment saved as completed!");
    } catch (saveError) {
      setSubmitMessage(saveError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.student_name.trim() ||
      !formData.title.trim() ||
      !formData.subject.trim() ||
      !formData.due_date
    ) {
      setSubmitMessage("Please fill in all fields correctly.");
      return;
    }

    const wasEditing = editingId !== null;
    const url = wasEditing ? `${API_URL}/${editingId}` : API_URL;
    setSubmitMessage(wasEditing ? "Updating assignment..." : "Saving assignment...");

    try {
      const response = await fetch(url, {
        method: wasEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (wasEditing
              ? "Could not update assignment"
              : "Could not create assignment")
        );
      }

      setEditingId(null);
      setFormData(emptyForm);
      await loadAssignments();
      setSubmitMessage(
        wasEditing
          ? "Assignment updated successfully!"
          : "Assignment added successfully!"
      );
    } catch (submitError) {
      setSubmitMessage(submitError.message);
    }
  }

  if (loading) {
    return (
      <main className="state-screen">
        <div className="loader" aria-hidden="true" />
        <h1>Loading your workspace</h1>
        <p>Getting the latest assignments from the database.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="state-screen state-screen-error">
        <div className="state-icon" aria-hidden="true">!</div>
        <h1>Could not load assignments</h1>
        <p>{error}. Check that the backend is running on port 3000.</p>
        <button className="button button-primary" onClick={loadAssignments}>
          Try again
        </button>
      </main>
    );
  }

  const pendingCount = assignments.filter(
    (assignment) => assignment.status === "pending"
  ).length;
  const completedCount = assignments.filter(
    (assignment) => assignment.status === "completed"
  ).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">SA</span>
          <div>
            <strong>StudyFlow</strong>
            <span>Assignment planner</span>
          </div>
        </div>

        <div className="system-status">
          <span aria-hidden="true" />
          Database connected
        </div>
      </header>

      <main className="dashboard">
        <section className="hero-panel">
          <div className="hero-copy">
            <p className="eyebrow">Student workspace</p>
            <h1>Plan every assignment with confidence.</h1>
            <p className="hero-description">
              Create, update, and track coursework in one clear dashboard.
            </p>
          </div>

          <div className="stats-grid" aria-label="Assignment summary">
            <article className="stat-card">
              <span>Total</span>
              <strong>{assignments.length}</strong>
            </article>
            <article className="stat-card">
              <span>Pending</span>
              <strong>{pendingCount}</strong>
            </article>
            <article className="stat-card">
              <span>Completed</span>
              <strong>{completedCount}</strong>
            </article>
          </div>
        </section>

        <div className="workspace-grid">
          <aside className="panel form-panel" id="assignment-form">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Assignment details</p>
                <h2>{editingId ? "Edit assignment" : "Add assignment"}</h2>
              </div>
              {editingId && <span className="edit-badge">Editing</span>}
            </div>

            <form className="assignment-form" onSubmit={handleSubmit}>
              <label>
                <span>Student name</span>
                <input
                  name="student_name"
                  placeholder="e.g. Arun Kumar"
                  value={formData.student_name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                <span>Assignment title</span>
                <input
                  name="title"
                  placeholder="e.g. Algebra worksheet"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                <span>Subject</span>
                <input
                  name="subject"
                  placeholder="e.g. Mathematics"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                <span>Due date</span>
                <input
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="form-actions">
                <button className="button button-primary" type="submit">
                  {editingId ? "Save assignment" : "Add assignment"}
                </button>

                {editingId && (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={handleCancelEdit}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            {submitMessage && (
              <p className="form-message" role="status">
                {submitMessage}
              </p>
            )}
          </aside>

          <section className="panel assignments-panel">
            <div className="panel-heading list-heading">
              <div>
                <p className="eyebrow">Coursework overview</p>
                <h2>All assignments</h2>
              </div>
              <span className="count-badge">
                {assignments.length} {assignments.length === 1 ? "item" : "items"}
              </span>
            </div>

            {assignments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true">+</div>
                <h3>No assignments yet</h3>
                <p>Add the first assignment using the form.</p>
              </div>
            ) : (
              <div className="assignment-grid">
                {assignments.map((assignment) => (
                  <article className="assignment-card" key={assignment.id}>
                    <div className="card-topline">
                      <span className="subject-badge">{assignment.subject}</span>
                      <span className={`status-badge status-${assignment.status}`}>
                        {assignment.status}
                      </span>
                    </div>

                    <h3>{assignment.title}</h3>

                    <dl className="assignment-meta">
                      <div>
                        <dt>Student</dt>
                        <dd>{assignment.student_name}</dd>
                      </div>
                      <div>
                        <dt>Due date</dt>
                        <dd>{formatDate(assignment.due_date)}</dd>
                      </div>
                    </dl>

                    <div className="card-actions">
                      <button
                        className="button button-edit"
                        type="button"
                        onClick={() => handleEdit(assignment)}
                      >
                        Edit
                      </button>
                      {assignment.status === "pending" && (
                        <button
                          className="button button-save"
                          type="button"
                          onClick={() => handleSave(assignment)}
                          aria-label={`Save ${assignment.title} as completed`}
                        >
                          Save
                        </button>
                      )}
                      <button
                        className="button button-danger"
                        type="button"
                        onClick={() => handleDelete(assignment)}
                        aria-label={`Delete ${assignment.title}`}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
