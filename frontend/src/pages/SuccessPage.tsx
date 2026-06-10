import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { DashboardSummary } from '../types/job';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SuccessPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getDashboard()
      .then(setSummary)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;
  if (!summary) return null;

  const { total, applied, interview, offer, rejected } = summary;
  const pct = (n: number) => total === 0 ? 0 : Math.round((n / total) * 100);

  const interviewRate = pct(interview);
  const offerRate = pct(offer);
  const rejectionRate = pct(rejected);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Success Rate</h1>
        <p className="page-subtitle">Your application conversion metrics</p>
      </div>
      <div className="page-body page">
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-label">Total Applied</div>
            <div className="stat-value">{total}</div>
          </div>
          <div className="stat-card interview">
            <div className="stat-label">Interviews</div>
            <div className="stat-value">{interview}</div>
          </div>
          <div className="stat-card offer">
            <div className="stat-label">Offers</div>
            <div className="stat-value">{offer}</div>
          </div>
          <div className="stat-card rejected">
            <div className="stat-label">Rejected</div>
            <div className="stat-value">{rejected}</div>
          </div>
        </div>

        <div className="rate-cards">
          <div className="rate-card">
            <div className="rate-header">
              <span className="rate-label">Interview Rate</span>
              <span className="rate-value">{interviewRate}%</span>
            </div>
            <div className="rate-bar">
              <div className="rate-bar-fill interview" style={{ width: `${interviewRate}%` }} />
            </div>
            <div className="rate-detail">{interview} of {total} applications</div>
          </div>

          <div className="rate-card">
            <div className="rate-header">
              <span className="rate-label">Offer Rate</span>
              <span className="rate-value">{offerRate}%</span>
            </div>
            <div className="rate-bar">
              <div className="rate-bar-fill offer" style={{ width: `${offerRate}%` }} />
            </div>
            <div className="rate-detail">{offer} of {total} applications</div>
          </div>

          <div className="rate-card">
            <div className="rate-header">
              <span className="rate-label">Rejection Rate</span>
              <span className="rate-value">{rejectionRate}%</span>
            </div>
            <div className="rate-bar">
              <div className="rate-bar-fill rejected" style={{ width: `${rejectionRate}%` }} />
            </div>
            <div className="rate-detail">{rejected} of {total} applications</div>
          </div>
        </div>

        {total === 0 && (
          <div className="empty-state" style={{ marginTop: '32px' }}>
            <div className="empty-state-title">No data yet</div>
            <div className="empty-state-desc">Add some job applications to see your success metrics</div>
          </div>
        )}
      </div>
    </>
  );
}
