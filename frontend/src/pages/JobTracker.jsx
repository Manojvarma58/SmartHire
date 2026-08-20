import { useState, useEffect } from 'react';
import api from '../api/axios';

const STATUS_OPTIONS = ['SAVED', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];

const STATUS_STYLES = {
  SAVED:     { bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' },
  APPLIED:   { bg: '#dbeafe', color: '#1e40af', dot: '#3b82f6' },
  INTERVIEW: { bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
  OFFER:     { bg: '#dcfce7', color: '#14532d', dot: '#22c55e' },
  REJECTED:  { bg: '#fee2e2', color: '#7f1d1d', dot: '#ef4444' },
};

const LOGO_COLORS = [
  { bg: '#ede9fe', color: '#4338ca' },
  { bg: '#dbeafe', color: '#1e40af' },
  { bg: '#dcfce7', color: '#14532d' },
  { bg: '#fce7f3', color: '#9d174d' },
  { bg: '#fef3c7', color: '#92400e' },
  { bg: '#e0f2fe', color: '#0369a1' },
];

export default function JobTracker() {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [matchLoading, setMatchLoading] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [form, setForm] = useState({ company: '', role: '', jobDescription: '', status: 'SAVED' });

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try { const res = await api.get('/api/jobs'); setJobs(res.data); }
    catch (err) { console.error(err); }
  };

  const handleSubmit = async () => {
    if (!form.company || !form.role) return;
    try {
      if (editJob) await api.put(`/api/jobs/${editJob.id}`, form);
      else await api.post('/api/jobs', form);
      setForm({ company: '', role: '', jobDescription: '', status: 'SAVED' });
      setShowForm(false); setEditJob(null); fetchJobs();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    try { await api.delete(`/api/jobs/${id}`); fetchJobs(); }
    catch (err) { console.error(err); }
  };

  const handleMatch = async (id) => {
    setMatchLoading(id); setMatchResult(null);
    try {
      const res = await api.post(`/api/jobs/${id}/match`);
      setMatchResult({ ...res.data, jobId: id });
    } catch (err) {
      alert(err.response?.data?.error || 'Please upload a resume first!');
    } finally { setMatchLoading(null); }
  };

  const startEdit = (job) => {
    setEditJob(job);
    setForm({ company: job.company, role: job.role, jobDescription: job.jobDescription || '', status: job.status });
    setShowForm(true);
  };

  const filtered = filter === 'ALL' ? jobs : jobs.filter(j => j.status === filter);
  const score = matchResult?.score ?? 0;
  const scoreColor = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  const scoreBg = score >= 80 ? 'linear-gradient(135deg,#43e97b,#38f9d7)' : score >= 60 ? 'linear-gradient(135deg,#f093fb,#f5576c)' : 'linear-gradient(135deg,#f5576c,#f093fb)';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>Job tracker 💼</h1>
          <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>{jobs.length} applications tracked</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditJob(null); setForm({ company: '', role: '', jobDescription: '', status: 'SAVED' }); }}
          style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 15px rgba(102,126,234,0.4)', display: 'flex', alignItems: 'center', gap: 8 }}>
          ➕ Add job
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: '0 8px 32px rgba(83,74,183,0.12)', border: '1px solid #ede9fe' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#1e1b4b', marginBottom: 18 }}>
            {editJob ? '✏️ Edit application' : '✨ New application'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            {[{ key: 'company', ph: 'Company name e.g. Google', label: 'Company *' }, { key: 'role', ph: 'Role e.g. Software Engineer', label: 'Role *' }].map(f => (
              <div key={f.key}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.ph}
                  style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Job description (paste for AI matching) 🤖</label>
            <textarea value={form.jobDescription} onChange={e => setForm({ ...form, jobDescription: e.target.value })}
              placeholder="Paste the full job description here to get an AI match score..."
              style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box', minHeight: 100, resize: 'vertical', fontFamily: 'inherit', transition: 'border .2s' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                style={{ padding: '9px 14px', border: '2px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', background: '#fff' }}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }} />
            <button onClick={() => { setShowForm(false); setEditJob(null); }}
              style={{ padding: '10px 20px', border: '2px solid #e5e7eb', borderRadius: 10, background: '#fff', fontSize: 14, cursor: 'pointer', fontWeight: 600, color: '#6b7280' }}>
              Cancel
            </button>
            <button onClick={handleSubmit}
              style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(102,126,234,0.4)' }}>
              {editJob ? '✅ Update' : '💾 Save'}
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['ALL', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{ padding: '6px 16px', borderRadius: 99, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none', transition: 'all .15s',
              background: filter === s ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#f3f4f6',
              color: filter === s ? '#fff' : '#6b7280',
              boxShadow: filter === s ? '0 4px 12px rgba(102,126,234,0.35)' : 'none' }}>
            {s === 'ALL' ? '🌐 All' : s}
          </button>
        ))}
      </div>

      {matchResult && (
        <div style={{ borderRadius: 20, padding: 24, marginBottom: 20, background: scoreBg, boxShadow: `0 8px 32px ${scoreColor}40` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>🤖 AI Match Result</div>
            <button onClick={() => setMatchResult(null)} style={{ background: 'rgba(255,255,255,0.25)', border: 'none', color: '#fff', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>✕ Close</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 56, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{score}%</div>
            <div style={{ flex: 1 }}>
              <div style={{ height: 10, background: 'rgba(255,255,255,0.3)', borderRadius: 99, overflow: 'hidden', marginBottom: 8 }}>
                <div style={{ height: '100%', width: `${score}%`, background: '#fff', borderRadius: 99, transition: 'width 1s ease' }} />
              </div>
              <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13 }}>
                {score >= 80 ? '🔥 Strong match! Great fit for this role.' : score >= 60 ? '👍 Good match. Some improvements possible.' : '⚠️ Low match. Consider tailoring your resume.'}
              </div>
            </div>
          </div>
          {matchResult.missing_skills?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Missing skills:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {matchResult.missing_skills.map(s => (
                  <span key={s} style={{ background: 'rgba(255,255,255,0.25)', color: '#fff', padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 600 }}>{s}</span>
                ))}
              </div>
            </div>
          )}
          {matchResult.suggestions && (
            <div>
              <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Suggestions:</div>
              {(Array.isArray(matchResult.suggestions) ? matchResult.suggestions : [matchResult.suggestions]).map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, color: 'rgba(255,255,255,0.9)', fontSize: 13, marginBottom: 6 }}>
                  <span>→</span><span>{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px', background: '#fff', borderRadius: 20, border: '2px dashed #e5e7eb' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1e1b4b', marginBottom: 8 }}>No applications yet</div>
          <div style={{ color: '#9ca3af', fontSize: 14, marginBottom: 20 }}>Start tracking your job applications</div>
          <button onClick={() => setShowForm(true)}
            style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
            ➕ Add your first job
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((job, i) => {
            const lc = LOGO_COLORS[i % LOGO_COLORS.length];
            const ss = STATUS_STYLES[job.status];
            return (
              <div key={job.id} style={{ background: '#fff', borderRadius: 18, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 12px rgba(83,74,183,0.07)', border: '1px solid #f3f4f6', transition: 'all .2s', cursor: 'default' }}
                onMouseOver={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(83,74,183,0.15)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                onMouseOut={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(83,74,183,0.07)'; e.currentTarget.style.transform = 'translateX(0)'; }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: lc.bg, color: lc.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
                  {job.company.substring(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#1e1b4b' }}>{job.role}</div>
                  <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 2 }}>{job.company}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                    <span style={{ background: ss.bg, color: ss.color, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: ss.dot, display: 'inline-block' }} />
                      {job.status}
                    </span>
                    {job.matchScore && (
                      <span style={{ background: '#ede9fe', color: '#4338ca', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700 }}>
                        🎯 {job.matchScore}% match
                      </span>
                    )}
                    <span style={{ fontSize: 12, color: '#d1d5db' }}>{job.appliedDate}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {job.matchScore ? (
                    <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                      <svg width="48" height="48" viewBox="0 0 48 48">
                        <circle cx="24" cy="24" r="20" fill="none" stroke="#f3f4f6" strokeWidth="4" />
                        <circle cx="24" cy="24" r="20" fill="none" stroke={job.matchScore >= 80 ? '#22c55e' : job.matchScore >= 60 ? '#f59e0b' : '#ef4444'}
                          strokeWidth="4" strokeDasharray={`${Math.round(125.6 * job.matchScore / 100)} 125.6`}
                          strokeLinecap="round" transform="rotate(-90 24 24)" />
                      </svg>
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontSize: 10, fontWeight: 700, color: '#1e1b4b' }}>{job.matchScore}%</div>
                    </div>
                  ) : (
                    <button onClick={() => handleMatch(job.id)} disabled={matchLoading === job.id}
                      style={{ padding: '7px 14px', background: matchLoading === job.id ? '#f3f4f6' : 'linear-gradient(135deg,#f093fb,#f5576c)', color: matchLoading === job.id ? '#9ca3af' : '#fff', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: matchLoading === job.id ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                      {matchLoading === job.id ? '⏳...' : '🤖 Match'}
                    </button>
                  )}
                  <button onClick={() => startEdit(job)}
                    style={{ padding: '8px 12px', background: '#ede9fe', color: '#4338ca', border: 'none', borderRadius: 10, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>✏️</button>
                  <button onClick={() => handleDelete(job.id)}
                    style={{ padding: '8px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 10, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>🗑️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}