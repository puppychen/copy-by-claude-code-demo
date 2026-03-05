'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { useApi } from '@/hooks/useApi';
import { usersApi, organizationsApi } from '@/lib/api';

// Role options
const roles = [
  { id: 'ADMIN', label: '總管理' },
  { id: 'ORGANIZATION_STAFF', label: '機構人員' },
  { id: 'DEPARTMENT_STAFF', label: '科室人員' },
];

// Permission options
const permissions = [
  { id: 'business_window', label: '業務窗口資訊' },
  { id: 'health_education', label: '衛教資訊' },
  { id: 'bsrs_scale', label: 'BSRS量表' },
  { id: 'medical_info', label: '就醫資訊管理' },
  { id: 'chatbot', label: '聊天機器人' },
  { id: 'system_info', label: '系統資訊' },
];

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  organization?: { id: string; name: string };
  organizationId?: string;
  createdAt: string;
}

interface Organization {
  id: string;
  name: string;
}

interface PaginatedResponse {
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function UserManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [users, setUsers] = useState<User[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DEPARTMENT_STAFF',
    permissions: [] as string[],
    organizationId: '',
  });
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await usersApi.getAll(token, {
        page,
        limit: 10,
        search: searchTerm || undefined,
      });
      setUsers(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入使用者失敗');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, searchTerm]);

  // Fetch organizations for dropdown
  const fetchOrganizations = useCallback(async () => {
    if (!token) return;

    try {
      const response = await organizationsApi.getAll(token, { limit: 100 });
      setOrganizations(response.data || []);
    } catch (err) {
      console.error('載入組織失敗:', err);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
      fetchOrganizations();
    }
  }, [isAuthenticated, fetchUsers, fetchOrganizations]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(1);
        fetchUsers();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const columns = [
    { key: 'name', header: '姓名' },
    { key: 'email', header: '電子郵件' },
    {
      key: 'role',
      header: '角色',
      render: (user: User) => {
        const role = roles.find((r) => r.id === user.role);
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
            user.role === 'ORGANIZATION_STAFF' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {role?.label || user.role}
          </span>
        );
      },
    },
    {
      key: 'permissions',
      header: '權限',
      render: (user: User) => (
        <div className="flex flex-wrap gap-1">
          {(user.permissions || []).slice(0, 2).map((perm) => {
            const permission = permissions.find((p) => p.id === perm);
            return (
              <span
                key={perm}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-100 text-teal-800"
              >
                {permission?.label || perm}
              </span>
            );
          })}
          {(user.permissions || []).length > 2 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              +{user.permissions.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'organization',
      header: '所屬組別',
      render: (user: User) => user.organization?.name || '-',
    },
    {
      key: 'createdAt',
      header: '建立日期',
      render: (user: User) => new Date(user.createdAt).toLocaleDateString('zh-TW'),
    },
  ];

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'DEPARTMENT_STAFF',
      permissions: [],
      organizationId: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      permissions: [...(user.permissions || [])],
      organizationId: user.organizationId || user.organization?.id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (user: User) => {
    if (!confirm(`確定要刪除「${user.name}」嗎？`)) return;

    try {
      await usersApi.delete(token, user.id);
      fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleResetPassword = (user: User) => {
    setEditingUser(user);
    setNewPassword('');
    setIsPasswordModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingUser) {
        await usersApi.update(token, editingUser.id, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          permissions: formData.permissions,
          organizationId: formData.organizationId || null,
        });
      } else {
        await usersApi.create(token, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          permissions: formData.permissions,
          organizationId: formData.organizationId || null,
        });
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setSubmitting(true);
    try {
      await usersApi.resetPassword(token, editingUser.id, newPassword);
      alert(`已重設 ${editingUser.name} 的密碼`);
      setIsPasswordModalOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : '重設密碼失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const togglePermission = (permId: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter((p) => p !== permId)
        : [...prev.permissions, permId],
    }));
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">帳號管理</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
            匯出
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700"
          >
            新增帳號
          </button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="搜尋姓名或電子郵件..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        actions={(user) => (
          <div className="flex gap-2">
            <button
              onClick={() => handleEdit(user)}
              className="text-teal-600 hover:text-teal-900"
            >
              編輯
            </button>
            <button
              onClick={() => handleResetPassword(user)}
              className="text-yellow-600 hover:text-yellow-900"
            >
              重設密碼
            </button>
            <button
              onClick={() => handleDelete(user)}
              className="text-red-600 hover:text-red-900"
            >
              刪除
            </button>
          </div>
        )}
      />

      {/* User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? '編輯帳號' : '新增帳號'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                姓名
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                電子郵件
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                required
              />
            </div>
          </div>

          {!editingUser && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                密碼
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                required={!editingUser}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                角色
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                所屬組別
              </label>
              <select
                value={formData.organizationId}
                onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">無</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              權限
            </label>
            <div className="grid grid-cols-2 gap-2">
              {permissions.map((perm) => (
                <label key={perm.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(perm.id)}
                    onChange={() => togglePermission(perm.id)}
                    className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <span className="text-sm text-gray-700">{perm.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={submitting}
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? '處理中...' : (editingUser ? '更新' : '建立')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Password Reset Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="重設密碼"
        size="sm"
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">
            為 <strong>{editingUser?.name}</strong> 設定新密碼
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              新密碼
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              required
              minLength={6}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={submitting}
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? '處理中...' : '重設密碼'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
