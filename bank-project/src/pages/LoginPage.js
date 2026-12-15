import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '../api';

const API = 'http://localhost:8080';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'

  // login
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // register
  const [regId, setRegId] = useState('');
  const [regName, setRegName] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');

  // forgot
  const [frgId, setFrgId] = useState('');
  const [frgPass, setFrgPass] = useState('');
  const [frgPass2, setFrgPass2] = useState('');

  const [msg, setMsg] = useState({ text: '', ok: true });
  const [loading, setLoading] = useState(false);

  const switchMode = (m) => { setMode(m); setMsg({ text: '', ok: true }); };

  const handleLogin = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true }); setLoading(true);
    try {
      const res = await loginApi(employeeId.trim(), password.trim());
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('employeeName', data.name);
        localStorage.setItem('employeeId', data.employeeId);
        localStorage.setItem('role', data.role);
        navigate('/dashboard');
      } else setMsg({ text: data.message || 'Invalid credentials.', ok: false });
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true });
    if (regPass !== regPass2) return setMsg({ text: 'Passwords do not match.', ok: false });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: regId.trim(), name: regName.trim(), password: regPass })
      });
      const data = await res.json();
      setMsg({ text: data.message, ok: data.success });
      if (data.success) { setRegId(''); setRegName(''); setRegPass(''); setRegPass2(''); }
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleForgot = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true });
    if (frgPass !== frgPass2) return setMsg({ text: 'Passwords do not match.', ok: false });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: frgId.trim(), newPassword: frgPass })
      });
      const data = await res.json();
      setMsg({ text: data.message, ok: data.success });
      if (data.success) { setFrgId(''); setFrgPass(''); setFrgPass2(''); }
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const EyeBtn = ({ show, toggle }) => (
    <button type="button" className="eye-btn" onClick={toggle}>
      {show ? (
        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: 20, height: 20 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" style={{ width: 20, height: 20 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      )}
    </button>
  );

  return (
    <div className="login-wrapper">
      <div className="left-panel">
        <div className="circle1" />
        <div className="circle2" />
        <div className="logo-box">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
            stroke="#1d4ed8" strokeWidth={1.5} style={{ width: 64, height: 64 }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V21H3V10.5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 21V12h6v9" />
          </svg>
        </div>
        <h1 className="bank-name">GlobalUnion Bank</h1>
        <p className="bank-tagline">Employee Banking Portal</p>
      </div>

      <div className="right-panel">
        <div className="login-card">

          {/* TAB SWITCHER */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {[['login', 'Sign In'], ['register', 'Create ID'], ['forgot', 'Forgot Password']].map(([key, label]) => (
              <button key={key} type="button"
                onClick={() => switchMode(key)}
                style={{
                  flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                  background: mode === key ? '#1d4ed8' : '#f1f5f9',
                  color: mode === key ? '#fff' : '#64748b'
                }}>
                {label}
              </button>
            ))}
          </div>

          {/* SIGN IN */}
          {mode === 'login' && (
            <>
              <h2 className="login-title">Welcome Back</h2>
              <p className="login-subtitle">Sign in with your Employee credentials</p>
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label">Employee ID</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input type="text" placeholder="Enter Employee ID" value={employeeId} onChange={e => setEmployeeId(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type={showPassword ? 'text' : 'password'} placeholder="Enter Password" value={password} onChange={e => setPassword(e.target.value)} required />
                    <EyeBtn show={showPassword} toggle={() => setShowPassword(!showPassword)} />
                  </div>
                </div>
                {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <><div className="spinner" /> Signing in...</> : 'Sign In'}
                </button>
              </form>
            </>
          )}

          {/* CREATE NEW ID */}
          {mode === 'register' && (
            <>
              <h2 className="login-title">Create Employee ID</h2>
              <p className="login-subtitle">Register a new employee account</p>
              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label className="form-label">Employee ID</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input type="text" placeholder="e.g. EMP002" value={regId} onChange={e => setRegId(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1112 21a9 9 0 01-6.879-3.196z" />
                    </svg>
                    <input type="text" placeholder="Enter Full Name" value={regName} onChange={e => setRegName(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type="password" placeholder="Set Password" value={regPass} onChange={e => setRegPass(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type="password" placeholder="Confirm Password" value={regPass2} onChange={e => setRegPass2(e.target.value)} required />
                  </div>
                </div>
                {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <><div className="spinner" /> Creating...</> : 'Create Account'}
                </button>
              </form>
            </>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <>
              <h2 className="login-title">Reset Password</h2>
              <p className="login-subtitle">Enter your Employee ID to reset password</p>
              <form onSubmit={handleForgot}>
                <div className="form-group">
                  <label className="form-label">Employee ID</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input type="text" placeholder="Enter Employee ID" value={frgId} onChange={e => setFrgId(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type="password" placeholder="New Password" value={frgPass} onChange={e => setFrgPass(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type="password" placeholder="Confirm New Password" value={frgPass2} onChange={e => setFrgPass2(e.target.value)} required />
                  </div>
                </div>
                {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <><div className="spinner" /> Resetting...</> : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <div className="hint-box">
            <span>Employee:</span>&nbsp; ID: <code>EMP001</code> &nbsp;|&nbsp; Password: <code>bank@1234</code>
          </div>
          <p className="footer-text">© 2025 GlobalUnion Bank. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
