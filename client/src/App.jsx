import { useEffect, useMemo, useState } from 'react';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed.');
  }
  return payload;
}

function formatDate(value) {
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function StatusBadge({ status }) {
  const className = status.toLowerCase().replaceAll(' ', '-');
  return <span className={'status-badge ' + className}>{status}</span>;
}

function ComplaintCard({ complaint, children }) {
  return (
    <article className="complaint-card">
      <div className="complaint-card-header">
        <div>
          <p className="complaint-room">{complaint.roomNumber}</p>
          <h3>{complaint.title}</h3>
        </div>
        <StatusBadge status={complaint.status} />
      </div>
      <p className="complaint-description">{complaint.description}</p>
      <div className="complaint-meta">
        <span>Reported by {complaint.createdByName}</span>
        <span>{formatDate(complaint.createdAt)}</span>
      </div>
      {children}
    </article>
  );
}

function ResidentView({ currentUser, complaints, onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submitComplaint(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      await apiRequest('/api/complaints', {
        method: 'POST',
        headers: { 'x-demo-user-id': currentUser.id },
        body: JSON.stringify({ title, description })
      });
      setTitle('');
      setDescription('');
      setMessage('Complaint submitted. The caretaker can now see it.');
      await onCreated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="content-grid">
      <section className="panel form-panel">
        <div className="section-heading">
          <div>
          <p className="eyebrow">SmartSociety · Resident flow</p>
            <h2>Report a problem</h2>
          </div>
          <span className="room-pill">{currentUser.roomNumber}</span>
        </div>
        <p className="muted">
          Submit a complaint once instead of calling the caretaker and repeating the follow-up.
        </p>
        <form onSubmit={submitComplaint}>
          <label>
            Short title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Bathroom pipe leakage"
              maxLength="120"
              required
            />
          </label>
          <label>
            What is the problem?
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add enough detail for the caretaker to decide the next action."
              maxLength="2000"
              rows="5"
              required
            />
          </label>
          {message && <p className="success-message">{message}</p>}
          {error && <p className="error-message">{error}</p>}
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Submitting…' : 'Submit complaint'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SmartSociety · Resident view</p>
            <h2>My complaints</h2>
          </div>
          <span className="count-pill">{complaints.length}</span>
        </div>
        <div className="complaint-list">
          {complaints.length === 0 && (
            <div className="empty-state">No complaints yet. Your submitted complaints will appear here.</div>
          )}
          {complaints.map((complaint) => (
            <ComplaintCard key={complaint._id} complaint={complaint} />
          ))}
        </div>
      </section>
    </div>
  );
}

function CaretakerView({ complaints, onStatusUpdated }) {
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const counts = useMemo(
    () =>
      STATUS_OPTIONS.reduce(
        (result, status) => ({
          ...result,
          [status]: complaints.filter((item) => item.status === status).length
        }),
        {}
      ),
    [complaints]
  );

  async function updateStatus(complaintId, status) {
    setSavingId(complaintId);
    setError('');
    try {
      await apiRequest('/api/complaints/' + complaintId + '/status', {
        method: 'PATCH',
        headers: { 'x-demo-user-id': 'caretaker-1' },
        body: JSON.stringify({ status })
      });
      await onStatusUpdated();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingId('');
    }
  }

  return (
    <section className="panel caretaker-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SmartSociety · Caretaker flow</p>
          <h2>Complaint dashboard</h2>
        </div>
        <button className="secondary-button" type="button" onClick={onStatusUpdated}>
          Refresh
        </button>
      </div>
      <div className="metric-grid">
        {STATUS_OPTIONS.map((status) => (
          <div className="metric-card" key={status}>
            <span>{status}</span>
            <strong>{counts[status]}</strong>
          </div>
        ))}
      </div>
      {error && <p className="error-message">{error}</p>}
      <div className="complaint-list">
        {complaints.length === 0 && <div className="empty-state">No complaints in this society.</div>}
        {complaints.map((complaint) => (
          <ComplaintCard key={complaint._id} complaint={complaint}>
            <div className="status-editor">
              <label>
                Update status
                <select
                  value={complaint.status}
                  onChange={(event) => updateStatus(complaint._id, event.target.value)}
                  disabled={savingId === complaint._id}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              {savingId === complaint._id && <span className="saving-text">Saving…</span>}
            </div>
          </ComplaintCard>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('resident');
  const [currentUserId, setCurrentUserId] = useState('resident-101');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const availableUsers = users.filter((user) => user.role === role);
  const currentUser = users.find((user) => user.id === currentUserId) || availableUsers[0];

  useEffect(() => {
    apiRequest('/api/demo/users')
      .then((payload) => setUsers(payload.users))
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    if (availableUsers.length > 0 && !availableUsers.some((user) => user.id === currentUserId)) {
      setCurrentUserId(availableUsers[0].id);
    }
  }, [role, users, currentUserId, availableUsers]);

  async function loadComplaints() {
    if (!currentUser) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = await apiRequest('/api/complaints', {
        headers: { 'x-demo-user-id': currentUser.id }
      });
      setComplaints(payload.complaints);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, [currentUserId, users.length]);

  function switchRole(nextRole) {
    setRole(nextRole);
    const nextUser = users.find((user) => user.role === nextRole);
    if (nextUser) {
      setCurrentUserId(nextUser.id);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">SS</div>
          <div>
            <p className="eyebrow">SmartSociety · IIST Day 1 · Module 01 · Task 2</p>
            <h1>SmartSociety</h1>
            <p className="topbar-subtitle">AI-powered Society Management System</p>
          </div>
        </div>
        <span className="scope-chip">Complaint Management · Demo</span>
      </header>

      <main>
        <section className="intro-card">
          <div>
            <p className="eyebrow">SmartSociety · First working flow</p>
            <h2>One complaint record, visible to the right people.</h2>
            <p className="intro-copy">
              Residents report once. Caretakers see the queue. Status changes remain visible to the resident.
            </p>
          </div>
          <div className="workflow-strip">
            <span>Resident submits</span>
            <span>→</span>
            <span>Caretaker updates</span>
            <span>→</span>
            <span>Resident sees status</span>
          </div>
        </section>

        <section className="role-toolbar">
          <div>
            <p className="eyebrow">SmartSociety demo access</p>
            <strong>Choose your demo view</strong>
          </div>
          <div className="role-buttons">
            <button
              className={role === 'resident' ? 'role-button active' : 'role-button'}
              type="button"
              onClick={() => switchRole('resident')}
            >
              Resident
            </button>
            <button
              className={role === 'caretaker' ? 'role-button active' : 'role-button'}
              type="button"
              onClick={() => switchRole('caretaker')}
            >
              Caretaker
            </button>
          </div>
          <select
            className="account-select"
            value={currentUserId}
            onChange={(event) => setCurrentUserId(event.target.value)}
          >
            {availableUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}{user.roomNumber ? ' · ' + user.roomNumber : ''}
              </option>
            ))}
          </select>
        </section>

        {error && <div className="global-error">{error}</div>}
        {loading ? (
          <div className="loading-card">Loading complaint data…</div>
        ) : currentUser?.role === 'resident' ? (
          <ResidentView currentUser={currentUser} complaints={complaints} onCreated={loadComplaints} />
        ) : (
          <CaretakerView complaints={complaints} onStatusUpdated={loadComplaints} />
        )}
      </main>

      <footer className="footer-note">
        SmartSociety demo · Synthetic data only · Real authentication, billing, payments, visitors, notices, and AI are outside this task.
      </footer>
    </div>
  );
}

