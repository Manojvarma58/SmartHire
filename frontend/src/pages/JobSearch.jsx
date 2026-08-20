import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Remote', 'Contract'];

export default function JobSearch() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('India');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [filter, setFilter] = useState('All');
  const [matchResult, setMatchResult] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [coverLoading, setCoverLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);

  const search = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setSearched(true); setSelectedJob(null);
    setMatchResult(null); setCoverLetter('');
    try {
      const res = await api.get('/api/search/jobs', {
        params: { query, location, limit: 12 }
      });
      setJobs(res.data.jobs || []);
    } catch {
      toast.error('Search failed. Please try again.');
    } finally { setLoading(false); }
  };

  const checkMatch = async (job) => {
    setMatchLoading(true); setMatchResult(null);
    try {
      const res = await api.post('/api/search/match-preview', {
        jobDescription: job.snippet + ' Skills: ' + (job.skills || []).join(', ')
      });
      setMatchResult(res.data);
    } catch {
      toast.error('Please upload a resume first!');
    } finally { setMatchLoading(false); }
  };

  const generateCover = async (job) => {
    setCoverLoading(true); setCoverLetter('');
    try {
      const res = await api.post('/api/search/cover-letter', {
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.snippet + ' Required skills: ' + (job.skills || []).join(', '),
      });
      setCoverLetter(res.data.coverLetter);
    } catch {
      toast.error('Failed to generate cover letter');
    } finally { setCoverLoading(false); }
  };

  const saveJob = async (job) => {
    setSaving(true);
    try {
      await api.post('/api/saved-jobs', {
        jobKey: job.jobKey, title: job.title, company: job.company,
        location: job.location, salary: job.salary, jobType: job.jobType,
        snippet: job.snippet, applyUrl: job.applyUrl,
      });
      toast.success('Job saved!');
    } catch { toast.error('Failed to save job'); }
    finally { setSaving(false); }
  };

  const applyJob = async (job) => {
    setApplying(true);
    try {
      await api.post('/api/jobs', {
        company: job.company, role: job.title,
        jobDescription: job.snippet + ' Skills: ' + (job.skills || []).join(', '),
        status: 'APPLIED'
      });
      toast.success('Applied! Added to your tracker 🎉');
    } catch { toast.error('Failed to apply'); }
    finally { setApplying(false); }
  };

  const filtered = filter === 'All' ? jobs : jobs.filter(j => j.jobType === filter);
  const scoreColor = matchResult ? (matchResult.score >= 80 ? '#22c55e' : matchResult.score >= 60 ? '#f59e0b' : '#ef4444') : '#534AB7';

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>Find Jobs 🔍</h1>
        <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>Search thousands of jobs and apply instantly</p>
      </div>

      <form onSubmit={search} style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 20px rgba(83,74,183,0.1)', border: '1px solid #ede9fe', marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Job title or keyword</label>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="e.g. Java Developer, React, Data Analyst..."
              style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Location</label>
            <input value={location} onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Bangalore, Mumbai, Remote..."
              style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" disabled={loading}
              style={{ padding: '11px 28px', background: loading ? '#9ca3af' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(102,126,234,0.4)', whiteSpace: 'nowrap' }}>
              {loading ? '⏳ Searching...' : '🔍 Search Jobs'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          {['Java Developer', 'React Developer', 'Python Engineer', 'Data Analyst', 'DevOps', 'Full Stack'].map(s => (
            <button key={s} type="button" onClick={() => { setQuery(s); }}
              style={{ padding: '5px 12px', borderRadius: 99, fontSize: 12, border: '1px solid #e5e7eb', background: query === s ? '#ede9fe' : '#f9fafb', color: query === s ? '#4338ca' : '#6b7280', cursor: 'pointer', fontWeight: query === s ? 700 : 400 }}>
              {s}
            </button>
          ))}
        </div>
      </form>

      {searched && !loading && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: '#6b7280', marginRight: 4 }}>{filtered.length} jobs found</span>
          {JOB_TYPES.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              style={{ padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all .15s',
                background: filter === t ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#f3f4f6',
                color: filter === t ? '#fff' : '#6b7280',
                boxShadow: filter === t ? '0 4px 12px rgba(102,126,234,0.35)' : 'none' }}>
              {t}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: selectedJob ? '1fr 1fr' : '1fr', gap: 16 }}>
        <div>
          {loading && (
            <div style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
              <div style={{ color: '#6b7280' }}>Searching jobs...</div>
            </div>
          )}

          {!loading && searched && filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 48, background: '#fff', borderRadius: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>😕</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#1e1b4b' }}>No jobs found</div>
              <div style={{ color: '#9ca3af', marginTop: 4 }}>Try different keywords</div>
            </div>
          )}

          {!loading && !searched && (
            <div style={{ textAlign: 'center', padding: 64, background: '#fff', borderRadius: 20, border: '2px dashed #e5e7eb' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#1e1b4b', marginBottom: 8 }}>Search for your dream job</div>
              <div style={{ color: '#9ca3af', fontSize: 14 }}>Enter a job title or keyword above to get started</div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((job, i) => {
              const colors = ['#ede9fe','#dbeafe','#dcfce7','#fce7f3','#fef3c7','#e0f2fe'];
              const tcolors = ['#4338ca','#1e40af','#14532d','#9d174d','#92400e','#0369a1'];
              const ci = i % 6;
              const isSelected = selectedJob?.jobKey === job.jobKey;
              return (
                <div key={job.jobKey} onClick={() => { setSelectedJob(job); setMatchResult(null); setCoverLetter(''); }}
                  style={{ background: '#fff', borderRadius: 16, padding: '14px 18px', display: 'flex', alignItems: 'flex-start', gap: 14, boxShadow: isSelected ? '0 8px 28px rgba(83,74,183,0.2)' : '0 2px 12px rgba(83,74,183,0.07)', border: isSelected ? '2px solid #667eea' : '1px solid #f3f4f6', cursor: 'pointer', transition: 'all .2s' }}
                  onMouseOver={e => { if (!isSelected) e.currentTarget.style.borderColor = '#c4b5fd'; }}
                  onMouseOut={e => { if (!isSelected) e.currentTarget.style.borderColor = '#f3f4f6'; }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: colors[ci], color: tcolors[ci], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, flexShrink: 0 }}>
                    {job.company.substring(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 2 }}>{job.title}</div>
                    <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 6 }}>{job.company} • {job.location}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ background: '#f3f4f6', color: '#374151', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>{job.jobType}</span>
                      <span style={{ background: '#dcfce7', color: '#14532d', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>{job.salary}</span>
                      <span style={{ background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: 99, fontSize: 11 }}>{job.postedDate}</span>
                      {job.isRemote && <span style={{ background: '#ede9fe', color: '#4338ca', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>Remote</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>⭐ {job.rating?.toFixed(1)}</span>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>{job.applicants} applied</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {selectedJob && (
          <div style={{ position: 'sticky', top: 20, height: 'fit-content' }}>
            <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 8px 32px rgba(83,74,183,0.12)', border: '1px solid #ede9fe' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 20 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: '#ede9fe', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, flexShrink: 0 }}>
                  {selectedJob.company.substring(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: '#1e1b4b' }}>{selectedJob.title}</div>
                  <div style={{ fontSize: 14, color: '#6b7280', marginTop: 2 }}>{selectedJob.company} • {selectedJob.location}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    <span style={{ background: '#dcfce7', color: '#14532d', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700 }}>{selectedJob.salary}</span>
                    <span style={{ background: '#f3f4f6', color: '#374151', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600 }}>{selectedJob.jobType}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                <button onClick={() => applyJob(selectedJob)} disabled={applying}
                  style={{ padding: '11px', background: applying ? '#9ca3af' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: applying ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(102,126,234,0.4)' }}>
                  {applying ? '⏳ Applying...' : '🚀 One-Click Apply'}
                </button>
                <button onClick={() => saveJob(selectedJob)} disabled={saving}
                  style={{ padding: '11px', background: '#fce7f3', color: '#9d174d', border: '1px solid #f9a8d4', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer' }}>
                  {saving ? '⏳...' : '❤️ Save Job'}
                </button>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 8 }}>📋 Job description</div>
                <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.7, background: '#f9fafb', borderRadius: 12, padding: 14 }}>
                  {selectedJob.snippet}
                </div>
              </div>

              {selectedJob.skills?.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 8 }}>🛠️ Required skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedJob.skills.map(s => (
                      <span key={s} style={{ background: '#ede9fe', color: '#4338ca', padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600 }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                <button onClick={() => checkMatch(selectedJob)} disabled={matchLoading}
                  style={{ padding: '10px', background: matchLoading ? '#f3f4f6' : '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: matchLoading ? 'not-allowed' : 'pointer' }}>
                  {matchLoading ? '⏳ Checking...' : '🤖 Check AI Match'}
                </button>
                <button onClick={() => generateCover(selectedJob)} disabled={coverLoading}
                  style={{ padding: '10px', background: coverLoading ? '#f3f4f6' : '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc', borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: coverLoading ? 'not-allowed' : 'pointer' }}>
                  {coverLoading ? '⏳ Writing...' : '✍️ Cover Letter'}
                </button>
              </div>

              {matchResult && (
                <div style={{ borderRadius: 14, padding: 16, marginBottom: 16, background: matchResult.score >= 80 ? '#dcfce7' : matchResult.score >= 60 ? '#fef3c7' : '#fee2e2', border: `1px solid ${scoreColor}40` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <div style={{ fontSize: 32, fontWeight: 800, color: scoreColor }}>{matchResult.score}%</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b' }}>AI Match Score</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {matchResult.score >= 80 ? '🔥 Strong match!' : matchResult.score >= 60 ? '👍 Good match' : '⚠️ Low match'}
                      </div>
                    </div>
                  </div>
                  <div style={{ height: 6, background: 'rgba(0,0,0,0.1)', borderRadius: 99, overflow: 'hidden', marginBottom: 10 }}>
                    <div style={{ height: '100%', width: `${matchResult.score}%`, background: scoreColor, borderRadius: 99, transition: 'width 1s' }} />
                  </div>
                  {matchResult.missing_skills?.length > 0 && (
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                      Missing: {matchResult.missing_skills.map(s => (
                        <span key={s} style={{ background: '#fee2e2', color: '#7f1d1d', padding: '1px 6px', borderRadius: 99, fontSize: 11, marginLeft: 4, fontWeight: 600 }}>{s}</span>
                      ))}
                    </div>
                  )}
                  {matchResult.matching_skills?.length > 0 && (
                    <div style={{ fontSize: 12, color: '#6b7280' }}>
                      Matching: {matchResult.matching_skills.map(s => (
                        <span key={s} style={{ background: '#dcfce7', color: '#14532d', padding: '1px 6px', borderRadius: 99, fontSize: 11, marginLeft: 4, fontWeight: 600 }}>{s}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {coverLetter && (
                <div style={{ borderRadius: 14, padding: 16, background: '#f0f9ff', border: '1px solid #bae6fd' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0369a1' }}>✍️ AI Cover Letter</div>
                    <button onClick={() => { navigator.clipboard.writeText(coverLetter); toast.success('Copied!'); }}
                      style={{ padding: '4px 10px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                      Copy
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-line', maxHeight: 200, overflowY: 'auto' }}>
                    {coverLetter}
                  </div>
                </div>
              )}

              <a href={selectedJob.applyUrl} target="_blank" rel="noreferrer"
                style={{ display: 'block', textAlign: 'center', marginTop: 14, color: '#534AB7', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                View on company website ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}