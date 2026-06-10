import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { UpdateJobRequest } from '../types/job';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

export default function EditJob() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<UpdateJobRequest>({
    title: '',
    company: '',
    position: '',
    location: '',
    status: 'applied',
    url: '',
    interview_time: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getJob(parseInt(id, 10))
      .then((job) => {
        const interviewLocal = job.interview_time
          ? toLocalDatetimeValue(job.interview_time)
          : '';
        setForm({
          title: job.title,
          company: job.company,
          position: job.position,
          location: job.location,
          status: job.status,
          url: job.url,
          interview_time: interviewLocal || null,
        });
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError('');
    try {
      const payload: UpdateJobRequest = {
        ...form,
        interview_time: form.status === 'interview' && form.interview_time
          ? new Date(form.interview_time as string).toISOString()
          : null,
      };
      await api.updateJob(parseInt(id, 10), payload);
      setToast('Job updated successfully');
      setTimeout(() => navigate('/jobs'), 800);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Edit Job</h1>
        <p className="page-subtitle">Update application details</p>
      </div>
      <div className="page-body page">
        <div className="form-card">
          <div className="form-card-title">Edit Job Details</div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input type="text" className="form-input" name="title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Company *</label>
                <input type="text" className="form-input" name="company" value={form.company} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Position</label>
                <input type="text" className="form-input" name="position" value={form.position} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input type="text" className="form-input" name="location" value={form.location} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                  <option value="applied">Applied</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              {form.status === 'interview' && (
                <div className="form-group">
                  <label className="form-label">Interview Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    name="interview_time"
                    value={form.interview_time || ''}
                    onChange={handleChange}
                  />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Job URL</label>
                <input type="url" className="form-input" name="url" value={form.url} onChange={handleChange} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/jobs')}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Update Job'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </>
  );
}

function toLocalDatetimeValue(isoStr: string): string {
  const d = new Date(isoStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
