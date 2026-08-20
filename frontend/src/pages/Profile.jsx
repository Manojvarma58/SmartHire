import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const EXPERIENCE_OPTIONS = ['0-1 years', '1-2 years', '2-4 years', '4-6 years', '6-10 years', '10+ years'];

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    phone: '', location: '', title: '', experienceYears: '',
    linkedinUrl: '', githubUrl: '', portfolioUrl: '',
    summary: '', skills: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/api/profile');
      setProfile(prev => ({ ...prev, ...res.data }));
    } catch { } finally { setLoading(false); }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.put('/api/profile', profile);
      toast.success('Profile saved! ✅');
    } catch { toast.error('Failed to save profile'); }
    finally { setSaving(false); }
  };

  const tabs = [
    { key: 'basic', label: '👤 Basic info' },
    { key: 'links', label: '🔗 Links' },
    { key: 'skills', label: '🛠️ Skills' },
  ];

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 64 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>⏳</div>
      <div style={{ color: '#6b7280' }}>Loading profile...</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>My Profile 👤</h1>
        <p style={{ color: '#9ca3af', marginTop: 4, fontSize: 14 }}>Complete your profile for better job matching</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>

        <div>
          <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe', textAlign: 'center', marginBottom: 16 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, margin: '0 auto 16px' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#1e1b4b' }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>{user?.email}</div>
            {profile.title && (
              <div style={{ background: '#ede9fe', color: '#4338ca', padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 700, display: 'inline-block', marginTop: 10 }}>
                {profile.title}
              </div>
            )}
            {profile.location && (
              <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 8 }}>📍 {profile.location}</div>
            )}
            {profile.experienceYears && (
              <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>💼 {profile.experienceYears} experience</div>
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: 20, padding: 20, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 14 }}>📊 Profile completion</div>
            {[
              { label: 'Basic info', done: !!(profile.title && profile.location) },
              { label: 'Contact details', done: !!profile.phone },
              { label: 'Skills added', done: !!profile.skills },
              { label: 'Summary written', done: !!profile.summary },
              { label: 'Links added', done: !!(profile.linkedinUrl || profile.githubUrl) },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: item.done ? '#dcfce7' : '#f3f4f6', color: item.done ? '#14532d' : '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                  {item.done ? '✓' : '·'}
                </div>
                <div style={{ fontSize: 13, color: item.done ? '#1e1b4b' : '#9ca3af', fontWeight: item.done ? 600 : 400 }}>{item.label}</div>
              </div>
            ))}
            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 6 }}>
                <span>Profile strength</span>
                <span style={{ fontWeight: 700, color: '#4338ca' }}>
                  {Math.round(([profile.title && profile.location, profile.phone, profile.skills, profile.summary, profile.linkedinUrl || profile.githubUrl].filter(Boolean).length / 5) * 100)}%
                </span>
              </div>
              <div style={{ height: 6, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(135deg,#667eea,#764ba2)', transition: 'width .8s ease', width: `${Math.round(([profile.title && profile.location, profile.phone, profile.skills, profile.summary, profile.linkedinUrl || profile.githubUrl].filter(Boolean).length / 5) * 100)}%` }} />
              </div>
            </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', borderRadius: 20, padding: 20, color: '#fff' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>💡 Pro tips</div>
            {['Complete your profile for better AI matching', 'Add LinkedIn to let recruiters find you', 'List all skills for higher match scores'].map(t => (
              <div key={t} style={{ display: 'flex', gap: 8, fontSize: 12, marginBottom: 8, color: 'rgba(255,255,255,0.9)', lineHeight: 1.5 }}>
                <span style={{ flexShrink: 0 }}>→</span>{t}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ background: '#fff', borderRadius: 20, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe', overflow: 'hidden' }}>
            <div style={{ display: 'flex', borderBottom: '1px solid #f3f4f6' }}>
              {tabs.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  style={{ flex: 1, padding: '14px', border: 'none', background: activeTab === tab.key ? '#ede9fe' : '#fff', color: activeTab === tab.key ? '#4338ca' : '#6b7280', fontWeight: activeTab === tab.key ? 700 : 400, fontSize: 13, cursor: 'pointer', transition: 'all .15s', borderBottom: activeTab === tab.key ? '2px solid #667eea' : '2px solid transparent' }}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ padding: 24 }}>
              {activeTab === 'basic' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    {[
                      { key: 'title', label: 'Job title / Role', ph: 'e.g. Full Stack Developer' },
                      { key: 'location', label: 'Location', ph: 'e.g. Bangalore, India' },
                      { key: 'phone', label: 'Phone number', ph: 'e.g. +91 9876543210' },
                    ].map(f => (
                      <div key={f.key} style={{ gridColumn: f.key === 'phone' ? '1/-1' : undefined }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>{f.label}</label>
                        <input value={profile[f.key] || ''} onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                          placeholder={f.ph}
                          style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
                          onFocus={e => e.target.style.borderColor = '#667eea'}
                          onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                      </div>
                    ))}
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Years of experience</label>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {EXPERIENCE_OPTIONS.map(opt => (
                        <button key={opt} onClick={() => setProfile(p => ({ ...p, experienceYears: opt }))}
                          style={{ padding: '7px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all .15s',
                            background: profile.experienceYears === opt ? 'linear-gradient(135deg,#667eea,#764ba2)' : '#f3f4f6',
                            color: profile.experienceYears === opt ? '#fff' : '#6b7280',
                            boxShadow: profile.experienceYears === opt ? '0 4px 12px rgba(102,126,234,0.35)' : 'none' }}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Professional summary</label>
                    <textarea value={profile.summary || ''} onChange={e => setProfile(p => ({ ...p, summary: e.target.value }))}
                      placeholder="Write a brief summary about yourself, your experience and what you're looking for..."
                      style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', minHeight: 120, resize: 'vertical', fontFamily: 'inherit', transition: 'border .2s' }}
                      onFocus={e => e.target.style.borderColor = '#667eea'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>
                </div>
              )}

              {activeTab === 'links' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { key: 'linkedinUrl', label: '🔗 LinkedIn URL', ph: 'https://linkedin.com/in/yourname' },
                    { key: 'githubUrl', label: '🐙 GitHub URL', ph: 'https://github.com/yourname' },
                    { key: 'portfolioUrl', label: '🌐 Portfolio / Website', ph: 'https://yourportfolio.com' },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>{f.label}</label>
                      <input value={profile[f.key] || ''} onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                        placeholder={f.ph} type="url"
                        style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
                        onFocus={e => e.target.style.borderColor = '#667eea'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </div>
                  ))}
                  <div style={{ background: '#f0f9ff', borderRadius: 14, padding: 16, border: '1px solid #bae6fd' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0369a1', marginBottom: 6 }}>💡 Why add links?</div>
                    <div style={{ fontSize: 13, color: '#0369a1', lineHeight: 1.6 }}>
                      Adding your LinkedIn and GitHub helps recruiters verify your experience and increases your chances of getting noticed by 3x.
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'skills' && (
                <div>
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>Your skills (comma separated)</label>
                    <textarea value={profile.skills || ''} onChange={e => setProfile(p => ({ ...p, skills: e.target.value }))}
                      placeholder="e.g. Java, Spring Boot, React, PostgreSQL, Docker, AWS, Python..."
                      style={{ width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', minHeight: 100, resize: 'vertical', fontFamily: 'inherit', transition: 'border .2s' }}
                      onFocus={e => e.target.style.borderColor = '#667eea'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                  </div>

                  {profile.skills && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 10 }}>Preview</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {profile.skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
                          <span key={skill} style={{ background: '#ede9fe', color: '#4338ca', padding: '5px 12px', borderRadius: 99, fontSize: 13, fontWeight: 600 }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ background: '#f9fafb', borderRadius: 14, padding: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1e1b4b', marginBottom: 10 }}>💡 Suggested skills by role</div>
                    {[
                      { role: 'Full Stack', skills: 'React, Node.js, PostgreSQL, Docker, REST APIs' },
                      { role: 'Java Backend', skills: 'Java, Spring Boot, Microservices, PostgreSQL, Maven' },
                      { role: 'Data Science', skills: 'Python, Pandas, SQL, Machine Learning, TensorFlow' },
                      { role: 'DevOps', skills: 'Docker, Kubernetes, AWS, CI/CD, Linux, Terraform' },
                    ].map(item => (
                      <div key={item.role} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', width: 80, flexShrink: 0 }}>{item.role}</span>
                        <button onClick={() => setProfile(p => ({ ...p, skills: item.skills }))}
                          style={{ flex: 1, textAlign: 'left', background: 'none', border: '1px dashed #e5e7eb', borderRadius: 8, padding: '6px 10px', fontSize: 12, color: '#9ca3af', cursor: 'pointer', transition: 'all .15s' }}
                          onMouseOver={e => { e.target.style.borderColor = '#667eea'; e.target.style.color = '#4338ca'; }}
                          onMouseOut={e => { e.target.style.borderColor = '#e5e7eb'; e.target.style.color = '#9ca3af'; }}>
                          {item.skills}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={saveProfile} disabled={saving}
                style={{ width: '100%', marginTop: 24, padding: '13px', background: saving ? '#9ca3af' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(102,126,234,0.4)', transition: 'all .2s' }}>
                {saving ? '⏳ Saving...' : '💾 Save profile'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}