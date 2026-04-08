import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminJobs() {
  const [jobs, setJobs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    api.get('/admin/jobs')
      .then(r => setJobs(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.put(`/admin/jobs/${id}/status`, { status });
      setJobs(prev => prev.map(j => j._id === id ? { ...j, status: data.status } : j));
    } catch (err) { alert('Failed to update status'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this job listing?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(prev => prev.filter(j => j._id !== id));
    } catch (err) { alert('Delete failed'); }
  };

  const filtered = jobs.filter(j => {
    const matchSearch = !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Manage Jobs</h2>
          <p>{jobs.length} total job listings</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-input-bar" style={{ flex: 2 }}>
          <span className="search-icon">🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jobs or companies…" />
        </div>
        <div className="filter-group">
          <label>Status</label>
          <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Posted By</th>
                <th>Type</th>
                <th>Applications</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(job => (
                <tr key={job._id}>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.company} · {job.location}</div>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    <div style={{ color: 'var(--text-primary)' }}>{job.postedBy?.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{job.postedBy?.email}</div>
                  </td>
                  <td><span className="meta-tag">{job.type}</span></td>
                  <td><span className="meta-tag accent">{job.applicationsCount}</span></td>
                  <td>
                    <select
                      className="filter-select"
                      value={job.status}
                      onChange={e => handleStatusChange(job._id, e.target.value)}
                      style={{ fontSize: '0.78rem' }}
                    >
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                      <option value="pending">Pending</option>
                    </select>
                  </td>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📁</div>
              <div className="empty-title">No jobs found</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
