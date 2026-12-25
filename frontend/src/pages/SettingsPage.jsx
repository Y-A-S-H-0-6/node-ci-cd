import { useEffect, useState } from "react";

function getInitials(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ME";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function SettingsPage({ profile, onSaveProfile }) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await onSaveProfile(form);
      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="dashboard">
      <section className="welcome">
        <h1>Settings & Profile</h1>
        <p>Manage your account details, default task behavior, and notifications</p>
      </section>

      {error && <div className="auth-error">{error}</div>}

      <form className="settings-layout" onSubmit={handleSubmit}>
        <section className="settings-card">
          <div className="settings-card-header">
            <div className="profile-avatar-lg">{getInitials(form.name)}</div>
            <div>
              <h2>{form.name || "Your Name"}</h2>
              <p>{form.role || "Team Member"} · {form.email}</p>
            </div>
          </div>

          <div className="settings-divider" />

          <h3 className="settings-section-title">Profile Details</h3>
          <div className="settings-grid">
            <label className="settings-field">
              <span>Full Name</span>
              <input
                type="text"
                value={form.name || ""}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="John Doe"
                required
              />
            </label>

            <label className="settings-field">
              <span>Email Address</span>
              <input
                type="email"
                value={form.email || ""}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="john@example.com"
                required
              />
            </label>

            <label className="settings-field">
              <span>Role</span>
              <input
                type="text"
                value={form.role || ""}
                onChange={(event) => updateField("role", event.target.value)}
                placeholder="Product Engineer"
              />
            </label>

            <label className="settings-field">
              <span>Default Task Priority</span>
              <select
                value={form.defaultPriority || "Medium"}
                onChange={(event) => updateField("defaultPriority", event.target.value)}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>
          </div>
        </section>

        <section className="settings-card">
          <h3 className="settings-section-title">Preferences</h3>

          <div className="toggle-list">
            <label className="toggle-row">
              <div>
                <strong>Email Notifications</strong>
                <p>Receive updates when tasks are assigned or completed.</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(form.emailNotifications)}
                onChange={(event) => updateField("emailNotifications", event.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <div>
                <strong>Weekly Summary Digest</strong>
                <p>Get a Monday overview of project progress and pending items.</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(form.weeklySummary)}
                onChange={(event) => updateField("weeklySummary", event.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <div>
                <strong>Due Date Reminders</strong>
                <p>Highlight tasks that are due today inside your dashboard.</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(form.dueReminders)}
                onChange={(event) => updateField("dueReminders", event.target.checked)}
              />
            </label>
          </div>

          <div className="settings-actions">
            {saved && (
              <span className="saved-banner">✓ Changes saved to database</span>
            )}
            <button type="submit" className="add-task-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </section>
      </form>

      <div className="page-footer">
        Made for better productivity <span>♥</span>
      </div>
    </main>
  );
}

export default SettingsPage;
