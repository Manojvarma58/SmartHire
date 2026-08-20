import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const INDUSTRIES = ['All', 'Technology', 'IT Services', 'E-commerce', 'Social Media', 'E-commerce & Cloud'];

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [industry, setIndustry] = useState('All');
  const [applying, setApplying] = useState(null);
  const [saving, setSaving] = useState(null);

  useEffect(() => { fetchCompanies(''); }, []);

  const fetchCompanies = async (q) => {
    setLoading(true);
    try {
      const res = await api.get('/api/search/companies', { params: { query: q } });
      setCompanies(res.data.companies || []);
    } catch { toast.error('Failed to load companies'); }
    finally { setLoading(false); }
  };

  const selectCompany = async (company) => {
    setSelected(company); setCompanyJobs([]);
    setJobsLoading(true);
    try {
      const res = await api.get(`/api/search/company/${company.name}/jobs`);
      setCompanyJobs(res.data.jobs || []);
    } catch { toast.error('Failed to load jobs'); }
    finally { setJobsLoading(false); }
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

  const saveJob = async (job) => {
    setSaving(job.jobKey);
    try {
      await api.post('/api/saved-jobs', {
        jobKey: job.jobKey, title: job.title, company: job.company,
        location: job.location, salary: job.salary, jobType: job.jobType,
        snippet: job.snippet, applyUrl: job.applyUrl,
      });
      toast.success('Job saved! ❤️');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(null); }
  };

  const filtered = companies.filter(c =>
    (industry === 'All' || c.industry === industry) &&
    (query === '' || c.name.toLowerCase().includes(query.toLowerCase()))
  );

  const ratingColor = (r) => r >= 4.2 ? '#22c55e' : r >= 3.8 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>Companies 🏢</h1>
        <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>Browse top companies and their open roles</p>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe', marginBottom: 20 }}>
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="🔍 Search companies..."
          style={{ width: '100%', padding: '11px 16px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
          onFocus={e => e.target.style.borderColor = '#667eea'}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          {INDUSTRIES.map(ind => (
            <button key={ind} onClick={() => setIndustry(ind)}
              style={{ padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all .15s',
                background: industry === ind ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#f3f4f6',
                color: industry === ind ? '#fff' : '#6b7280',
                boxShadow: industry === ind ? '0 4px 12px rgba(102,126,234,0.35)' : 'none' }}>
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr' : 'repeat(auto-fill,minmax(280px,1fr))', gap: 14, alignContent: 'start' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 48, gridColumn: '1/-1' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
              <div style={{ color: '#6b7280' }}>Loading companies...</div>
            </div>
          ) : filtered.map((c, i) => {
            const colors = ['#ede9fe','#dbeafe','#dcfce7','#fce7f3','#fef3c7','#e0f2fe'];
            const tcolors = ['#4338ca','#1e40af','#14532d','#9d174d','#92400e','#0369a1'];
            const ci = i % 6;
            const isSelected = selected?.name === c.name;
            return (
              <div key={c.name} onClick={() => selectCompany(c)}
                style={{ background: '#fff', borderRadius: 18, padding: 20, boxShadow: isSelected ? '0 8px 28px rgba(83,74,183,0.2)' : '0 2px 12px rgba(83,74,183,0.07)', border: isSelected ? '2px solid #667eea' : '1px solid #f3f4f6', cursor: 'pointer', transition: 'all .2s' }}
                onMouseOver={e => { if (!isSelected) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: colors[ci], color: tcolors[ci], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
                    {c.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#1e1b4b' }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{c.industry}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                  {[
                    { label: 'Size', value: c.size },
                    { label: 'HQ', value: c.headquarters?.split(',')[0] },
                    { label: 'Rating', value: `⭐ ${c.rating?.toFixed(1)}`, color: ratingColor(c.rating) },
                    { label: 'Open roles', value: `${c.openJobs} jobs`, color: '#4338ca' },
                  ].map(item => (
                    <div key={item.label} style={{ background: '#f9fafb', borderRadius: 10, padding: '8px 10px' }}>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>{item.label}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: item.color || '#1e1b4b' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
                <button style={{ width: '100%', padding: '9px', background: isSelected ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#ede9fe', color: isSelected ? '#fff' : '#4338ca', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all .2s' }}>
                  {isSelected ? '✅ Viewing jobs' : `View ${c.openJobs} open roles →`}
                </button>
              </div>
            );
          })}
        </div>

        {selected && (
          <div>
            <div style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 20px rgba(83,74,183,0.1)', border: '1px solid #ede9fe', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: '#ede9fe', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800 }}>
                  {selected.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#1e1b4b' }}>{selected.name}</div>
                  <div style={{ fontSize: 13, color: '#9ca3af' }}>{selected.industry} • {selected.headquarters}</div>
                </div>
                <button onClick={() => setSelected(null)}
                  style={{ marginLeft: 'auto', background: '#f3f4f6', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13, color: '#6b7280', fontWeight: 600 }}>
                  ✕ Close
                </button>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ background: '#ede9fe', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#4338ca' }}>⭐ {selected.rating?.toFixed(1)}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>Rating</div>
                </div>
                <div style={{ background: '#dcfce7', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#14532d' }}>{selected.openJobs}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>Open jobs</div>
                </div>
                <div style={{ background: '#dbeafe', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#1e40af' }}>{selected.size}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>Employees</div>
                </div>
              </div>
            </div>

            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 12 }}>Open positions at {selected.name}</div>

            {jobsLoading ? (
              <div style={{ textAlign: 'center', padding: 32 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>⏳</div>
                <div style={{ color: '#6b7280', fontSize: 13 }}>Loading jobs...</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {companyJobs.map(job => (
                  <div key={job.jobKey} style={{ background: '#fff', borderRadius: 14, padding: '14px 16px', boxShadow: '0 2px 12px rgba(83,74,183,0.07)', border: '1px solid #f3f4f6', transition: 'all .2s' }}
                    onMouseOver={e => e.currentTarget.style.borderColor = '#c4b5fd'}
                    onMouseOut={e => e.currentTarget.style.borderColor = '#f3f4f6'}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>{job.title}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          <span style={{ background: '#dcfce7', color: '#14532d', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>{job.salary}</span>
                          <span style={{ background: '#f3f4f6', color: '#374151', padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600 }}>{job.jobType}</span>
                          <span style={{ background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: 99, fontSize: 11 }}>{job.postedDate}</span>
                        </div>
                        <div style={{ fontSize: 12, color: '#9ca3af', lineHeight: 1.5 }}>{job.snippet}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                        <button onClick={() => applyJob(job)} disabled={applying === job.jobKey}
                          style={{ padding: '7px 14px', background: applying === job.jobKey ? '#9ca3af' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: applying === job.jobKey ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                          {applying === job.jobKey ? '⏳...' : '🚀 Apply'}
                        </button>
                        <button onClick={() => saveJob(job)} disabled={saving === job.jobKey}
                          style={{ padding: '7px 14px', background: '#fce7f3', color: '#9d174d', border: '1px solid #f9a8d4', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: saving === job.jobKey ? 'not-allowed' : 'pointer' }}>
                          {saving === job.jobKey ? '⏳...' : '❤️ Save'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}