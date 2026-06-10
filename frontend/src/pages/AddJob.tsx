import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { CreateJobRequest, ImportedJobData } from '../types/job';
import Toast from '../components/Toast';
import { ImportIcon } from '../components/Icons';

export default function AddJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateJobRequest>({
    title: '',
    company: '',
    position: '',
    location: '',
    status: 'applied',
    url: '',
    interview_time: null,
  });
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImport = async () => {
    if (!importUrl.trim()) return;
    setImporting(true);
    setError('');
    try {
      const data: ImportedJobData = await api.importFromUrl(importUrl);
      setForm((prev) => ({ ...prev, ...data }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.company) {
      setError('Title and company are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload: CreateJobRequest = {
        ...form,
        interview_time: form.status === 'interview' && form.interview_time
          ? new Date(form.interview_time as string).toISOString()
          : null,
      };
      await api.createJob(payload);
      setToast('Job added successfully');
      setTimeout(() => navigate('/jobs'), 800);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Add Job</h1>
        <p className="page-subtitle">Track a new job application</p>
      </div>
      <div className="page-body page">
        <div className="quick-add">
          <div className="quick-add-title">Quick Add from URL</div>
          <div className="quick-add-desc">Paste a job listing URL to quickly add it</div>
          <div className="quick-add-row">
            <input
              type="url"
              className="quick-add-input"
              placeholder="https://company.com/careers/job-listing"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
            />
            <button
              className="btn btn-primary"
              onClick={handleImport}
              disabled={importing || !importUrl.trim()}
            >
              <ImportIcon />
              {importing ? 'Importing...' : 'Import'}
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="form-card">
          <div className="form-card-title">Job Details</div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input
                  type="text"
                  className="form-input"
                  name="title"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Company *</label>
                <input
                  type="text"
                  className="form-input"
                  name="company"
                  placeholder="e.g. Stripe"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Position</label>
                <input
                  type="text"
                  className="form-input"
                  name="position"
                  placeholder="e.g. Senior, Lead, Staff"
                  value={form.position}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  name="location"
                  placeholder="e.g. Remote, San Francisco, CA"
                  value={form.location}
                  onChange={handleChange}
                />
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
                <input
                  type="url"
                  className="form-input"
                  name="url"
                  placeholder="https://..."
                  value={form.url}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/jobs')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Job'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </>
  );
}
