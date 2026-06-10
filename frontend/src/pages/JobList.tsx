import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Job, JobStatus } from '../types/job';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { EditIcon, TrashIcon, PlusIcon, EmptyIcon, CheckIcon, CalendarIcon } from '../components/Icons';

const STATUS_FILTERS: { value: JobStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function toLocalDatetimeValue(isoStr: string | null): string {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatInterviewTime(isoStr: string): string {
  const d = new Date(isoStr);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export default function JobList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<JobStatus | ''>('');
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [editingInterview, setEditingInterview] = useState<number | null>(null);
  const [pendingInterviewTime, setPendingInterviewTime] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const fetchPromise = filter ? api.getJobs(filter) : Promise.resolve(null);
    Promise.all([api.getJobs(), fetchPromise])
      .then(([all, filtered]) => {
        if (cancelled) return;
        setAllJobs(all);
        setJobs(filtered ?? all);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError((err as Error).message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [filter]);

  const handleDelete = async (id: number) => {
    try {
      await api.deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      setAllJobs((prev) => prev.filter((j) => j.id !== id));
      setDeleteTarget(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleStatusChange = async (id: number, newStatus: JobStatus) => {
    if (newStatus === 'interview') {
      const job = allJobs.find((j) => j.id === id);
      setEditingInterview(id);
      setPendingInterviewTime(toLocalDatetimeValue(job?.interview_time ?? null));
      return;
    }
    try {
      const updated = await api.updateJob(id, { status: newStatus, interview_time: null });
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      setAllJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleConfirmInterview = async (id: number) => {
    try {
      const isoTime = pendingInterviewTime ? new Date(pendingInterviewTime).toISOString() : null;
      const updated = await api.updateJob(id, { status: 'interview', interview_time: isoTime });
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      setAllJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      setEditingInterview(null);
      setPendingInterviewTime('');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleCancelInterview = () => {
    setEditingInterview(null);
    setPendingInterviewTime('');
  };

  const getCount = (status: JobStatus) => allJobs.filter((j) => j.status === status).length;

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">All Jobs</h1>
        <p className="page-subtitle">{allJobs.length} total applications</p>
      </div>
      <div className="page-body page">
        <div className="filter-bar">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.value}
              className={`filter-btn ${filter === s.value ? 'active' : ''}`}
              onClick={() => setFilter(s.value)}
            >
              {s.label}
              {s.value !== '' ? ` (${getCount(s.value as JobStatus)})` : ` (${allJobs.length})`}
            </button>
          ))}
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <EmptyIcon />
            <div className="empty-state-title">
              No {filter === '' ? '' : filter + ' '}jobs found
            </div>
            <div className="empty-state-desc">
              {filter === '' ? "You haven't added any jobs yet" : "No jobs with this status"}
            </div>
            <Link to="/jobs/new" className="btn btn-primary">
              <PlusIcon /> Add your first job
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="table-company">
                      {job.url ? (
                        <a href={job.url} target="_blank" rel="noopener noreferrer">{job.company}</a>
                      ) : job.company}
                    </td>
                    <td className="table-title">{job.title}</td>
                    <td className="table-location">{job.location || '—'}</td>
                    <td>
                      <select
                        className="status-select"
                        value={job.status}
                        onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                      >
                        <option value="applied">Applied</option>
                        <option value="interview">Interview</option>
                        <option value="offer">Offer</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      {editingInterview === job.id ? (
                        <div className="interview-picker">
                          <input
                            type="datetime-local"
                            className="form-input datetime-input"
                            value={pendingInterviewTime}
                            onChange={(e) => setPendingInterviewTime(e.target.value)}
                          />
                          <button className="btn-icon confirm" title="Confirm" onClick={() => handleConfirmInterview(job.id)}>
                            <CheckIcon />
                          </button>
                          <button className="btn-icon cancel" title="Cancel" onClick={handleCancelInterview}>
                            &times;
                          </button>
                        </div>
                      ) : job.status === 'interview' && job.interview_time ? (
                        <div className="interview-time-display">
                          <CalendarIcon /> {formatInterviewTime(job.interview_time)}
                        </div>
                      ) : null}
                    </td>
                    <td className="table-date">{formatDate(job.created_at)}</td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon" title="Edit" onClick={() => navigate(`/jobs/${job.id}/edit`)}>
                          <EditIcon />
                        </button>
                        <button className="btn-icon danger" title="Delete" onClick={() => setDeleteTarget(job)}>
                          <TrashIcon />
                        </button>
                        <button className="btn btn-sm btn-text-edit" onClick={() => navigate(`/jobs/${job.id}/edit`)}>Edit</button>
                        <button className="btn btn-sm btn-danger btn-text-delete" onClick={() => setDeleteTarget(job)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmModal
          title="Delete Job"
          description={`Are you sure you want to delete the application for ${deleteTarget.company} — ${deleteTarget.title}? This cannot be undone.`}
          onConfirm={() => handleDelete(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
