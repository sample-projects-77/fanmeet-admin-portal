import React, { useState, useEffect, useCallback } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Clock02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import AdminLayout from '../components/AdminLayout';
import { adminAPI } from '../services/api';
import './InactiveCreators.css';

function InactiveCreators() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.getInactiveUsers({ page, limit: 10 });
      if (res.StatusCode === 200 && res.data) {
        setUsers(res.data.users || []);
        setPagination(res.data.pagination || null);
      } else {
        setError(res.error || 'Failed to load data');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadData(); }, [loadData]);

  const getSeverity = (days) => {
    if (days >= 60) return 'critical';
    if (days >= 30) return 'warning';
    return 'mild';
  };

  const getInitial = (user) => {
    if (user.userName) return user.userName.charAt(0).toUpperCase();
    if (user.email) return user.email.charAt(0).toUpperCase();
    return '?';
  };

  const formatLastLogin = (lastLogin) => {
    if (!lastLogin) return 'Never';
    return new Date(lastLogin).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  const summaryCards = pagination && !loading && (
    <div className="inactive-summary">
      <div className="inactive-summary-card">
        <div className="inactive-summary-icon inactive-summary-icon--total">
          <HugeiconsIcon icon={UserGroupIcon} size={18} />
        </div>
        <div className="inactive-summary-body">
          <span className="inactive-summary-value">{pagination.totalItems}</span>
          <span className="inactive-summary-label">Total inactive</span>
        </div>
      </div>
      <div className="inactive-summary-card">
        <div className="inactive-summary-icon inactive-summary-icon--critical">
          <HugeiconsIcon icon={Clock02Icon} size={18} />
        </div>
        <div className="inactive-summary-body">
          <span className="inactive-summary-value">
            {users.filter(u => u.inactiveSinceDays >= 60).length}
          </span>
          <span className="inactive-summary-label">60+ days</span>
        </div>
      </div>
    </div>
  );

  return (
    <AdminLayout title="Inactive Creators" subtitle="Creators with no login activity in 7+ days">
      <section className="admin-section">
        {summaryCards}

        {error && (
          <div className="admin-error">
            <HugeiconsIcon icon={AlertCircleIcon} size={16} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-loading-spinner" />
            <span>Loading inactive creators…</span>
          </div>
        ) : users.length === 0 ? (
          <div className="inactive-empty-state">
            <div className="inactive-empty-icon">
              <HugeiconsIcon icon={Clock02Icon} size={32} />
            </div>
            <h3 className="inactive-empty-title">All clear</h3>
            <p className="inactive-empty-text">No inactive creators found</p>
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Creator</th>
                    <th>Email</th>
                    <th>Last Login</th>
                    <th>Inactive</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="admin-user-cell">
                          {u.avatarUrl ? (
                            <img src={u.avatarUrl} alt={u.userName || u.email} className="admin-user-avatar" />
                          ) : (
                            <div className="admin-user-avatar admin-user-avatar--fallback">
                              {getInitial(u)}
                            </div>
                          )}
                          <span className="inactive-user-name">
                            {u.userName || <span className="inactive-no-username">No username</span>}
                          </span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className="inactive-last-login">{formatLastLogin(u.lastLogin)}</span>
                      </td>
                      <td>
                        <span className={`inactive-days-badge inactive-days-badge--${getSeverity(u.inactiveSinceDays)}`}>
                          <span className="inactive-days-dot" />
                          {u.inactiveSinceDays != null ? `${u.inactiveSinceDays}d` : '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="admin-pagination">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage(pagination.prevPage)}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                  Previous
                </button>
                <div className="inactive-pagination-info">
                  <span className="inactive-pagination-current">Page {pagination.currentPage}</span>
                  <span className="inactive-pagination-total">of {pagination.totalPages}</span>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage(pagination.nextPage)}
                >
                  Next
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                </button>
              </div>
            )}

            {pagination && (
              <div className="inactive-showing-info">
                Showing {users.length} of {pagination.totalItems} creators
              </div>
            )}
          </>
        )}
      </section>
    </AdminLayout>
  );
}

export default InactiveCreators;
