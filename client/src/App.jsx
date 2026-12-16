import { useCallback, useEffect, useRef, useState } from 'react';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];
const SESSION_KEY = 'smartsociety.session';
const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short'
});

async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || 'The server could not complete the request.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

function Feedback({ error, status, pending }) {
  return (
    <>
      <div role="alert">{error && <p className="feedback error">{error}</p>}</div>
      <div role="status">
        {pending && <span className="visually-hidden">{pending}</span>}
        {status && <p className="feedback success">{status}</p>}
      </div>
    </>
  );
}

function Header({ user, onSignOut }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>SmartSociety</span>
        </div>
        {user && (
          <div className="account">
            <strong>{user.name}</strong>
            <span>{user.role === 'resident' ? 'Resident · Room ' + user.roomNumber : 'Caretaker'}</span>
          </div>
        )}
        {onSignOut && (
          <button className="button quiet" type="button" onClick={onSignOut}>Sign out</button>
        )}
      </div>
    </header>
  );
}

function StatusBadge({ status }) {
  return <span className={'status-badge ' + status.toLowerCase().replaceAll(' ', '-')}>{status}</span>;
}

function WorkspaceHeading({ title, children, action }) {
  return (
    <div className="page-heading">
      <div className="heading-copy">
        <h1>{title}</h1>
        <p>{children}</p>
        {action}
      </div>
      <div className="brand-pattern" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}

function ComplaintRow({ complaint, caretaker, children }) {
  return (
    <li className="complaint-row">
      <article className={caretaker ? 'complaint with-editor' : 'complaint'}>
        <div className="complaint-copy">
          {caretaker && (
            <p className="complaint-origin">Room {complaint.roomNumber} · {complaint.createdByName}</p>
          )}
          <div className="complaint-heading">
            <h3>{complaint.title}</h3>
            <StatusBadge status={complaint.status} />
          </div>
          <p className="complaint-description">{complaint.description}</p>
          <p className="complaint-date">
            Reported <time dateTime={complaint.createdAt}>{dateFormat.format(new Date(complaint.createdAt))}</time>
          </p>
        </div>
        {children}
      </article>
    </li>
  );
}

function RefreshButton({ refreshing, onRefresh }) {
  return (
    <button className="button secondary refresh" type="button" aria-disabled={refreshing} onClick={onRefresh}>
      <span aria-hidden="true" className="refresh-icon">↻</span>
      {refreshing ? 'Refreshing…' : 'Refresh'}
    </button>
  );
}

function ComplaintListHeading({ id, title, count, refreshing, onRefresh }) {
  return (
    <div className="list-heading">
      <h2 id={id}>{title} <span className="list-count">{count}</span></h2>
      <RefreshButton refreshing={refreshing} onRefresh={onRefresh} />
    </div>
  );
}

function RefreshError({ message }) {
  return (
    <div role="alert" className="refresh-feedback">
      {message && <p className="feedback error">{message} Use Refresh to try again.</p>}
    </div>
  );
}

function ResidentView({ complaints, refreshing, refreshError, onRefresh, onSaved, request }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);

  async function submitComplaint(event) {
    event.preventDefault();
    if (saving) return;
    setMessage('');
    setError('');

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const titleError = cleanTitle ? '' : 'Enter a short title.';
    const descriptionError = cleanDescription ? '' : 'Describe the problem.';
    setFields({ title: titleError, description: descriptionError });
    if (titleError || descriptionError) {
      const invalidField = titleError ? titleRef : descriptionRef;
      requestAnimationFrame(() => invalidField.current?.focus());
      return;
    }

    setSaving(true);
    try {
      const { complaint } = await request('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({ title: cleanTitle, description: cleanDescription })
      });
      onSaved(complaint);
      setTitle('');
      setDescription('');
      setMessage('Complaint submitted. You can track it in My complaints.');
    } catch (requestError) {
      setError(requestError.status
        ? 'Couldn’t submit your complaint. ' + requestError.message
        : 'Couldn’t confirm submission. Refresh My complaints before retrying.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <WorkspaceHeading title="Complaints" action={
        <a className="button hero-link" href="#my-complaints">
          Track my complaints <span aria-hidden="true">↓</span>
        </a>
      }>
        Report an issue and follow your caretaker’s updates.
      </WorkspaceHeading>
      <div className="resident-layout">
        <section className="report-panel" aria-labelledby="report-heading">
          <h2 id="report-heading">Report a problem</h2>
          <p className="form-note">Both fields are required.</p>
          <form className="field-stack" noValidate onSubmit={submitComplaint}>
            <div className="field">
              <label htmlFor="complaint-title">Short title</label>
              <input
                id="complaint-title" ref={titleRef} value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (event.target.value.trim()) setFields((current) => ({ ...current, title: '' }));
                }}
                placeholder="e.g. Bathroom pipe leak"
                aria-invalid={Boolean(fields.title)}
                aria-describedby={fields.title ? 'title-error' : undefined}
                maxLength={120} required readOnly={saving}
              />
              {fields.title && <p id="title-error" className="field-error">{fields.title}</p>}
            </div>
            <div className="field">
              <label htmlFor="complaint-description">What is the problem?</label>
              <p className="field-hint" id="description-hint">Include where it happened and what needs attention.</p>
              <textarea
                id="complaint-description" ref={descriptionRef} value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  if (event.target.value.trim()) setFields((current) => ({ ...current, description: '' }));
                }}
                aria-invalid={Boolean(fields.description)}
                aria-describedby={fields.description ? 'description-error description-hint' : 'description-hint'}
                maxLength={2000} rows={4} required readOnly={saving}
              />
              {fields.description && <p id="description-error" className="field-error">{fields.description}</p>}
            </div>
            <div className="form-actions">
              <Feedback error={error} status={message} pending={saving ? 'Submitting complaint…' : ''} />
              <button className="button primary" type="submit" aria-disabled={saving}>
                {saving ? 'Submitting…' : error ? 'Retry submission' : 'Submit complaint'}
                {!saving && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </form>
        </section>
        <section className="resident-list" id="my-complaints" tabIndex={-1} aria-labelledby="my-complaints-heading">
          <ComplaintListHeading id="my-complaints-heading" title="My complaints" count={complaints.length}
            refreshing={refreshing} onRefresh={onRefresh} />
          <RefreshError message={refreshError} />
          {complaints.length ? (
            <ul className="complaint-list" role="list">
              {complaints.map((complaint) => <ComplaintRow key={complaint._id} complaint={complaint} />)}
            </ul>
          ) : (
            <div className="empty-state">
              <h3>No complaints yet</h3>
              <p>After you submit a complaint, its status will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function StatusEditor({ complaint, request, onSaved }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const status = draft ?? complaint.status;
  const canSave = !saving && status !== complaint.status;

  async function updateStatus(event) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const result = await request('/api/complaints/' + complaint._id + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      onSaved(result.complaint);
      setDraft(null);
      setMessage('Status saved as ' + result.complaint.status + '.');
    } catch (requestError) {
      setError(requestError.status
        ? 'Couldn’t save the status. ' + requestError.message
        : 'Couldn’t confirm the status change. Check your connection and retry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="status-editor" onSubmit={updateStatus}>
      <div className="status-controls">
        <label className="field">
          Update status
          <select value={status} disabled={saving} aria-label={'Update status for ' + complaint.title}
            onChange={(event) => {
              setDraft(event.target.value);
              setError('');
              setMessage('');
            }}
          >
            {STATUS_OPTIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <button className="button primary" type="submit" aria-disabled={!canSave}>
          {saving ? 'Saving…' : error ? 'Retry save' : 'Save status'}
        </button>
      </div>
      <Feedback error={error} status={message} pending={saving ? 'Saving status…' : ''} />
    </form>
  );
}

function CaretakerView({ complaints, refreshing, refreshError, onRefresh, onSaved, request }) {
  const counts = Object.fromEntries(STATUS_OPTIONS.map((status) => [status, 0]));
  for (const complaint of complaints) counts[complaint.status] += 1;

  return (
    <>
      <WorkspaceHeading title="Society complaints">
        Review resident reports and share progress by updating their status.
      </WorkspaceHeading>
      <dl className="status-summary" aria-label="Complaint counts by status">
        {STATUS_OPTIONS.map((status) => (
          <div key={status}>
            <dt><StatusBadge status={status} /></dt>
            <dd>{counts[status]}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="complaint-queue-heading">
        <ComplaintListHeading id="complaint-queue-heading" title="Complaint queue" count={complaints.length}
          refreshing={refreshing} onRefresh={onRefresh} />
        <RefreshError message={refreshError} />
        {complaints.length ? (
          <ul className="complaint-list" role="list" aria-label="Society complaint list">
            {complaints.map((complaint) => (
              <ComplaintRow key={complaint._id} complaint={complaint} caretaker>
                <StatusEditor complaint={complaint} request={request} onSaved={onSaved} />
              </ComplaintRow>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <h3>No complaints yet</h3>
            <p>Reports from residents in your society will appear here.</p>
          </div>
        )}
      </section>
    </>
  );
}

function SignIn({ onSignIn, sessionError }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const { token } = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      onSignIn(token);
    } catch (requestError) {
      setError(requestError.status ? requestError.message : 'Couldn’t connect. Try signing in again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sign-in-layout">
      <div className="sign-in-intro">
        <p className="sign-in-title">Society<br className="desktop-break" /> complaints</p>
        <p>Residents report issues. Caretakers share progress and mark them resolved.</p>
      </div>
      <section className="sign-in-panel" aria-labelledby="sign-in-heading">
        <h1 id="sign-in-heading">Sign in</h1>
        <p className="form-note">Use your SmartSociety username and password.</p>
        <form className="field-stack" onSubmit={submit}>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" value={username} onChange={(event) => setUsername(event.target.value)}
              autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={128}
              required readOnly={submitting} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password" maxLength={72} required readOnly={submitting} />
          </div>
          <div className="form-actions">
            <Feedback error={error || (!submitting && sessionError)} pending={submitting ? 'Signing in…' : ''} />
            <button className="button primary" type="submit" aria-disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function mergeComplaint(complaints, saved) {
  if (!complaints.some((complaint) => complaint._id === saved._id)) return [saved, ...complaints];
  return complaints.map((complaint) => complaint._id === saved._id ? saved : complaint);
}

function ComplaintWorkspace({ token, onSignOut }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState('');
  const refreshWrites = useRef(null);
  const retryFocus = useRef(false);
  const mainRef = useRef(null);

  const request = useCallback(async (path, options) => {
    try {
      return await apiRequest(path, { ...options, token });
    } catch (requestError) {
      if (requestError.status === 401) onSignOut(token, 'Your session ended. Sign in again.');
      throw requestError;
    }
  }, [token, onSignOut]);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function loadWorkspace() {
      try {
        const [profile, data] = await Promise.all([
          request('/api/auth/me', options),
          request('/api/complaints', options)
        ]);
        if (controller.signal.aborted) return;
        setComplaints(data.complaints);
        setCurrentUser(profile.user);
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Couldn’t open your complaints. Check your connection and try again.');
        }
      }
    }

    loadWorkspace();
    return () => controller.abort();
  }, [attempt, request]);

  async function loadComplaints() {
    if (refreshWrites.current) return;
    const writes = new Map();
    refreshWrites.current = writes;
    setRefreshing(true);
    setRefreshError('');
    try {
      const data = await request('/api/complaints');
      // Preserve saves confirmed while the refresh was in flight.
      setComplaints([...writes.values()].reduce(mergeComplaint, data.complaints));
    } catch {
      setRefreshError('Couldn’t refresh complaints. The last loaded list is still shown.');
    } finally {
      refreshWrites.current = null;
      setRefreshing(false);
    }
  }

  function onSaved(complaint) {
    refreshWrites.current?.set(complaint._id, complaint);
    setComplaints((current) => mergeComplaint(current, complaint));
  }

  useEffect(() => {
    if (retryFocus.current && (currentUser || loadError)) {
      mainRef.current?.focus();
      retryFocus.current = false;
    }
  }, [currentUser, loadError]);

  const View = currentUser?.role === 'resident' ? ResidentView : CaretakerView;

  return (
    <>
      <Header user={currentUser} onSignOut={() => onSignOut(token)} />
      <main id="main-content" ref={mainRef} className="container workspace" tabIndex={-1}>
        {currentUser ? (
          <View complaints={complaints} refreshing={refreshing} refreshError={refreshError}
            onRefresh={loadComplaints} onSaved={onSaved} request={request} />
        ) : (
          <section className="workspace-state">
            <h1>Complaints</h1>
            {loadError ? (
              <>
                <Feedback error={loadError} />
                <button className="button secondary" type="button" onClick={() => {
                  retryFocus.current = true;
                  mainRef.current?.focus();
                  setLoadError('');
                  setAttempt((current) => current + 1);
                }}>Retry</button>
              </>
            ) : (
              <p className="loading-state" role="status">
                <span aria-hidden="true" className="spinner" /> Loading complaints…
              </p>
            )}
          </section>
        )}
      </main>
    </>
  );
}

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(SESSION_KEY));
  const [sessionError, setSessionError] = useState('');
  const previousToken = useRef(token);

  useEffect(() => {
    if (previousToken.current !== token) document.getElementById('main-content')?.focus();
    previousToken.current = token;
  }, [token]);

  function signIn(nextToken) {
    sessionStorage.setItem(SESSION_KEY, nextToken);
    setSessionError('');
    setToken(nextToken);
  }

  const signOut = useCallback((activeToken, message = '') => {
    if (sessionStorage.getItem(SESSION_KEY) !== activeToken) return;
    sessionStorage.removeItem(SESSION_KEY);
    setToken(null);
    setSessionError(message);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {token ? (
        <ComplaintWorkspace key={token} token={token} onSignOut={signOut} />
      ) : (
        <>
          <Header />
          <main className="container sign-in-main" id="main-content" tabIndex={-1}>
            <SignIn onSignIn={signIn} sessionError={sessionError} />
          </main>
        </>
      )}
    </>
  );
}

