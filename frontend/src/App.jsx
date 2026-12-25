import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import { apiRequest, getToken, setToken } from "./api";
import AuthPage from "./pages/AuthPage";
import ProjectsPage from "./pages/ProjectsPage";
import SettingsPage from "./pages/SettingsPage";

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "projects", label: "Projects" },
  { id: "settings", label: "Settings" },
  { id: "about", label: "About Us" },
];

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ME";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newCategory, setNewCategory] = useState("Development");
  const [activePage, setActivePage] = useState("dashboard");
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    try {
      const data = await apiRequest("/activities");
      setActivities(data.activities || []);
    } catch {
      // Keep UI usable even if activity refresh fails transiently
    }
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    const [tasksData, projectsData, activitiesData] = await Promise.all([
      apiRequest("/tasks"),
      apiRequest("/projects"),
      apiRequest("/activities"),
    ]);
    setTasks(tasksData.tasks || []);
    setProjects(projectsData.projects || []);
    setActivities(activitiesData.activities || []);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      if (!getToken()) {
        setAuthChecking(false);
        return;
      }

      try {
        const meData = await apiRequest("/auth/me");
        setUser(meData.user);
        setNewPriority(meData.user.defaultPriority || "Medium");
        await loadWorkspaceData();
      } catch {
        setToken(null);
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    bootstrap();
  }, [loadWorkspaceData]);

  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);
    setNewPriority(authenticatedUser.defaultPriority || "Medium");
    setActivePage("dashboard");
    setError("");
    await loadWorkspaceData();
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setTasks([]);
    setProjects([]);
    setActivities([]);
    setSearch("");
    setActivePage("dashboard");
  };

  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "high" && task.priority === "High" && !task.completed) ||
        (activeFilter === "today" && task.dueToday && !task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, activeFilter, search]);

  const toggleTask = async (task) => {
    setError("");
    try {
      const data = await apiRequest(`/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          completed: !task.completed,
          priority: !task.completed ? "Done" : user?.defaultPriority || "Medium",
        }),
      });
      setTasks((previous) =>
        previous.map((item) => (item.id === task.id ? data.task : item))
      );
      loadActivities();
    } catch (err) {
      setError(err.message || "Failed to update task");
    }
  };

  const deleteTask = async (id) => {
    setError("");
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      setTasks((previous) => previous.filter((task) => task.id !== id));
      loadActivities();
    } catch (err) {
      setError(err.message || "Failed to delete task");
    }
  };

  const addTask = async (event) => {
    event.preventDefault();
    if (!newTask.trim()) return;
    setError("");

    try {
      const data = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: newTask.trim(),
          due: "Today",
          category: newCategory,
          priority: newPriority,
          dueToday: true,
        }),
      });
      setTasks((previous) => [data.task, ...previous]);
      loadActivities();
      setNewTask("");
      setShowForm(false);
      setActiveFilter("all");
    } catch (err) {
      setError(err.message || "Failed to create task");
    }
  };

  const handleSaveProfile = async (updatedProfile) => {
    const data = await apiRequest("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(updatedProfile),
    });
    setUser(data.user);
    setNewPriority(data.user.defaultPriority || "Medium");
    loadActivities();
  };

  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  if (authChecking) {
    return (
      <div className="auth-shell">
        <div className="auth-loading">Loading your workspace...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const userInitials = getInitials(user.name);

  const renderTopbar = () => (
    <nav className="topbar">
      <button
        type="button"
        className="brand brand-btn"
        onClick={() => setActivePage("dashboard")}
      >
        <div className="brand-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M5 18V6M5 18H19M8 14L11 11L14 13L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span>Dashboard</span>
      </button>

      <div className="nav-links">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activePage === item.id ? "nav-link-btn active" : "nav-link-btn"}
            onClick={() => setActivePage(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="nav-right">
        {(activePage === "dashboard" || activePage === "projects") && (
          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder={
                activePage === "projects"
                  ? "Search projects..."
                  : "Search tasks, projects..."
              }
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        )}
        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
        <button
          type="button"
          className="avatar avatar-btn"
          onClick={() => setActivePage("settings")}
          aria-label="Open settings"
          title={user.name}
        >
          {userInitials}
        </button>
      </div>
    </nav>
  );

  if (activePage === "projects") {
    return (
      <div className="app">
        {renderTopbar()}
        <ProjectsPage
          search={search}
          projects={projects}
          onProjectsChange={setProjects}
          onActivityRefresh={loadActivities}
          userInitials={userInitials}
        />
      </div>
    );
  }

  if (activePage === "settings") {
    return (
      <div className="app">
        {renderTopbar()}
        <SettingsPage profile={user} onSaveProfile={handleSaveProfile} />
      </div>
    );
  }

  if (activePage === "about") {
    return (
      <div className="app">
        {renderTopbar()}

        <main className="about-page">
          <section className="about-hero">
            <span className="about-tag">GET TO KNOW US</span>
            <h1>About Us</h1>
            <p>
              We believe in making everyday work simpler,
              more organized, and more productive.
            </p>
          </section>

          <section className="about-content">
            <h2>Who We Are</h2>
            <p>
              We provide a simple and organized platform
              to help you manage your daily tasks and improve
              your productivity.
            </p>
          </section>

          <section className="contact-section">
            <span className="about-tag">GET IN TOUCH</span>
            <h2>Contact Us</h2>
            <p>Have a question? Feel free to reach us.</p>

            <div className="contact-grid">
              <div className="contact-card">
                <span>☎</span>
                <h3>Phone</h3>
                <p></p>
              </div>

              <div className="contact-card">
                <span>✉</span>
                <h3>Email</h3>
                <p></p>
              </div>

              <div className="contact-card">
                <span>⌖</span>
                <h3>Address</h3>
                <p></p>
              </div>
            </div>
          </section>

          <div className="page-footer">
            Made for better productivity <span>♥</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      {renderTopbar()}

      <main className="dashboard">
        <section className="welcome">
          <h1>{greeting}, {user.name} <span>👋</span></h1>
          <p>You have {pending} tasks to complete today</p>
        </section>

        {error && <div className="auth-error">{error}</div>}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon blue-icon">☷</div>
              <span className="stat-badge blue-badge">Saved</span>
            </div>
            <p className="stat-label">Total Tasks</p>
            <h2>{total}</h2>
            <span className="stat-description">Synced with PostgreSQL</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon green-icon">✓</div>
              <span className="stat-badge green-badge">{progress}%</span>
            </div>
            <p className="stat-label">Completed</p>
            <h2>{completed}</h2>
            <span className="stat-description">Your personal progress</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon orange-icon">◷</div>
              <span className="stat-badge orange-badge">Pending</span>
            </div>
            <p className="stat-label">Pending</p>
            <h2>{pending}</h2>
            <span className="stat-description">
              {tasks.filter((t) => t.dueToday && !t.completed).length} due today
            </span>
          </div>
        </section>

        <section className="tasks-panel">
          <div className="tasks-heading">
            <div>
              <h2>Your Tasks</h2>
              <p>{pending} tasks remaining</p>
            </div>
            <button
              className="add-task-btn"
              onClick={() => setShowForm(!showForm)}
            >
              <span>＋</span> Add New Task
            </button>
          </div>

          {showForm && (
            <form className="add-task-form" onSubmit={addTask}>
              <input
                autoFocus
                type="text"
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(event) => setNewTask(event.target.value)}
                required
              />

              <select
                value={newPriority}
                onChange={(event) => setNewPriority(event.target.value)}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>

              <select
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
              >
                <option>Development</option>
                <option>Marketing</option>
                <option>Sales</option>
                <option>Management</option>
              </select>

              <button type="submit" className="save-btn">Save Task</button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </form>
          )}

          <div className="filter-tabs">
            <button
              className={activeFilter === "all" ? "filter active" : "filter"}
              onClick={() => setActiveFilter("all")}
            >
              All Tasks ({tasks.length})
            </button>
            <button
              className={activeFilter === "high" ? "filter active" : "filter"}
              onClick={() => setActiveFilter("high")}
            >
              High Priority ({tasks.filter((t) => t.priority === "High" && !t.completed).length})
            </button>
            <button
              className={activeFilter === "today" ? "filter active" : "filter"}
              onClick={() => setActiveFilter("today")}
            >
              Due Today ({tasks.filter((t) => t.dueToday && !t.completed).length})
            </button>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div>✓</div>
                <h3>No tasks yet</h3>
                <p>Add your first task to store it under your account.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <article
                  className={`task-row ${task.completed ? "task-done" : ""}`}
                  key={task.id}
                >
                  <input
                    className="task-checkbox"
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                    aria-label={`Complete ${task.title}`}
                  />

                  <div className="task-content">
                    <h3 className={task.completed ? "task-title completed-title" : "task-title"}>
                      {task.title}
                    </h3>
                    <div className="task-meta">
                      <span>◷ {task.completed ? "Completed" : `Due: ${task.due}`}</span>
                      <span className="meta-separator">·</span>
                      <span>▱ {task.category}</span>
                    </div>
                  </div>

                  <div className={`priority-badge ${task.completed ? "priority-done" : `priority-${task.priority.toLowerCase()}`}`}>
                    {task.completed ? "Done" : task.priority}
                  </div>

                  <button
                    className="task-delete"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                  >
                    ×
                  </button>
                </article>
              ))
            )}
          </div>

          <footer className="tasks-footer">
            <span>Showing {filteredTasks.length} of {tasks.length} tasks</span>
            <button onClick={() => setActiveFilter("all")}>
              View all tasks <span>→</span>
            </button>
          </footer>
        </section>

        <section className="activity-panel">
          <div className="tasks-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest actions recorded for {user.name}</p>
            </div>
          </div>
          {activities.length === 0 ? (
            <p className="activity-empty">No recent activity yet.</p>
          ) : (
            <ul className="activity-list">
              {activities.map((item) => (
                <li className="activity-item" key={item.id}>
                  <div>
                    <strong>{item.action}</strong>
                    {item.details ? <span> — {item.details}</span> : null}
                  </div>
                  <time>{formatTime(item.createdAt)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="page-footer">
          Made for better productivity <span>♥</span>
        </div>
      </main>
    </div>
  );
}

export default App;
