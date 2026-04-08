import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import JobCard from '../components/JobCard';

function timeAgo(date) {
  const diff = Date.now() - new Date(date);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (user.role === 'admin') {
          const [stats, jobs, users] = await Promise.all([
            api.get('/admin/stats'),
            api.get('/admin/jobs'),
            api.get('/admin/users'),
          ]);
          setData({ stats: stats.data, recentJobs: jobs.data.slice(0, 5), recentUsers: users.data.slice(0, 5) });

        } else if (user.role === 'employer') {
          const [jobs, apps] = await Promise.all([
            api.get('/jobs/employer/my-jobs'),
            api.get('/jobs/employer/my-jobs'),
          ]);
          const myJobs = jobs.data;
          let totalApps = 0;
          myJobs.forEach(j => { totalApps += j.applicationsCount || 0; });
          setData({
            totalJobs: myJobs.length,
            activeJobs: myJobs.filter(j => j.status === 'active').length,
            totalApps,
            recentJobs: myJobs.slice(0, 5),
          });

        } else {
          const [jobs, apps] = await Promise.all([
            api.get('/jobs?limit=6'),
            api.get('/applications/mine'),
          ]);
          setData({
            totalApps: apps.data.length,
            pendingApps: apps.data.filter(a => a.status === 'pending').length,
            acceptedApps: apps.data.filter(a => a.status === 'accepted').length,
            recentJobs: jobs.data.jobs,
            recentApps: apps.data.slice(0, 4),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      Loading dashboard…
    </div>
  );

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  /* ─── ADMIN DASHBOARD ─── */
  if (user.role === 'admin') {
    const s = data?.stats || {};
    return (
      <div>
        <div className="page-header">
          <div className="page-header-left">
            <h2>Admin Overview</h2>
            <p>Monitor users, jobs, and platform activity</p>
          </div>
        </div>

        <div className="stat-grid">
          {[
            { label: 'Total Users', value: s.totalUsers, sub: `${s.seekers} seekers · ${s.employers} employers`, color: 'accent', icon: '👥' },
            { label: 'Total Jobs', value: s.totalJobs, sub: `${s.activeJobs} active`, color: 'teal', icon: '📁' },
            { label: 'Applications', value: s.totalApps, sub: 'All time', color: 'violet', icon: '📋' },
            { label: 'Employers', value: s.employers, sub: 'Registered', color: 'rose', icon: '🏢' },
          ].map(stat => (
            <div key={stat.label} className={`stat-card ${stat.color}`}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value ?? '—'}</div>
              <div className="stat-sub">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Jobs</span>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/jobs')}>View all →</button>
            </div>
            {data.recentJobs?.map(job => (
              <div key={job._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{job.company}</div>
                </div>
                <span className={`badge badge-${job.status}`}>{job.status}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Users</span>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/users')}>View all →</button>
            </div>
            {data.recentUsers?.map(u => (
              <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="user-avatar" style={{ width: 30, height: 30, fontSize: '0.75rem' }}>
                    {u.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{u.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                  </div>
                </div>
                <span className={`badge badge-${u.role === 'seeker' ? 'active' : 'reviewed'}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ─── EMPLOYER DASHBOARD ─── */
  if (user.role === 'employer') {
    return (
      <div>
        <div className="page-header">
          <div className="page-header-left">
            <h2>Welcome, {user.name.split(' ')[0]} 👋</h2>
            <p>Manage your job postings and review applicants</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/post-job')}>
            ＋ Post a Job
          </button>
        </div>

        <div className="stat-grid">
          {[
            { label: 'Jobs Posted', value: data?.totalJobs, sub: 'Total listings', color: 'accent', icon: '📁' },
            { label: 'Active Jobs', value: data?.activeJobs, sub: 'Currently live', color: 'teal', icon: '✅' },
            { label: 'Applications', value: data?.totalApps, sub: 'Across all jobs', color: 'violet', icon: '📋' },
          ].map(stat => (
            <div key={stat.label} className={`stat-card ${stat.color}`}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value ?? 0}</div>
              <div className="stat-sub">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Your Recent Job Listings</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/my-jobs')}>Manage all →</button>
          </div>
          {!data?.recentJobs?.length ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <div className="empty-title">No jobs posted yet</div>
              <div className="empty-desc">Post your first job to start receiving applications</div>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/post-job')}>Post a Job</button>
            </div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Type</th>
                    <th>Applications</th>
                    <th>Status</th>
                    <th>Posted</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentJobs.map(job => (
                    <tr key={job._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/my-jobs`)}>
                      <td>
                        <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{job.location}</div>
                      </td>
                      <td><span className="meta-tag">{job.type}</span></td>
                      <td><span className="meta-tag accent">{job.applicationsCount} applied</span></td>
                      <td><span className={`badge badge-${job.status}`}>{job.status}</span></td>
                      <td>{timeAgo(job.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ─── SEEKER DASHBOARD ─── */
  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Welcome back, {user.name.split(' ')[0]} 👋</h2>
          <p>Track your applications and discover new opportunities</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/jobs')}>
          🔍 Browse Jobs
        </button>
      </div>

      <div className="stat-grid">
        {[
          { label: 'Applied', value: data?.totalApps, sub: 'Total applications', color: 'accent', icon: '📋' },
          { label: 'Pending', value: data?.pendingApps, sub: 'Awaiting review', color: 'teal', icon: '⏳' },
          { label: 'Accepted', value: data?.acceptedApps, sub: 'Congratulations!', color: 'violet', icon: '🎉' },
        ].map(stat => (
          <div key={stat.label} className={`stat-card ${stat.color}`}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-label">{stat.label}</div>
            <div className="stat-value">{stat.value ?? 0}</div>
            <div className="stat-sub">{stat.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '20px' }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Latest Jobs</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/jobs')}>See all →</button>
          </div>
          <div className="job-grid" style={{ gridTemplateColumns: '1fr' }}>
            {data?.recentJobs?.slice(0, 3).map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Applications</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/applications')}>View all →</button>
          </div>
          {!data?.recentApps?.length ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <div className="empty-icon">📭</div>
              <div className="empty-title">No applications yet</div>
              <div className="empty-desc">Start applying to jobs!</div>
            </div>
          ) : (
            data.recentApps.map(app => (
              <div key={app._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                  {app.jobId?.title}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.jobId?.company}</div>
                  <span className={`badge badge-${app.status}`}>{app.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
