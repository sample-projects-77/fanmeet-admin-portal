import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Search01Icon,
  UserCheck01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  AlertCircleIcon,
  SecurityBlockIcon,
} from '@hugeicons/core-free-icons';
import AdminLayout from '../components/AdminLayout';
import { adminAPI } from '../services/api';
import './UserManagement.css';

function UserManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const fixedRole = searchParams.get('role') || '';
  const isDedicatedScreen = fixedRole === 'fan' || fixedRole === 'creator';

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [roleFilter, setRoleFilter] = useState(fixedRole);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  // Debounce search input for dedicated screens (400ms)
  const debounceRef = useRef(null);
  useEffect(() => {
    if (!isDedicatedScreen) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPagination(p => ({ ...p, page: 1 }));
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, isDedicatedScreen]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const params = { page: pagination.page, limit: pagination.limit };
      const activeRole = isDedicatedScreen ? fixedRole : roleFilter;
      if (activeRole) params.role = activeRole;
      if (debouncedSearch) params.search = debouncedSearch;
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
  }, [pagination.page, pagination.limit, fixedRole, roleFilter, debouncedSearch, isDedicatedScreen]);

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
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Action failed';
      setActionError(msg);
    } finally {
      setActionLoading(null);
    }
  };

  // Manual apply for generic (non-dedicated) screen only
  const applyFilters = () => {
    setDebouncedSearch(search.trim());
    setPagination(p => ({ ...p, page: 1 }));
    const params = {};
    if (roleFilter) params.role = roleFilter;
    setSearchParams(params, { replace: true });
  };

  // Dynamic title/subtitle based on mode
  let title = 'User Management';
  let subtitle = 'Search, block, and manage platform users';
  if (fixedRole === 'fan') {
    title = 'Fans Registered';
    subtitle = 'All registered fans on the platform';
  } else if (fixedRole === 'creator') {
    title = 'Creators Registered';
    subtitle = 'All registered creators on the platform';
  }

  return (
    <AdminLayout title={title} subtitle={subtitle}>
      <section className="admin-section">
        {actionError && (
          <div className="admin-error">
            <HugeiconsIcon icon={AlertCircleIcon} size={16} />
            {actionError}
          </div>
        )}

        <div className="admin-filters">
          <input
            type="text"
            className={`tns-text-field admin-search${isDedicatedScreen ? ' admin-search--full' : ''}`}
            placeholder="Search by email or username…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (!isDedicatedScreen && e.key === 'Enter') applyFilters(); }}
          />
          {!isDedicatedScreen && (
            <>
              <select
                className="tns-text-field admin-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All roles</option>
                <option value="fan">Fans</option>
                <option value="creator">Creators</option>
              </select>
              <button type="button" className="btn-secondary" onClick={applyFilters}>
                <HugeiconsIcon icon={Search01Icon} size={16} />
                Search
              </button>
            </>
          )}
        </div>

        {usersLoading ? (
          <div className="admin-loading">
            <div className="admin-loading-spinner" />
            <span>Loading users…</span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  {!isDedicatedScreen && <th>Role</th>}
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr className="admin-empty-row"><td colSpan={isDedicatedScreen ? 4 : 5}>No users found</td></tr>
                ) : users.map((u) => {
                  const id = `${u.role}_${u.id}`;
                  const loadingThis = actionLoading === id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="admin-user-cell">
                          {u.avatarUrl ? (
                            <img src={u.avatarUrl} alt={u.userName} className="admin-user-avatar" />
                          ) : (
                            <div className="admin-user-avatar admin-user-avatar--fallback">
                              {(u.userName || '?').charAt(0).toUpperCase()}
                            </div>
                          )}
                          {u.userName}
                        </div>
                      </td>
                      <td>{u.email}</td>
                      {!isDedicatedScreen && <td><span className="admin-role-badge">{u.role}</span></td>}
                      <td>
                        <span className={`admin-badge ${u.isActive ? 'active' : 'blocked'}`}>
                          <span className="admin-badge-dot" />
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
                          <HugeiconsIcon icon={u.isActive ? SecurityBlockIcon : UserCheck01Icon} size={15} />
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
              <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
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
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
            </button>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

export default UserManagement;
