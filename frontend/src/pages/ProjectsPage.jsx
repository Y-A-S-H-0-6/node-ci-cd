import { useMemo, useState } from "react";
import { apiRequest } from "../api";

function ProjectsPage({ search, projects, onProjectsChange, onActivityRefresh, userInitials }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Development");
  const [status, setStatus] = useState("Active");
  const [due, setDue] = useState("Jan 30, 2027");
  const [error, setError] = useState("");

  const counts = useMemo(
    () => ({
      all: projects.length,
      active: projects.filter((p) => p.status === "Active").length,
      completed: projects.filter((p) => p.status === "Completed").length,
      onHold: projects.filter((p) => p.status === "On Hold").length,
    }),
    [projects]
  );

  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesStatus = statusFilter === "All" || project.status === statusFilter;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [projects, statusFilter, search]);

  const handleAddProject = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");

    try {
      const data = await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || "New project workspace ready for planning.",
          category,
          status,
          progress: status === "Completed" ? 100 : 10,
          due: due.trim() || "TBD",
          members: [userInitials],
        }),
      });

      onProjectsChange((prev) => [data.project, ...prev]);
      onActivityRefresh();
      setName("");
      setDescription("");
      setCategory("Development");
      setStatus("Active");
      setDue("Jan 30, 2027");
      setShowForm(false);
      setStatusFilter("All");
    } catch (err) {
      setError(err.message || "Failed to create project");
    }
  };

  const bumpProgress = async (project) => {
    setError("");
    const nextProgress = Math.min(100, project.progress + 10);
    const nextStatus =
      nextProgress === 100
        ? "Completed"
        : project.status === "On Hold"
        ? "Active"
        : project.status;

    try {
      const data = await apiRequest(`/projects/${project.id}`, {
        method: "PATCH",
        body: JSON.stringify({ progress: nextProgress, status: nextStatus }),
      });
      onProjectsChange((prev) =>
        prev.map((item) => (item.id === project.id ? data.project : item))
      );
      onActivityRefresh();
    } catch (err) {
      setError(err.message || "Failed to update project");
    }
  };

  const deleteProject = async (id) => {
    setError("");
    try {
      await apiRequest(`/projects/${id}`, { method: "DELETE" });
      onProjectsChange((prev) => prev.filter((project) => project.id !== id));
      onActivityRefresh();
    } catch (err) {
      setError(err.message || "Failed to delete project");
    }
  };

  const statusClass = (value) => value.toLowerCase().replace(/\s+/g, "-");

  return (
    <main className="dashboard">
      <section className="welcome">
        <h1>Projects</h1>
        <p>Track milestones, team progress, and delivery status across your personal workspaces</p>
      </section>

      {error && <div className="auth-error">{error}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon blue-icon">◫</div>
            <span className="stat-badge blue-badge">Total</span>
          </div>
          <p className="stat-label">All Projects</p>
          <h2>{counts.all}</h2>
          <span className="stat-description">{counts.active} currently active</span>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon green-icon">✓</div>
            <span className="stat-badge green-badge">{counts.completed} Done</span>
          </div>
          <p className="stat-label">Average Progress</p>
          <h2>{avgProgress}%</h2>
          <span className="stat-description">Across all listed projects</span>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon orange-icon">⏸</div>
            <span className="stat-badge orange-badge">Review</span>
          </div>
          <p className="stat-label">On Hold</p>
          <h2>{counts.onHold}</h2>
          <span className="stat-description">Waiting for next update</span>
        </div>
      </section>

      <section className="tasks-panel projects-panel">
        <div className="tasks-heading">
          <div>
            <h2>Workspace Projects</h2>
            <p>{filteredProjects.length} projects shown</p>
          </div>
          <button className="add-task-btn" onClick={() => setShowForm(!showForm)}>
            <span>＋</span> New Project
          </button>
        </div>

        {showForm && (
          <form className="add-task-form project-form" onSubmit={handleAddProject}>
            <input
              autoFocus
              type="text"
              placeholder="Project name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Short description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>Development</option>
              <option>Design</option>
              <option>DevOps</option>
              <option>Marketing</option>
              <option>Operations</option>
            </select>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>Active</option>
              <option>On Hold</option>
              <option>Completed</option>
            </select>
            <input
              type="text"
              placeholder="Due date (e.g. Feb 20, 2027)"
              value={due}
              onChange={(event) => setDue(event.target.value)}
            />
            <button type="submit" className="save-btn">Create Project</button>
            <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </form>
        )}

        <div className="filter-tabs">
          {["All", "Active", "Completed", "On Hold"].map((tab) => {
            const count =
              tab === "All"
                ? counts.all
                : tab === "Active"
                ? counts.active
                : tab === "Completed"
                ? counts.completed
                : counts.onHold;

            return (
              <button
                key={tab}
                className={statusFilter === tab ? "filter active" : "filter"}
                onClick={() => setStatusFilter(tab)}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="empty-state">
            <div>◫</div>
            <h3>No projects yet</h3>
            <p>Click "New Project" to save your first project to the database.</p>
          </div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article className="project-card" key={project.id}>
                <div className="project-card-top">
                  <span className="project-category">{project.category}</span>
                  <span className={`project-status status-${statusClass(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <h3>{project.name}</h3>
                <p className="project-description">{project.description}</p>

                <div className="project-progress">
                  <div className="project-progress-label">
                    <span>Progress</span>
                    <strong>{project.progress}%</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill fill-${statusClass(project.status)}`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="project-card-footer">
                  <div className="member-stack">
                    {(project.members || []).map((initials, index) => (
                      <span className="member-dot" key={`${project.id}-${initials}-${index}`}>
                        {initials}
                      </span>
                    ))}
                  </div>
                  <span className="project-due">Due {project.due}</span>
                </div>

                <div className="project-actions">
                  <button
                    type="button"
                    className="project-action-btn"
                    onClick={() => bumpProgress(project)}
                    disabled={project.progress >= 100}
                  >
                    {project.progress >= 100 ? "Completed" : "+10% Progress"}
                  </button>
                  <button
                    type="button"
                    className="project-delete-btn"
                    onClick={() => deleteProject(project.id)}
                    aria-label={`Delete ${project.name}`}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="tasks-footer">
          <span>Showing {filteredProjects.length} of {projects.length} projects</span>
          <button onClick={() => setStatusFilter("All")}>
            View all projects <span>→</span>
          </button>
        </footer>
      </section>

      <div className="page-footer">
        Made for better productivity <span>♥</span>
      </div>
    </main>
  );
}

export default ProjectsPage;
