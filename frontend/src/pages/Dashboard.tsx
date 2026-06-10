import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Job, DashboardSummary } from '../types/job';
import LoadingSpinner from '../components/LoadingSpinner';
import { PlusIcon, EmptyIcon } from '../components/Icons';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const STATUS_CLASS: Record<string, string> = {
  applied: 'status-applied',
  interview: 'status-interview',
  offer: 'status-offer',
  rejected: 'status-rejected',
};

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getJobs()])
      .then(([s, jobs]) => {
        setSummary(s);
        const sorted = [...jobs].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setRecentJobs(sorted.slice(0, 5));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;
  if (!summary) return null;

  const hasJobs = summary.total > 0;

  const statsHtml = (
    <div className="stats-grid">
      <div className="stat-card total">
        <div className="stat-label">Total Jobs</div>
        <div className="stat-value">{summary.total}</div>
      </div>
      <div className="stat-card applied">
        <div className="stat-label">Applied</div>
        <div className="stat-value">{summary.applied}</div>
      </div>
      <div className="stat-card interview">
        <div className="stat-label">Interview</div>
        <div className="stat-value">{summary.interview}</div>
      </div>
      <div className="stat-card offer">
        <div className="stat-label">Offer</div>
        <div className="stat-value">{summary.offer}</div>
      </div>
      <div className="stat-card rejected">
        <div className="stat-label">Rejected</div>
        <div className="stat-value">{summary.rejected}</div>
      </div>
    </div>
  );

  const recentSection = hasJobs ? (
    <>
      <div className="section-header">
        <h2 className="section-title">Recent Applications</h2>
        <Link to="/jobs" className="btn btn-secondary btn-sm">View All</Link>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Title</th>
              <th>Status</th>
              <th>Added</th>
            </tr>
          </thead>
          <tbody>
            {recentJobs.map((j) => (
              <tr key={j.id}>
                <td className="table-company">{j.company}</td>
                <td className="table-title">{j.title}</td>
                <td>
                  <span className={`status-badge ${STATUS_CLASS[j.status] || ''}`}>
                    {j.status.charAt(0).toUpperCase() + j.status.slice(1)}
                  </span>
                </td>
                <td className="table-date">{formatDate(j.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  ) : (
    <div className="empty-state">
      <EmptyIcon />
      <div className="empty-state-title">No jobs yet</div>
      <div className="empty-state-desc">Start tracking your job applications</div>
      <Link to="/jobs/new" className="btn btn-primary">
        <PlusIcon /> Add your first job
      </Link>
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of your job applications</p>
      </div>
      <div className="page-body page">
        {statsHtml}
        {recentSection}
      </div>
    </>
  );
}
