import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  UserGroupIcon,
  SparklesIcon,
  EuroCircleIcon,
  Clock02Icon,
  Calendar01Icon,
  AlertCircleIcon,
  UserMultipleIcon,
  ArrowRight01Icon,
  SecurityBlockIcon,
} from '@hugeicons/core-free-icons';
import AdminLayout from '../components/AdminLayout';
import { adminAPI } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => { loadStats(); }, [loadStats]);

  const periodTabs = (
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
  );

  return (
    <AdminLayout title="Dashboard" subtitle="Platform overview and analytics" topbarRight={periodTabs}>
      {/* ─── Stats ─── */}
      <section className="admin-section">
        {error && (
          <div className="admin-error">
            <HugeiconsIcon icon={AlertCircleIcon} size={16} />
            {error}
          </div>
        )}
        {loading ? (
          <div className="admin-loading">
            <div className="admin-loading-spinner" />
            <span>Loading stats…</span>
          </div>
        ) : stats && (
          <div className="admin-stats-grid">
            <div
              className="admin-stat-card admin-stat-card--gold admin-stat-card--clickable"
              onClick={() => navigate('/users?role=fan')}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={UserGroupIcon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.fansCount}</div>
                <div className="admin-stat-label">Fans registered</div>
              </div>
              <div className="admin-stat-cta">
                View all <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </div>
            </div>

            <div
              className="admin-stat-card admin-stat-card--blue admin-stat-card--clickable"
              onClick={() => navigate('/users?role=creator')}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={SparklesIcon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.creatorsCount}</div>
                <div className="admin-stat-label">Creators registered</div>
              </div>
              <div className="admin-stat-cta">
                View all <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </div>
            </div>

            <div className="admin-stat-card admin-stat-card--green">
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={EuroCircleIcon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.totalRevenueFormatted || '0.00'}</div>
                <div className="admin-stat-label">Revenue (total)</div>
              </div>
            </div>

            <div
              className="admin-stat-card admin-stat-card--red admin-stat-card--clickable"
              onClick={() => navigate('/inactive-creators')}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={Clock02Icon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.inactiveCreators?.count ?? 0}</div>
                <div className="admin-stat-label">Inactive creators (7+ days)</div>
              </div>
              <div className="admin-stat-cta">
                View all <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </div>
            </div>

            <div
              className="admin-stat-card admin-stat-card--orange admin-stat-card--clickable"
              onClick={() => navigate('/blocked-users')}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={SecurityBlockIcon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.blockedUsersCount ?? 0}</div>
                <div className="admin-stat-label">Blocked users</div>
              </div>
              <div className="admin-stat-cta">
                View all <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </div>
            </div>

            <div className="admin-stat-card admin-stat-card--purple">
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <HugeiconsIcon icon={Calendar01Icon} size={20} />
                </div>
              </div>
              <div className="admin-stat-body">
                <div className="admin-stat-value">{stats.bookingsCount?.count ?? 0}</div>
                <div className="admin-stat-label">Bookings ({period})</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ─── Quick actions ─── */}
      <section className="admin-section">
        <h2 className="admin-section-title" style={{ marginBottom: 16 }}>Quick Actions</h2>
        <div className="admin-action-cards">
          <div
            className="admin-action-card"
            onClick={() => navigate('/users')}
          >
            <div className="admin-action-card-icon">
              <HugeiconsIcon icon={UserMultipleIcon} size={24} />
            </div>
            <div className="admin-action-card-body">
              <h3 className="admin-action-card-title">User Management</h3>
              <p className="admin-action-card-desc">Search, block, and manage platform users</p>
            </div>
            <div className="admin-action-card-arrow">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </div>
          </div>

          <div
            className="admin-action-card"
            onClick={() => navigate('/inactive-creators')}
          >
            <div className="admin-action-card-icon admin-action-card-icon--red">
              <HugeiconsIcon icon={Clock02Icon} size={24} />
            </div>
            <div className="admin-action-card-body">
              <h3 className="admin-action-card-title">Inactive Creators</h3>
              <p className="admin-action-card-desc">View creators with no recent activity</p>
            </div>
            <div className="admin-action-card-arrow">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </div>
          </div>

          <div
            className="admin-action-card"
            onClick={() => navigate('/blocked-users')}
          >
            <div className="admin-action-card-icon admin-action-card-icon--orange">
              <HugeiconsIcon icon={SecurityBlockIcon} size={24} />
            </div>
            <div className="admin-action-card-body">
              <h3 className="admin-action-card-title">Blocked Users</h3>
              <p className="admin-action-card-desc">Review and unblock restricted users</p>
            </div>
            <div className="admin-action-card-arrow">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </div>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}

export default Dashboard;
