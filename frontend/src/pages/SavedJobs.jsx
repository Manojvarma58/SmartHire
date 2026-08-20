import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function SavedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);

  useEffect(() => { fetchSaved(); }, []);

  const fetchSaved = async () => {
    try {
      const res = await api.get('/api/saved-jobs');
      setJobs(res.data);
    } catch { toast.error('Failed to load saved jobs'); }
    finally { setLoading(false); }
  };

  const unsave = async (jobKey) => {
    try {
      await api.delete(`/api/saved-jobs/${jobKey}`);
      setJobs(prev => prev.filter(j => j.jobKey !== jobKey));
      toast.success('Removed from saved');
    } catch { toast.error('Failed to remove'); }
  };

  const applyJob = async (job) => {
    setApplying(job.jobKey);
    try {
      await api.post('/api/jobs', {
        company: job.company, role: job.title,
        jobDescription: job.snippet, status: 'APPLIED'
      });
      toast.success('Applied! Added to your tracker 🎉');
    } catch { toast.error('Failed to apply'); }
    finally { setApplying(null); }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 64 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>⏳</div>
      <div style={{ color: '#6b7280' }}>Loading saved jobs...</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>Saved Jobs ❤️</h1>
        <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>{jobs.length} jobs saved</p>
      </div>

      {jobs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: 24, border: '2px dashed #e5e7eb' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>❤️</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#1e1b4b', marginBottom: 8 }}>No saved jobs yet</div>
          <div style={{ color: '#9ca3af', fontSize: 15, marginBottom: 24 }}>Browse jobs and save the ones you like</div>
          <a href="/search" style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', padding: '12px 28px', borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
            🔍 Find Jobs →
          </a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 16 }}>
          {jobs.map((job, i) => {
            const colors = ['#ede9fe','#dbeafe','#dcfce7','#fce7f3','#fef3c7','#e0f2fe'];
            const tcolors = ['#4338ca','#1e40af','#14532d','#9d174d','#92400e','#0369a1'];
            const ci = i % 6;
            return (
              <div key={job.id} style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 16px rgba(83,74,183,0.08)', border: '1px solid #f3f4f6', transition: 'all .2s' }}
                onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = '#c4b5fd'; }}
                onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#f3f4f6'; }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: colors[ci], color: tcolors[ci], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
                    {job.company?.substring(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#1e1b4b', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.title}</div>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>{job.company} • {job.location}</div>
                  </div>
                  <button onClick={() => unsave(job.jobKey)}
                    style={{ background: '#fee2e2', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', fontSize: 14, color: '#dc2626', flexShrink: 0 }}
                    title="Remove from saved">
                    🗑️
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                  {job.salary && <span style={{ background: '#dcfce7', color: '#14532d', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700 }}>{job.salary}</span>}
                  {job.jobType && <span style={{ background: '#f3f4f6', color: '#374151', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600 }}>{job.jobType}</span>}
                  <span style={{ background: '#fef3c7', color: '#92400e', padding: '3px 10px', borderRadius: 99, fontSize: 12 }}>
                    Saved {job.savedAt ? new Date(job.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'recently'}
                  </span>
                </div>

                {job.snippet && (
                  <div style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {job.snippet}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button onClick={() => applyJob(job)} disabled={applying === job.jobKey}
                    style={{ padding: '10px', background: applying === job.jobKey ? '#9ca3af' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: applying === job.jobKey ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(102,126,234,0.3)' }}>
                    {applying === job.jobKey ? '⏳...' : '🚀 Apply Now'}
                  </button>
                  {job.applyUrl && (
                    <a href={job.applyUrl} target="_blank" rel="noreferrer"
                      style={{ padding: '10px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', textAlign: 'center', textDecoration: 'none', display: 'block' }}>
                      View Job ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}