import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '../api';

const API = 'http://localhost:8090';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'

  // login
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // register
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPass2, setRegPass2] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedEmpId, setGeneratedEmpId] = useState('');
  const [createdCreds, setCreatedCreds] = useState(null); // { empId, password }
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegPass2, setShowRegPass2] = useState(false);

  // forgot
  const [frgId, setFrgId] = useState('');
  const [frgPhone, setFrgPhone] = useState('');
  const [frgOtp, setFrgOtp] = useState('');
  const [frgOtpInput, setFrgOtpInput] = useState('');
  const [frgOtpSent, setFrgOtpSent] = useState(false);
  const [frgVerified, setFrgVerified] = useState(false);
  const [frgPass, setFrgPass] = useState('');
  const [frgPass2, setFrgPass2] = useState('');
  const [showFrgPass, setShowFrgPass] = useState(false);
  const [showFrgPass2, setShowFrgPass2] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const [msg, setMsg] = useState({ text: '', ok: true });
  const [loading, setLoading] = useState(false);

  const switchMode = (m) => {
    setMode(m); setMsg({ text: '', ok: true });
    setOtpSent(false); setOtp(''); setOtpInput(''); setGeneratedEmpId(''); setCreatedCreds(null);
    setFrgId(''); setFrgPhone(''); setFrgOtp(''); setFrgOtpInput(''); setFrgOtpSent(false); setFrgVerified(false); setFrgPass(''); setFrgPass2(''); setShowFrgPass(false); setShowFrgPass2(false); setResetDone(false);
  };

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

  const handleSendOtp = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true });
    if (!/^\d{10}$/.test(regPhone)) return setMsg({ text: 'Enter a valid 10-digit phone number.', ok: false });
    if (!regName.trim()) return setMsg({ text: 'Enter your full name.', ok: false });
    if (regPass.length < 6) return setMsg({ text: 'Password must be at least 6 characters.', ok: false });
    if (regPass !== regPass2) return setMsg({ text: 'Passwords do not match.', ok: false });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/send-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: regPhone.trim(), type: 'register' })
      });
      const data = await res.json();
      if (data.success) { setOtpSent(true); setMsg({ text: 'OTP sent to your phone.', ok: true }); }
      else setMsg({ text: data.message, ok: false });
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true }); setLoading(true);
    try {
      const verifyRes = await fetch(`${API}/api/auth/verify-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: regPhone.trim(), otp: otpInput })
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.success) { setMsg({ text: verifyData.message, ok: false }); setLoading(false); return; }
      const res = await fetch(`${API}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regName.trim(), phone: regPhone.trim(), password: regPass })
      });
      const data = await res.json();
      if (data.success) {
        setCreatedCreds({ empId: data.employeeId, password: regPass });
        setRegName(''); setRegPhone(''); setRegPass(''); setRegPass2('');
        setOtpSent(false); setOtp(''); setOtpInput('');
      } else setMsg({ text: data.message, ok: false });
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true });
    if (!/^\d{10}$/.test(frgPhone)) return setMsg({ text: 'Enter a valid 10-digit phone number.', ok: false });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/verify-reset`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: frgId.trim(), phone: frgPhone.trim() })
      });
      const data = await res.json();
      if (data.success) {
        const generated = Math.floor(100000 + Math.random() * 900000).toString();
        setFrgOtp(generated);
        setFrgOtpSent(true);
        setMsg({ text: `Your OTP: ${generated}`, ok: true });
      } else setMsg({ text: data.message, ok: false });
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true }); setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/verify-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: frgPhone.trim(), otp: frgOtpInput })
      });
      const data = await res.json();
      if (data.success) { setFrgVerified(true); setMsg({ text: '', ok: true }); }
      else setMsg({ text: data.message, ok: false });
    } catch { setMsg({ text: 'Cannot connect to server.', ok: false }); }
    setLoading(false);
  };

  const handleForgot = async (e) => {
    e.preventDefault(); setMsg({ text: '', ok: true });
    if (frgPass !== frgPass2) return setMsg({ text: 'Passwords do not match.', ok: false });
    if (frgPass.length < 6) return setMsg({ text: 'Password must be at least 6 characters.', ok: false });
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: frgId.trim(), newPassword: frgPass })
      });
      const data = await res.json();
      if (data.success) { setResetDone(true); }
      else setMsg({ text: data.message, ok: false });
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
              <p className="login-subtitle">Your Employee ID will be auto-generated as EMP + Phone Number</p>

              {createdCreds ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                  <h3 style={{ color: '#166534', marginBottom: 16 }}>Account Created!</h3>
                  <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '16px', marginBottom: 16, textAlign: 'left' }}>
                    <div style={{ marginBottom: 10, fontSize: 14 }}>
                      <span style={{ color: '#64748b' }}>Employee ID</span><br />
                      <strong style={{ fontSize: 16, color: '#1d4ed8' }}>{createdCreds.empId}</strong>
                    </div>
                    <div style={{ fontSize: 14 }}>
                      <span style={{ color: '#64748b' }}>Password</span><br />
                      <strong style={{ fontSize: 16, color: '#1d4ed8' }}>{createdCreds.password}</strong>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: '#ef4444', marginBottom: 16 }}>⚠️ Save these credentials. They won't be shown again.</p>
                  <button className="submit-btn" onClick={() => switchMode('login')}>Go to Sign In →</button>
                </div>
              ) : !otpSent ? (
                <form onSubmit={handleSendOtp}>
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
                    <label className="form-label">Phone Number</label>
                    <div className="input-wrapper">
                      <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <input type="tel" placeholder="10-digit Phone Number" maxLength={10} value={regPhone} onChange={e => setRegPhone(e.target.value.replace(/\D/g, ''))} required />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <div className="input-wrapper">
                      <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <input type={showRegPass ? 'text' : 'password'} placeholder="Set Password" value={regPass} onChange={e => setRegPass(e.target.value)} required />
                    <EyeBtn show={showRegPass} toggle={() => setShowRegPass(!showRegPass)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm Password</label>
                    <div className="input-wrapper">
                      <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <input type={showRegPass2 ? 'text' : 'password'} placeholder="Confirm Password" value={regPass2} onChange={e => setRegPass2(e.target.value)} required />
                      <EyeBtn show={showRegPass2} toggle={() => setShowRegPass2(!showRegPass2)} />
                    </div>
                  </div>
                  {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                  <button type="submit" className="submit-btn">Send OTP</button>
                </form>
              ) : (
                <form onSubmit={handleRegister}>

                  <div className="form-group">
                    <label className="form-label">Enter OTP</label>
                    <div className="input-wrapper">
                      <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <input type="text" placeholder="Enter 6-digit OTP" maxLength={6} value={otpInput} onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))} required />
                    </div>
                  </div>
                  {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                  <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? <><div className="spinner" /> Creating...</> : 'Create Account'}
                  </button>
                  <button type="button"
                    style={{ width: '100%', marginTop: 8, padding: '10px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontSize: 13, color: '#64748b' }}
                    onClick={() => { setOtpSent(false); setOtpInput(''); setMsg({ text: '', ok: true }); }}>
                    ← Back
                  </button>
                </form>
              )}

            </>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <>
              <h2 className="login-title">Reset Password</h2>
              <p className="login-subtitle">Verify your identity to reset password</p>
              {resetDone ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                  <h3 style={{ color: '#166534', marginBottom: 16 }}>Password Reset!</h3>
                  <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '16px', marginBottom: 16, textAlign: 'left' }}>
                    <div style={{ marginBottom: 10, fontSize: 14 }}>
                      <span style={{ color: '#64748b' }}>Employee ID</span><br />
                      <strong style={{ fontSize: 16, color: '#1d4ed8' }}>{frgId}</strong>
                    </div>
                    <div style={{ fontSize: 14 }}>
                      <span style={{ color: '#64748b' }}>New Password</span><br />
                      <strong style={{ fontSize: 16, color: '#1d4ed8' }}>{frgPass}</strong>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: '#ef4444', marginBottom: 16 }}>⚠️ Save these credentials. They won't be shown again.</p>
                  <button className="submit-btn" onClick={() => switchMode('login')}>Go to Sign In →</button>
                </div>
              ) : (
              <form onSubmit={frgVerified ? handleForgot : frgOtpSent ? handleForgotVerifyOtp : handleForgotSendOtp}>
                <div className="form-group">
                  <label className="form-label">Employee ID</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input type="text" placeholder="Enter Employee ID" value={frgId} onChange={e => setFrgId(e.target.value)} disabled={frgOtpSent} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Registered Phone Number</label>
                  <div className="input-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <input type="tel" placeholder="10-digit Phone Number" maxLength={10} value={frgPhone} onChange={e => setFrgPhone(e.target.value.replace(/\D/g, ''))} disabled={frgOtpSent} required />
                  </div>
                </div>
                {frgOtpSent && (
                  <div className="form-group">
                    <label className="form-label">Enter OTP</label>
                    <div className="input-wrapper">
                      <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <input type="text" placeholder="Enter 6-digit OTP" maxLength={6} value={frgOtpInput} onChange={e => setFrgOtpInput(e.target.value.replace(/\D/g, ''))} disabled={frgVerified} required />
                    </div>
                  </div>
                )}
                {frgVerified && (
                  <>
                    <div className="form-group">
                      <label className="form-label">New Password</label>
                      <div className="input-wrapper">
                        <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <input type={showFrgPass ? 'text' : 'password'} placeholder="New Password" value={frgPass} onChange={e => setFrgPass(e.target.value)} required />
                        <EyeBtn show={showFrgPass} toggle={() => setShowFrgPass(!showFrgPass)} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirm New Password</label>
                      <div className="input-wrapper">
                        <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <input type={showFrgPass2 ? 'text' : 'password'} placeholder="Confirm New Password" value={frgPass2} onChange={e => setFrgPass2(e.target.value)} required />
                        <EyeBtn show={showFrgPass2} toggle={() => setShowFrgPass2(!showFrgPass2)} />
                      </div>
                    </div>
                  </>
                )}
                {msg.text && <div className={msg.ok ? 'success-box' : 'error-box'}>{msg.text}</div>}
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <><div className="spinner" /> Please wait...</> : frgVerified ? 'Reset Password' : frgOtpSent ? 'Verify OTP' : 'Send OTP'}
                </button>
              </form>
              )}
            </>
          )}


          <p className="footer-text">© 2025 GlobalUnion Bank. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
