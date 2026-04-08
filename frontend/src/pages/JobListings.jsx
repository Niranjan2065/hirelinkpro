import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import JobCard from '../components/JobCard';

export default function JobListings() {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filters, setFilters] = useState({ type: '', experience: '', location: '' });
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]     = useState(0);
  const navigate = useNavigate();

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search)             params.set('search', search);
      if (filters.type)       params.set('type', filters.type);
      if (filters.experience) params.set('experience', filters.experience);
      if (filters.location)   params.set('location', filters.location);
      const { data } = await api.get('/jobs?' + params.toString());
      setJobs(data.jobs);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, filters, page]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleFilter = (key, val) => { setFilters(f => ({ ...f, [key]: val })); setPage(1); };
  const clearFilters = () => { setSearch(''); setFilters({ type:'', experience:'', location:'' }); setPage(1); };
  const hasFilters = search || filters.type || filters.experience || filters.location;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Browse Jobs</h2>
          <p>{loading ? 'Loading…' : `${total.toLocaleString()} opportunit${total===1?'y':'ies'} available`}</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-input-bar" style={{ flex: 2, minWidth: 180 }}>
          <span className="search-icon">🔍</span>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Job title, company, or skill…"
          />
        </div>
        <div className="filter-group">
          <label>Type</label>
          <select className="filter-select" value={filters.type} onChange={e => handleFilter('type', e.target.value)}>
            <option value="">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
            <option value="remote">Remote</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Experience</label>
          <select className="filter-select" value={filters.experience} onChange={e => handleFilter('experience', e.target.value)}>
            <option value="">All Levels</option>
            <option value="fresher">Fresher</option>
            <option value="1-3 years">1–3 Years</option>
            <option value="3-5 years">3–5 Years</option>
            <option value="5+ years">5+ Years</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Location</label>
          <input className="filter-select" style={{ width: 120, paddingRight: 10 }} value={filters.location}
            onChange={e => handleFilter('location', e.target.value)} placeholder="City…" />
        </div>
        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>✕ Clear</button>
        )}
      </div>

      {hasFilters && (
        <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16 }}>
          {search && <span className="chip">🔍 "{search}" <span className="chip-remove" onClick={() => { setSearch(''); setPage(1); }}>✕</span></span>}
          {filters.type && <span className="chip">{filters.type} <span className="chip-remove" onClick={() => handleFilter('type','')}>✕</span></span>}
          {filters.experience && <span className="chip">{filters.experience} <span className="chip-remove" onClick={() => handleFilter('experience','')}>✕</span></span>}
          {filters.location && <span className="chip">📍 {filters.location} <span className="chip-remove" onClick={() => handleFilter('location','')}>✕</span></span>}
        </div>
      )}

      {loading ? (
        <div className="job-grid">
          {[...Array(6)].map((_,i) => (
            <div key={i} className="card" style={{ padding:22, display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ display:'flex', gap:12 }}>
                <div className="skeleton" style={{ width:44, height:44, borderRadius:10, flexShrink:0 }} />
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
                  <div className="skeleton" style={{ height:14, width:'70%', borderRadius:4 }} />
                  <div className="skeleton" style={{ height:12, width:'45%', borderRadius:4 }} />
                </div>
              </div>
              <div style={{ display:'flex', gap:6 }}>
                {[60,80,70].map((w,j) => <div key={j} className="skeleton" style={{ height:24, width:w, borderRadius:100 }} />)}
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No jobs found</div>
          <div className="empty-desc">{hasFilters ? 'Try adjusting your filters or search terms' : 'No jobs available right now'}</div>
          {hasFilters && <button className="btn btn-secondary" style={{ marginTop:16 }} onClick={clearFilters}>Clear All Filters</button>}
        </div>
      ) : (
        <div className="job-grid">
          {jobs.map(job => <JobCard key={job._id} job={job} />)}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page===1} onClick={() => setPage(p => p-1)}>←</button>
          {Array.from({ length: totalPages }, (_,i) => i+1)
            .filter(p => p===1 || p===totalPages || Math.abs(p-page)<=1)
            .reduce((acc,p,i,arr) => { if(i>0 && arr[i-1]!==p-1) acc.push('…'); acc.push(p); return acc; }, [])
            .map((p,i) => p==='…'
              ? <span key={'e'+i} style={{ color:'var(--text-muted)', padding:'0 4px' }}>…</span>
              : <button key={p} className={'page-btn'+(page===p?' active':'')} onClick={() => setPage(p)}>{p}</button>
            )
          }
          <button className="page-btn" disabled={page===totalPages} onClick={() => setPage(p => p+1)}>→</button>
        </div>
      )}

      {!loading && jobs.length > 0 && (
        <p style={{ textAlign:'center', marginTop:16, fontSize:'0.8rem', color:'var(--text-muted)' }}>
          Showing {((page-1)*9)+1}–{Math.min(page*9, total)} of {total} jobs
        </p>
      )}
    </div>
  );
}
