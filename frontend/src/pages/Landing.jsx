import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STATS = [
  { value: '2,400+', label: 'Active Jobs' },
  { value: '850+',   label: 'Companies Hiring' },
  { value: '12,000+',label: 'Registered Seekers' },
  { value: '94%',    label: 'Placement Rate' },
];

const FEATURES = [
  { icon: '🎯', title: 'Smart Matching',    desc: 'Filter by role, location, experience and salary to find exactly what fits you.' },
  { icon: '⚡', title: 'Apply in Seconds',  desc: 'One-click apply with your saved profile. Track every application in real time.' },
  { icon: '🏢', title: 'Top Employers',     desc: 'Connect with verified companies — from startups to enterprise.' },
  { icon: '🔔', title: 'Status Updates',    desc: 'Know exactly where you stand: pending, shortlisted, accepted.' },
];

const CATEGORIES = [
  { icon: '💻', name: 'Technology',   count: 430 },
  { icon: '📊', name: 'Finance',      count: 180 },
  { icon: '🎨', name: 'Design',       count: 95  },
  { icon: '📣', name: 'Marketing',    count: 210 },
  { icon: '🏗️', name: 'Engineering', count: 320 },
  { icon: '🎓', name: 'Education',    count: 140 },
  { icon: '🏥', name: 'Healthcare',   count: 175 },
  { icon: '⚖️', name: 'Legal',       count: 65  },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, [user, navigate]);

  const handleSearch = e => {
    e.preventDefault();
    navigate(`/login`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflowX: 'hidden' }}>

      {/* ── NAV ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(13,15,20,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '0 5%',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
      }}>
        <div className="logo-mark" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="logo-icon">JB</div>
          <div className="logo-text" style={{ fontSize: '1.15rem' }}>Job<span>Board</span></div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>Get Started →</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        padding: '100px 5% 80px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* background glow blobs */}
        <div style={{
          position: 'absolute', width: 700, height: 700,
          background: 'radial-gradient(circle, rgba(245,166,35,0.07) 0%, transparent 65%)',
          top: '-200px', left: '50%', transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(56,201,176,0.05) 0%, transparent 65%)',
          bottom: 0, left: '10%',
          pointerEvents: 'none',
        }} />

        <div style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(24px)',
          transition: 'all 0.6s ease',
          position: 'relative',
        }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--accent-soft)', border: '1px solid var(--border-accent)',
            borderRadius: 100, padding: '6px 16px',
            fontSize: '0.8rem', color: 'var(--accent)', marginBottom: 28,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
            2,400+ jobs added this month
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 6vw, 4.2rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            marginBottom: 20,
            maxWidth: 760, margin: '0 auto 20px',
          }}>
            Find your next great<br />
            <span style={{ color: 'var(--accent)' }}>opportunity</span>
          </h1>

          <p style={{
            fontSize: 'clamp(1rem, 2vw, 1.2rem)',
            color: 'var(--text-secondary)',
            maxWidth: 540, margin: '0 auto 40px',
            lineHeight: 1.7,
          }}>
            Connect with top employers across India. Browse thousands of jobs,
            apply with one click, and track every application in real time.
          </p>

          {/* search bar */}
          <form
            onSubmit={handleSearch}
            style={{
              display: 'flex', gap: 10, maxWidth: 580, margin: '0 auto 48px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '8px 8px 8px 20px',
              boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
            }}
          >
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Job title, company, or skill…"
              style={{
                flex: 1, background: 'transparent', border: 'none',
                fontSize: '0.95rem', color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
            <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-lg)', padding: '10px 24px' }}>
              Search Jobs
            </button>
          </form>

          {/* popular tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {['React Developer', 'Node.js', 'Data Analyst', 'UI/UX Designer', 'Python', 'Remote'].map(tag => (
              <button
                key={tag}
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/login')}
                style={{ borderRadius: 100, fontSize: '0.78rem' }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{
        padding: '40px 5%',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 32,
          maxWidth: 900, margin: '0 auto',
          textAlign: 'center',
        }}>
          {STATS.map(s => (
            <div key={s.label}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.2rem', fontWeight: 800,
                color: 'var(--accent)', lineHeight: 1,
                marginBottom: 6,
              }}>{s.value}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ padding: '80px 5%', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 10 }}>
            Browse by Category
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Explore opportunities across every industry
          </p>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 14,
        }}>
          {CATEGORIES.map(cat => (
            <div
              key={cat.name}
              className="card"
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}
              onClick={() => navigate('/login')}
            >
              <span style={{ fontSize: '1.6rem' }}>{cat.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{cat.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{cat.count} open roles</div>
              </div>
              <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.9rem' }}>→</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{
        padding: '80px 5%',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 10 }}>
              Everything you need
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Built for both job seekers and employers
            </p>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}>
            {FEATURES.map(f => (
              <div key={f.title} className="card" style={{ padding: '28px 24px' }}>
                <div style={{
                  width: 48, height: 48,
                  background: 'var(--accent-soft)',
                  border: '1px solid var(--border-accent)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', marginBottom: 16,
                }}>{f.icon}</div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8, color: 'var(--text-primary)' }}>{f.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOR EMPLOYERS ── */}
      <section style={{ padding: '80px 5%', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '52px 48px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 48,
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
            background: 'linear-gradient(90deg, var(--accent), var(--teal))',
          }} />
          <div>
            <div style={{
              display: 'inline-block',
              background: 'var(--teal-soft)',
              border: '1px solid rgba(56,201,176,0.2)',
              borderRadius: 100, padding: '4px 14px',
              fontSize: '0.78rem', color: 'var(--teal)',
              marginBottom: 20,
            }}>For Employers</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: 16 }}>
              Hire the right talent, faster
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 28, fontSize: '0.95rem' }}>
              Post jobs, review applicants, shortlist candidates and send offers — all from one dashboard. No per-post charges.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={() => navigate('/login')}>Post a Job Free</button>
              <button className="btn btn-secondary" onClick={() => navigate('/login')}>Learn More</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { icon: '📢', text: 'Post unlimited job listings' },
              { icon: '👥', text: 'Browse qualified applicants instantly' },
              { icon: '✅', text: 'Shortlist, accept or reject with one click' },
              { icon: '📊', text: 'Track applicant pipeline in real time' },
            ].map(item => (
              <div key={item.text} style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '12px 16px',
                background: 'var(--bg-elevated)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                fontSize: '0.875rem', color: 'var(--text-secondary)',
              }}>
                <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        padding: '80px 5%',
        textAlign: 'center',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 14 }}>
          Ready to get started?
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: '0.95rem' }}>
          Join thousands of professionals finding their next role on JobBoard.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
            Create Free Account
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
            Browse Jobs
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        padding: '32px 5%',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div className="logo-mark" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="logo-icon">JB</div>
          <div className="logo-text">Job<span>Board</span></div>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} JobBoard · MCA Course Project · Built with React + Node.js + MongoDB
        </div>
      </footer>
    </div>
  );
}
