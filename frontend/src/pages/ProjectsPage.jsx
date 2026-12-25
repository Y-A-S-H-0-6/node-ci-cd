import { useMemo, useState } from "react";

const initialProjects = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Refresh landing page visuals, navigation flow, and mobile responsiveness.",
    category: "Design",
    status: "Active",
    progress: 72,
    due: "Jan 10, 2027",
    members: ["JD", "AL", "MK"],
  },
  {
    id: 2,
    name: "CI/CD Pipeline Upgrade",
    description: "Streamline GitHub Actions build artifacts and zero-downtime EC2 reloads.",
    category: "DevOps",
    status: "Completed",
    progress: 100,
    due: "Dec 20, 2026",
    members: ["JD", "RP"],
  },
  {
    id: 3,
    name: "Q1 Marketing Campaign",
    description: "Coordinate email sequences, social banners, and launch analytics.",
    category: "Marketing",
    status: "Active",
    progress: 45,
    due: "Jan 28, 2027",
    members: ["SM", "KT", "JD"],
  },
  {
    id: 4,
    name: "API Documentation Portal",
    description: "Centralize endpoint references, request examples, and changelog notes.",
    category: "Development",
    status: "On Hold",
    progress: 30,
    due: "Feb 15, 2027",
    members: ["AL", "JD"],
  },
];

function ProjectsPage({ search }) {
  const [projects, setProjects] = useState(initialProjects);
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Development");
  const [status, setStatus] = useState("Active");
  const [due, setDue] = useState("Jan 30, 2027");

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

  const handleAddProject = (event) => {
    event.preventDefault();
    if (!name.trim()) return;

    const newProject = {
      id: Date.now(),
      name: name.trim(),
      description: description.trim() || "New project workspace ready for planning.",
      category,
      status,
      progress: status === "Completed" ? 100 : 10,
      due: due.trim() || "TBD",
      members: ["JD"],
    };

    setProjects((prev) => [newProject, ...prev]);
    setName("");
    setDescription("");
    setCategory("Development");
    setStatus("Active");
    setDue("Jan 30, 2027");
    setShowForm(false);
    setStatusFilter("All");
  };

  const bumpProgress = (id) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== id) return project;
        const nextProgress = Math.min(100, project.progress + 10);
        return {
          ...project,
          progress: nextProgress,
          status: nextProgress === 100 ? "Completed" : project.status === "On Hold" ? "Active" : project.status,
        };
      })
    );
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((project) => project.id !== id));
  };

  const statusClass = (value) => value.toLowerCase().replace(/\s+/g, "-");

  return (
    <main className="dashboard">
      <section className="welcome">
        <h1>Projects</h1>
        <p>Track milestones, team progress, and delivery status across all workspaces</p>
      </section>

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
            <h3>No matching projects</h3>
            <p>Try another filter or create a new project.</p>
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
                    {project.members.map((initials, index) => (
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
                    onClick={() => bumpProgress(project.id)}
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

