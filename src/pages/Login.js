import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { AlertCircleIcon } from '@hugeicons/core-free-icons';
import { adminAPI } from '../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminAPI.login(email.trim(), password);
      if (res.StatusCode === 200 && res.data) {
        localStorage.setItem('adminToken', res.data.token);
        localStorage.setItem('adminUser', JSON.stringify(res.data.user));
        navigate('/dashboard', { replace: true });
      } else {
        setError(res.error || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-glow" />
        <div className="admin-login-logo-wrap">
          <img src={`${process.env.PUBLIC_URL || ''}/logo.png`} alt="Fan Session" className="admin-login-logo" />
        </div>
        <h1 className="admin-login-title">Fan Session</h1>
        <p className="admin-login-subtitle">Admin Dashboard</p>
        <form onSubmit={handleSubmit} className="admin-login-form">
          {error && (
            <div className="admin-login-error">
              <HugeiconsIcon icon={AlertCircleIcon} size={16} />
              {error}
            </div>
          )}
          <label className="admin-login-label">Email</label>
          <input
            type="email"
            className="tns-text-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@fansession.com"
            required
            autoComplete="email"
          />
          <label className="admin-login-label">Password</label>
          <input
            type="password"
            className="tns-text-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
          />
          <button type="submit" className="btn-primary admin-login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="admin-login-footer">
          <span className="admin-login-footer-text">Protected area</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
