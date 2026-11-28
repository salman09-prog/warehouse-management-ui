import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  LockKeyhole,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import type { ManagedRole, ManagedUser } from "../types";

const emptyCreateForm = {
  username: "",
  email: "",
  role: "TECHNICIAN" as ManagedRole,
  password: "",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [createForm, setCreateForm] = useState(emptyCreateForm);

  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<ManagedRole>("TECHNICIAN");

  const [resetUser, setResetUser] = useState<ManagedUser | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get<ManagedUser[]>("/admin/users/");
      setUsers(response.data);
      setError("");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load users."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await api.post<{ message: string; user: ManagedUser }>(
        "/admin/users/",
        createForm,
      );

      setNotice(response.data.message);
      setCreateForm(emptyCreateForm);
      await fetchUsers();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create user."));
    } finally {
      setSubmitting(false);
    }
  }

  function openEdit(user: ManagedUser) {
    setEditingUser(user);
    setEditEmail(user.email);
    setEditRole(
      user.role === "AUDITOR" ? "AUDITOR" : "TECHNICIAN",
    );
    setResetUser(null);
    setError("");
    setNotice("");
  }

  async function handleUpdateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingUser) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    const payload: { email: string; role?: ManagedRole } = {
      email: editEmail,
    };

    if (editingUser.role !== "ADMIN") {
      payload.role = editRole;
    }

    try {
      const response = await api.patch<{ message: string; user: ManagedUser }>(
        `/admin/users/${editingUser.id}/`,
        payload,
      );

      setNotice(response.data.message);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update user."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!resetUser) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await api.post<{ message: string }>(
        `/admin/users/${resetUser.id}/password/`,
        { password: newPassword },
      );

      setNotice(response.data.message);
      setResetUser(null);
      setNewPassword("");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeactivate(user: ManagedUser) {
    const confirmed = window.confirm(
      `Deactivate the account "${user.username}"?`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await api.delete(`/admin/users/${user.id}/`);
      setNotice(`${user.username} has been deactivated.`);
      await fetchUsers();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to deactivate user."));
    }
  }

  const activeCount = users.filter((user) => user.is_active).length;
  const inactiveCount = users.length - activeCount;

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">ADMINISTRATION / USER MANAGEMENT</div>
          <h1>User management</h1>
          <p>Create and manage technician and auditor accounts.</p>
        </div>

        <button
          className="button button-secondary"
          onClick={() => void fetchUsers()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="stat-grid admin-stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-dark"><Users size={19} /></div>
          <span className="stat-label">Total accounts</span>
          <strong className="stat-value">{users.length}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-green"><ShieldCheck size={19} /></div>
          <span className="stat-label">Active accounts</span>
          <strong className="stat-value">{activeCount}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-orange"><UserMinus size={19} /></div>
          <span className="stat-label">Inactive accounts</span>
          <strong className="stat-value">{inactiveCount}</strong>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <section className="panel admin-form-panel">
        <div className="panel-heading">
          <div>
            <h2>Create user</h2>
            <p>New accounts can be assigned technician or auditor roles.</p>
          </div>
          <Plus size={19} />
        </div>

        <form className="admin-create-form" onSubmit={handleCreateUser}>
          <label className="field">
            <span>Username</span>
            <input
              value={createForm.username}
              onChange={(event) =>
                setCreateForm({ ...createForm, username: event.target.value })
              }
              placeholder="Enter username"
              maxLength={150}
              required
            />
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={createForm.email}
              onChange={(event) =>
                setCreateForm({ ...createForm, email: event.target.value })
              }
              placeholder="name@example.com"
            />
          </label>

          <label className="field">
            <span>Role</span>
            <select
              value={createForm.role}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  role: event.target.value as ManagedRole,
                })
              }
            >
              <option value="TECHNICIAN">Technician</option>
              <option value="AUDITOR">Auditor</option>
            </select>
          </label>

          <label className="field">
            <span>Temporary password</span>
            <input
              type="password"
              value={createForm.password}
              onChange={(event) =>
                setCreateForm({ ...createForm, password: event.target.value })
              }
              placeholder="Minimum 8 characters"
              minLength={8}
              maxLength={128}
              required
            />
          </label>

          <button className="button button-primary admin-create-button" disabled={submitting}>
            <Plus size={16} />
            {submitting ? "Creating..." : "Create account"}
          </button>
        </form>
      </section>

      {editingUser && (
        <section className="panel admin-action-panel">
          <div className="panel-heading">
            <div>
              <h2>Edit {editingUser.username}</h2>
              <p>Update account email and application role.</p>
            </div>
            <button
              className="icon-button admin-close"
              onClick={() => setEditingUser(null)}
              aria-label="Close edit form"
            >
              <X size={18} />
            </button>
          </div>

          <form className="admin-action-form" onSubmit={handleUpdateUser}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={editEmail}
                onChange={(event) => setEditEmail(event.target.value)}
              />
            </label>

            {editingUser.role !== "ADMIN" && (
              <label className="field">
                <span>Role</span>
                <select
                  value={editRole}
                  onChange={(event) =>
                    setEditRole(event.target.value as ManagedRole)
                  }
                >
                  <option value="TECHNICIAN">Technician</option>
                  <option value="AUDITOR">Auditor</option>
                </select>
              </label>
            )}

            <button className="button button-primary" disabled={submitting}>
              Save changes
            </button>
          </form>
        </section>
      )}

      {resetUser && (
        <section className="panel admin-action-panel">
          <div className="panel-heading">
            <div>
              <h2>Reset password</h2>
              <p>Set a new password for {resetUser.username}.</p>
            </div>
            <button
              className="icon-button admin-close"
              onClick={() => {
                setResetUser(null);
                setNewPassword("");
              }}
              aria-label="Close password form"
            >
              <X size={18} />
            </button>
          </div>

          <form className="admin-action-form" onSubmit={handleResetPassword}>
            <label className="field">
              <span>New password</span>
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={8}
                maxLength={128}
                required
              />
            </label>

            <button className="button button-primary" disabled={submitting}>
              <LockKeyhole size={16} />
              Reset password
            </button>
          </form>
        </section>
      )}

      <section className="panel admin-users-panel">
        <div className="panel-heading">
          <div>
            <h2>All accounts</h2>
            <p>{users.length} registered users</p>
          </div>
          <Users size={19} />
        </div>

        {loading ? (
          <div className="page-state">Loading user accounts...</div>
        ) : users.length === 0 ? (
          <div className="empty-state"><p>No user accounts found.</p></div>
        ) : (
          <div className="admin-users-list">
            <div className="admin-users-header">
              <span>USER</span>
              <span>ROLE</span>
              <span>STATUS</span>
              <span>JOINED</span>
              <span>ACTIONS</span>
            </div>

            {users?.map((user) => (
              <div className="admin-user-row" key={user.id}>
                <div className="admin-user-info">
                  <div className="admin-user-avatar">
                    {user.username?.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <strong>{user.username}</strong>
                    <small>{user.email || "No email set"}</small>
                  </div>
                </div>

                <span className="admin-role">{user.role}</span>

                <span className={`status-badge ${user.is_active ? "status-success" : "status-neutral"}`}>
                  <span />
                  {user.is_active ? "Active" : "Inactive"}
                </span>

                <span className="admin-date">
                  {new Date(user.date_joined).toLocaleDateString("en-IN")}
                </span>

                <div className="admin-user-actions">
                  <button
                    className="icon-button admin-action-icon"
                    onClick={() => openEdit(user)}
                    title="Edit user"
                    aria-label={`Edit ${user.username}`}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="icon-button admin-action-icon"
                    onClick={() => {
                      setResetUser(user);
                      setEditingUser(null);
                      setNewPassword("");
                    }}
                    title="Reset password"
                    aria-label={`Reset password for ${user.username}`}
                  >
                    <LockKeyhole size={16} />
                  </button>

                  {user.is_active && (
                    <button
                      className="icon-button admin-action-icon danger"
                      onClick={() => void handleDeactivate(user)}
                      title="Deactivate user"
                      aria-label={`Deactivate ${user.username}`}
                    >
                      <UserMinus size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="admin-note">
        <ShieldCheck size={17} />
        Administrator accounts cannot change their own role or deactivate themselves.
        The backend also prevents deactivation or demotion of the last active administrator.
      </div>
    </div>
  );
}