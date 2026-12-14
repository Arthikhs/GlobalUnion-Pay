import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8090';

function CustomerNavbar() {
  const navigate = useNavigate();
  const name = localStorage.getItem('employeeName') || 'Customer';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #065f46, #059669)',
      padding: '0 32px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', height: 64,
      boxShadow: '0 2px 12px rgba(5,150,105,0.3)', position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ background: 'white', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg xmlns="http://www.w3.org/2000/svg" style={{ width: 22, height: 22 }} fill="none" viewBox="0 0 24 24" stroke="#059669" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V21H3V10.5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 21V12h6v9" />
          </svg>
        </div>
        <span style={{ color: 'white', fontWeight: 700, fontSize: '1.2rem' }}>GlobalUnion Bank</span>
        <span style={{ color: '#a7f3d0', fontSize: '0.85rem', marginLeft: 8 }}>Customer Portal</span>
      </div>
      <div style={{ color: 'white', fontWeight: 600 }}>👋 {name}</div>
      <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
        Logout
      </button>
    </div>
  );
}

export default function CustomerDashboard() {
  const [phone, setPhone] = useState('');
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');

  const fetchAccount = async (e) => {
    e.preventDefault();
    setError('');
    setAccount(null);
    setTransactions([]);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/customer/account/${phone}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) { setError('Account not found for this phone number.'); setLoading(false); return; }
      const acc = await res.json();
      setAccount(acc);

      const txnRes = await fetch(`${API_BASE}/api/customer/transactions/${acc.accountNumber}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const txns = await txnRes.json();
      setTransactions(txns);
    } catch {
      setError('Cannot connect to server.');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0fdf4', fontFamily: 'Segoe UI, sans-serif' }}>
      <CustomerNavbar />
      <div style={{ padding: '36px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>My Transactions</h2>
        <p style={{ color: '#64748b', marginBottom: 28, fontSize: '0.95rem' }}>Enter your registered phone number to view your account and transaction history.</p>

        <form onSubmit={fetchAccount} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <input
            type="text"
            placeholder="Enter registered phone number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
            style={{ flex: 1, padding: '12px 16px', borderRadius: 10, border: '1.5px solid #a7f3d0', fontSize: '1rem', outline: 'none' }}
          />
          <button type="submit" disabled={loading} style={{ background: '#059669', color: 'white', border: 'none', padding: '12px 28px', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}>
            {loading ? 'Loading...' : 'View'}
          </button>
        </form>

        {error && <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px 16px', borderRadius: 10, marginBottom: 24 }}>{error}</div>}

        {account && (
          <div style={{ background: 'white', borderRadius: 16, padding: '24px', marginBottom: 28, border: '1.5px solid #a7f3d0', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontWeight: 700, color: '#065f46', marginBottom: 16 }}>Account Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
              {[
                { label: 'Account Holder', value: account.fullName },
                { label: 'Account Number', value: account.accountNumber },
                { label: 'Account Type', value: account.accountType },
                { label: 'Balance', value: `₹${account.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` },
                { label: 'Phone', value: account.phone },
                { label: 'Member Since', value: account.createdOn },
              ].map(item => (
                <div key={item.label} style={{ background: '#f0fdf4', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {transactions.length > 0 && (
          <div style={{ background: 'white', borderRadius: 16, padding: '24px', border: '1.5px solid #a7f3d0', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontWeight: 700, color: '#065f46', marginBottom: 16 }}>Transaction History ({transactions.length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#f0fdf4' }}>
                    {['Date', 'Description', 'Type', 'Amount'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, color: '#065f46', borderBottom: '2px solid #a7f3d0' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((txn, i) => (
                    <tr key={txn.id} style={{ borderBottom: '1px solid #f0fdf4', background: i % 2 === 0 ? 'white' : '#f9fafb' }}>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{txn.date}</td>
                      <td style={{ padding: '12px 16px', color: '#1e293b' }}>{txn.desc}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: txn.type === 'credit' ? '#dcfce7' : '#fee2e2', color: txn.type === 'credit' ? '#16a34a' : '#dc2626', padding: '3px 10px', borderRadius: 20, fontWeight: 600, fontSize: '0.8rem', textTransform: 'capitalize' }}>
                          {txn.type}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: txn.type === 'credit' ? '#16a34a' : '#dc2626' }}>
                        {txn.type === 'credit' ? '+' : '-'}₹{txn.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {account && transactions.length === 0 && (
          <div style={{ textAlign: 'center', color: '#64748b', padding: 40 }}>No transactions found for this account.</div>
        )}
      </div>
    </div>
  );
}
