import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';

const strengthItems = [
  { label: 'Contact information', key: 'contact' },
  { label: 'Work experience', key: 'experience' },
  { label: 'Skills section', key: 'skills' },
  { label: 'Education', key: 'education' },
  { label: 'Keywords & ATS', key: 'keywords' },
];

const tips = [
  { icon: '📏', title: 'Keep it 1-2 pages', desc: 'Recruiters spend 6 seconds on a resume', color: '#667eea' },
  { icon: '🎯', title: 'Use keywords', desc: 'Match keywords from the job description', color: '#f5576c' },
  { icon: '📊', title: 'Quantify results', desc: 'Use numbers and metrics wherever possible', color: '#43e97b' },
  { icon: '🤖', title: 'Beat ATS systems', desc: 'Use standard section headings and formats', color: '#f093fb' },
];

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const [strength] = useState({ contact: 100, experience: 88, skills: 55, education: 90, keywords: 42 });
  const fileRef = useRef();

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    try { const res = await api.get('/api/resume/list'); setResumes(res.data); }
    catch (err) { console.error(err); }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setMessage('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post('/api/resume/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMessage('success');
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      fetchResumes();
    } catch {
      setMessage('error');
    } finally { setLoading(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const overallStrength = Math.round(Object.values(strength).reduce((a, b) => a + b, 0) / Object.keys(strength).length);
  const strengthColor = overallStrength >= 80 ? '#22c55e' : overallStrength >= 60 ? '#f59e0b' : '#ef4444';
  const strengthBg = overallStrength >= 80 ? 'linear-gradient(135deg,#43e97b,#38f9d7)' : overallStrength >= 60 ? 'linear-gradient(135deg,#f093fb,#f5576c)' : 'linear-gradient(135deg,#f5576c,#f093fb)';
  const strengthLabel = overallStrength >= 80 ? 'Strong 💪' : overallStrength >= 60 ? 'Good 👍' : 'Needs work ⚠️';

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>Resume manager 📄</h1>
        <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>Upload and manage your resumes for AI matching</p>
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? '#667eea' : file ? '#22c55e' : '#c4b5fd'}`,
          borderRadius: 24, padding: '48px 32px', textAlign: 'center', cursor: 'pointer',
          background: dragging ? '#ede9fe' : file ? '#f0fdf4' : '#fafaf9',
          transition: 'all .2s', marginBottom: 20
        }}>
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" style={{ display: 'none' }}
          onChange={e => setFile(e.target.files[0])} />
        <div style={{ fontSize: 52, marginBottom: 14 }}>{file ? '✅' : dragging ? '📂' : '☁️'}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#1e1b4b', marginBottom: 6 }}>
          {file ? file.name : 'Drop your resume here'}
        </div>
        <div style={{ fontSize: 14, color: '#9ca3af', marginBottom: 20 }}>
          {file ? `${(file.size / 1024).toFixed(1)} KB — ready to upload` : 'PDF, DOCX or TXT — max 10 MB'}
        </div>
        {!file ? (
          <button onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
            style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
            📁 Choose file
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={e => { e.stopPropagation(); setFile(null); }}
              style={{ padding: '10px 20px', border: '2px solid #e5e7eb', borderRadius: 12, background: '#fff', fontSize: 14, cursor: 'pointer', fontWeight: 600, color: '#6b7280' }}>
              ✕ Clear
            </button>
            <button onClick={e => { e.stopPropagation(); handleUpload(); }} disabled={loading}
              style={{ background: loading ? '#9ca3af' : 'linear-gradient(135deg,#43e97b,#38f9d7)', color: loading ? '#fff' : '#14532d', border: 'none', padding: '10px 28px', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(67,233,123,0.4)' }}>
              {loading ? '⏳ Uploading...' : '🚀 Upload resume'}
            </button>
          </div>
        )}
      </div>

      {message === 'success' && (
        <div style={{ background: 'linear-gradient(135deg,#43e97b,#38f9d7)', borderRadius: 14, padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: 24 }}>🎉</div>
          <div>
            <div style={{ fontWeight: 700, color: '#14532d', fontSize: 15 }}>Resume uploaded successfully!</div>
            <div style={{ color: '#166534', fontSize: 13 }}>Your resume is now ready for AI match scoring</div>
          </div>
        </div>
      )}

      {message === 'error' && (
        <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 14, padding: '14px 20px', marginBottom: 20, color: '#dc2626', fontSize: 14, fontWeight: 600 }}>
          ❌ Upload failed. Please try again.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 18 }}>📂 Your resumes</div>
          {resumes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: '#9ca3af' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
              <div style={{ fontSize: 14 }}>No resumes uploaded yet</div>
            </div>
          ) : (
            resumes.map((r, i) => (
              <div key={r.id || i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, border: '1px solid #f3f4f6', marginBottom: 10, background: i === 0 ? '#f0fdf4' : '#fff', transition: 'all .15s' }}
                onMouseOver={e => e.currentTarget.style.borderColor = '#c4b5fd'}
                onMouseOut={e => e.currentTarget.style.borderColor = i === 0 ? '#f3f4f6' : '#f3f4f6'}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: r.fileName?.endsWith('.pdf') ? '#fce7f3' : '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  {r.fileName?.endsWith('.pdf') ? '📕' : r.fileName?.endsWith('.docx') ? '📘' : '📄'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.fileName}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                    {r.uploadedAt ? new Date(r.uploadedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recently uploaded'}
                  </div>
                </div>
                {i === 0 && (
                  <span style={{ background: '#dcfce7', color: '#14532d', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, whiteSpace: 'nowrap' }}>
                    ✅ Active
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b' }}>💪 Resume strength</div>
            <div style={{ background: strengthBg, color: '#fff', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 99 }}>
              {strengthLabel}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke={strengthColor} strokeWidth="8"
                  strokeDasharray={`${Math.round(264 * overallStrength / 100)} 264`}
                  strokeLinecap="round" transform="rotate(-90 50 50)" />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1e1b4b' }}>{overallStrength}%</div>
              </div>
            </div>
          </div>

          {strengthItems.map(item => {
            const val = strength[item.key];
            const col = val >= 80 ? '#22c55e' : val >= 60 ? '#f59e0b' : '#ef4444';
            return (
              <div key={item.key} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                  <span style={{ fontWeight: 500 }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: col }}>{val}%</span>
                </div>
                <div style={{ height: 6, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${val}%`, background: col, borderRadius: 99, transition: 'width .8s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 18 }}>💡 Resume tips</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
          {tips.map(t => (
            <div key={t.title} style={{ borderRadius: 16, padding: '18px 14px', textAlign: 'center', background: t.color + '12', border: `1px solid ${t.color}30`, transition: 'transform .15s', cursor: 'default' }}
              onMouseOver={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{t.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>{t.title}</div>
              <div style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.4 }}>{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}