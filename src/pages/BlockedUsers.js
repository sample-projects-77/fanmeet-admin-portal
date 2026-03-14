import React, { useState, useEffect, useCallback } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  SecurityBlockIcon,
  UserCheck01Icon,
} from '@hugeicons/core-free-icons';
import AdminLayout from '../components/AdminLayout';
import { adminAPI } from '../services/api';
import './BlockedUsers.css';

function BlockedUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.getBlockedUsers({ page, limit: 10 });
      if (res.StatusCode === 200 && res.data) {
        setUsers(res.data.users || []);
        setPagination(res.data.pagination || null);
      } else {
        setError(res.error || 'Failed to load blocked users');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load blocked users');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleUnblock = async (user) => {
    const id = `${user.role}_${user.id}`;
    setActionLoading(id);
    setError('');
    try {
      await adminAPI.unblockUser(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to unblock user');
    } finally {
      setActionLoading(null);
    }
  };

  const getInitial = (user) => {
    if (user.userName) return user.userName.charAt(0).toUpperCase();
    if (user.email) return user.email.charAt(0).toUpperCase();
    return '?';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <AdminLayout title="Blocked Users" subtitle="Users currently blocked from the platform">
      <section className="admin-section">
        {pagination && !loading && (
          <div className="blocked-summary">
            <div className="blocked-summary-card">
              <div className="blocked-summary-icon">
                <HugeiconsIcon icon={SecurityBlockIcon} size={18} />
              </div>
              <div className="blocked-summary-body">
                <span className="blocked-summary-value">{pagination.totalItems}</span>
                <span className="blocked-summary-label">Total blocked</span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="admin-error">
            <HugeiconsIcon icon={AlertCircleIcon} size={16} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-loading-spinner" />
            <span>Loading blocked users…</span>
          </div>
        ) : users.length === 0 ? (
          <div className="blocked-empty-state">
            <div className="blocked-empty-icon">
              <HugeiconsIcon icon={UserCheck01Icon} size={32} />
            </div>
            <h3 className="blocked-empty-title">No blocked users</h3>
            <p className="blocked-empty-text">All users are currently active on the platform</p>
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Last Login</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const id = `${u.role}_${u.id}`;
                    const isUnblocking = actionLoading === id;
                    return (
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
                            <span className="blocked-user-name">
                              {u.userName || <span className="blocked-no-username">No username</span>}
                            </span>
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td><span className="admin-role-badge">{u.role}</span></td>
                        <td>
                          <span className="blocked-date">{formatDate(u.lastLogin)}</span>
                        </td>
                        <td>
                          <span className="blocked-date">{formatDate(u.createdAt)}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-secondary blocked-unblock-btn"
                            disabled={isUnblocking}
                            onClick={() => handleUnblock(u)}
                          >
                            <HugeiconsIcon icon={UserCheck01Icon} size={15} />
                            {isUnblocking ? 'Unblocking…' : 'Unblock'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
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
                <div className="blocked-pagination-info">
                  <span className="blocked-pagination-current">Page {pagination.currentPage}</span>
                  <span className="blocked-pagination-total">of {pagination.totalPages}</span>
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
              <div className="blocked-showing-info">
                Showing {users.length} of {pagination.totalItems} blocked users
              </div>
            )}
          </>
        )}
      </section>
    </AdminLayout>
  );
}

export default BlockedUsers;
