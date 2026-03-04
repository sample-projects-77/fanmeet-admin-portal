import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [period, setPeriod] = useState('monthly');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ role: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.getStats(period);
      if (res.StatusCode === 200 && res.data) setStats(res.data);
      else setError(res.error || 'Failed to load stats');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  }, [period]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const params = { page: pagination.page, limit: pagination.limit };
      if (appliedFilters.role) params.role = appliedFilters.role;
      if (appliedFilters.search) params.search = appliedFilters.search;
      const res = await adminAPI.listUsers(params);
      if (res.StatusCode === 200 && res.data) {
        setUsers(res.data.users || []);
        setPagination(prev => ({ ...prev, ...res.data.pagination }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUsersLoading(false);
    }
  }, [pagination.page, pagination.limit, appliedFilters]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleBlockUnblock = async (userId, isActive) => {
    const id = userId.startsWith('fan_') || userId.startsWith('creator_') ? userId : `${users.find(u => u.id === userId)?.role || 'user'}_${userId}`;
    setActionLoading(id);
    setActionError('');
    try {
      if (isActive) {
        await adminAPI.blockUser(id);
      } else {
        await adminAPI.unblockUser(id);
      }
      await loadUsers();
      await loadStats();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Action failed';
      setActionError(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login', { replace: true });
  };

  const userFromStorage = JSON.parse(localStorage.getItem('adminUser') || '{}');

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div className="admin-header-inner">
          <h1 className="admin-header-title">FanMeet Admin</h1>
          <div className="admin-header-user">
            <span className="admin-header-email">{userFromStorage.email}</span>
            <button type="button" className="btn-secondary admin-header-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <section className="admin-stats-section">
          <div className="admin-section-header">
            <h2>Overview</h2>
            <div className="admin-period-tabs">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`admin-period-tab ${period === p ? 'active' : ''}`}
                  onClick={() => setPeriod(p)}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {error && <div className="admin-error">{error}</div>}
          {loading ? (
            <div className="admin-loading">Loading stats…</div>
          ) : stats && (
            <div className="admin-stats-grid">
              <div className="admin-stat-card admin-stat-card--gold">
                <div className="admin-stat-icon">👥</div>
                <div className="admin-stat-value">{stats.fansCount}</div>
                <div className="admin-stat-label">Fans registered</div>
              </div>
              <div className="admin-stat-card admin-stat-card--blue">
                <div className="admin-stat-icon">✨</div>
                <div className="admin-stat-value">{stats.creatorsCount}</div>
                <div className="admin-stat-label">Creators registered</div>
              </div>
              <div className="admin-stat-card admin-stat-card--green">
                <div className="admin-stat-icon">€</div>
                <div className="admin-stat-value">{stats.totalRevenueFormatted || '0.00'}</div>
                <div className="admin-stat-label">Revenue (total)</div>
              </div>
              <div className="admin-stat-card admin-stat-card--red">
                <div className="admin-stat-icon">⏱</div>
                <div className="admin-stat-value">{stats.inactiveCreators?.count ?? 0}</div>
                <div className="admin-stat-label">Inactive creators (7+ days)</div>
              </div>
              <div className="admin-stat-card admin-stat-card--purple">
                <div className="admin-stat-icon">📅</div>
                <div className="admin-stat-value">{stats.bookingsCount?.count ?? 0}</div>
                <div className="admin-stat-label">Bookings ({period})</div>
              </div>
            </div>
          )}
        </section>

        {stats?.inactiveCreators?.list?.length > 0 && (
          <section className="admin-section">
            <h2>Inactive creators (since days)</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Inactive (days)</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.inactiveCreators.list.map((c) => (
                    <tr key={c.id}>
                      <td>{c.userName}</td>
                      <td>{c.email}</td>
                      <td>{c.inactiveSinceDays != null ? c.inactiveSinceDays : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="admin-section">
          <h2>Block / Unblock users</h2>
          {actionError && (
            <div className="admin-error" style={{ marginBottom: '16px' }}>
              {actionError}
            </div>
          )}
          <div className="admin-filters">
            <input
              type="text"
              className="tns-text-field admin-search"
              placeholder="Search by email or username"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setAppliedFilters({ role: roleFilter, search: search.trim() });
                  setPagination(p => ({ ...p, page: 1 }));
                }
              }}
            />
            <select
              className="tns-text-field admin-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="fan">Fans</option>
              <option value="creator">Creators</option>
            </select>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setAppliedFilters({ role: roleFilter, search: search.trim() });
                setPagination(p => ({ ...p, page: 1 }));
              }}
            >
              Search
            </button>
          </div>
          {usersLoading ? (
            <div className="admin-loading">Loading users…</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan={5}>No users found</td></tr>
                  ) : users.map((u) => {
                    const id = `${u.role}_${u.id}`;
                    const loadingThis = actionLoading === id;
                    return (
                      <tr key={u.id}>
                        <td>{u.userName}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>
                          <span className={`admin-badge ${u.isActive ? 'active' : 'blocked'}`}>
                            {u.isActive ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={u.isActive ? 'btn-tertiary' : 'btn-secondary'}
                            disabled={loadingThis}
                            onClick={() => handleBlockUnblock(id, u.isActive)}
                          >
                            {loadingThis ? '…' : u.isActive ? 'Block' : 'Unblock'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {pagination.totalPages > 1 && (
            <div className="admin-pagination">
              <button
                type="button"
                className="btn-secondary"
                disabled={pagination.page <= 1}
                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
              >
                Previous
              </button>
              <span>Page {pagination.page} of {pagination.totalPages}</span>
              <button
                type="button"
                className="btn-secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
