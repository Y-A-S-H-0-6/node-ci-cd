
import { useMemo, useState } from "react";
import "./App.css";
import ProjectsPage from "./pages/ProjectsPage";
import SettingsPage from "./pages/SettingsPage";

const initialTasks = [
  { id: 1, title: "Review project proposal", due: "2:00 PM", category: "Marketing", priority: "High", completed: false, dueToday: true },
  { id: 2, title: "Team meeting notes", due: "10:30 AM", category: "Management", priority: "Done", completed: true, dueToday: true },
  { id: 3, title: "Update documentation", due: "Tomorrow", category: "Development", priority: "Medium", completed: false, dueToday: false },
  { id: 4, title: "Prepare presentation slides", due: "Friday", category: "Sales", priority: "Low", completed: false, dueToday: false },
  { id: 5, title: "Code review for new feature", due: "5:00 PM", category: "Development", priority: "High", completed: false, dueToday: true },
  { id: 6, title: "Send weekly project report", due: "Today", category: "Marketing", priority: "Medium", completed: false, dueToday: true },
];

const initialProfile = {
  name: "John Doe",
  email: "john.doe@example.com",
  role: "Full-Stack Developer",
  defaultPriority: "Medium",
  emailNotifications: true,
  weeklySummary: true,
  dueReminders: true,
};

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "projects", label: "Projects" },
  { id: "settings", label: "Settings" },
  { id: "about", label: "About Us" },
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [profile, setProfile] = useState(initialProfile);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState(initialProfile.defaultPriority);
  const [newCategory, setNewCategory] = useState("Development");
  const [activePage, setActivePage] = useState("dashboard");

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

  const toggleTask = (id) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, priority: !task.completed ? "Done" : "Medium" }
          : task
      )
    );
  };

  const deleteTask = (id) => {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  };

  const addTask = (event) => {
    event.preventDefault();

    if (!newTask.trim()) return;

    setTasks((previous) => [
      {
        id: Date.now(),
        title: newTask.trim(),
        due: "Today",
        category: newCategory,
        priority: newPriority,
        completed: false,
        dueToday: true,
      },
      ...previous,
    ]);

    setNewTask("");
    setShowForm(false);
    setActiveFilter("all");
  };

  const greeting = new Date().getHours() < 12
    ? "Good morning"
    : new Date().getHours() < 17
    ? "Good afternoon"
    : "Good evening";

  const handleSaveProfile = (updatedProfile) => {
    setProfile(updatedProfile);
    setNewPriority(updatedProfile.defaultPriority);
  };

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
        <button className="notification-btn" aria-label="Notifications">
          ♟
          <span className="notification-dot"></span>
        </button>
        <button
          type="button"
          className="avatar avatar-btn"
          onClick={() => setActivePage("settings")}
          aria-label="Open settings"
          title={profile.name}
        >
          {getInitials(profile.name)}
        </button>
      </div>
    </nav>
  );

  // Projects page
  if (activePage === "projects") {
    return (
      <div className="app">
        {renderTopbar()}
        <ProjectsPage search={search} />
      </div>
    );
  }

  // Settings / Profile page
  if (activePage === "settings") {
    return (
      <div className="app">
        {renderTopbar()}
        <SettingsPage profile={profile} onSaveProfile={handleSaveProfile} />
      </div>
    );
  }

  // About Us page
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

      {/* Dashboard */}
      <main className="dashboard">
        <section className="welcome">
          <h1>{greeting}, there <span>👋</span></h1>
          <p>You have {pending} tasks to complete today</p>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon blue-icon">☷</div>
              <span className="stat-badge green-badge">+12%</span>
            </div>
            <p className="stat-label">Total Tasks</p>
            <h2>{total}</h2>
            <span className="stat-description">Your complete task list</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon green-icon">✓</div>
              <span className="stat-badge blue-badge">{progress}%</span>
            </div>
            <p className="stat-label">Completed</p>
            <h2>{completed}</h2>
            <span className="stat-description">Great progress this week!</span>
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

        {/* Tasks */}
        <section className="tasks-panel">
          <div className="tasks-heading">
            <div>
              <h2>Today's Tasks</h2>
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
                <h3>No tasks found</h3>
                <p>Try another filter or add a new task.</p>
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
                    onChange={() => toggleTask(task.id)}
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

        <div className="page-footer">
          Made for better productivity <span>♥</span>
        </div>
      </main>
    </div>
  );
}

export default App;
