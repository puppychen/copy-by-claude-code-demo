'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { useApi } from '@/hooks/useApi';
import { organizationsApi } from '@/lib/api';

// Service types for filtering
const serviceTypes = [
  { id: 'all', label: '全部' },
  { id: '居醫', label: '居醫' },
  { id: '牙醫', label: '牙醫' },
  { id: '居護', label: '居護' },
  { id: '藥事', label: '藥事' },
  { id: '營養', label: '營養' },
  { id: '心理', label: '心理' },
  { id: '復能', label: '復能' },
  { id: '長照', label: '長照' },
];

interface Organization {
  id: string;
  name: string;
  serviceTypes: string[];
  createdAt: string;
}

interface PaginatedResponse {
  data: Organization[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function OrganizationManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [formData, setFormData] = useState({ name: '', serviceTypes: [] as string[] });
  const [submitting, setSubmitting] = useState(false);

  // Fetch organizations
  const fetchOrganizations = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await organizationsApi.getAll(token, {
        page,
        limit: 10,
        search: searchTerm || undefined,
        serviceType: activeFilter !== 'all' ? activeFilter : undefined,
      });
      setOrganizations(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入組別失敗');
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, searchTerm, activeFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrganizations();
    }
  }, [isAuthenticated, fetchOrganizations]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(1);
        fetchOrganizations();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, activeFilter]);

  const columns = [
    { key: 'name', header: '組別名稱' },
    {
      key: 'serviceTypes',
      header: '服務類型',
      render: (org: Organization) => (
        <div className="flex flex-wrap gap-1">
          {(org.serviceTypes || []).map((type) => (
            <span
              key={type}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800"
            >
              {type}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: '建立日期',
      render: (org: Organization) => new Date(org.createdAt).toLocaleDateString('zh-TW'),
    },
  ];

  const handleCreate = () => {
    setEditingOrg(null);
    setFormData({ name: '', serviceTypes: [] });
    setIsModalOpen(true);
  };

  const handleEdit = (org: Organization) => {
    setEditingOrg(org);
    setFormData({ name: org.name, serviceTypes: [...(org.serviceTypes || [])] });
    setIsModalOpen(true);
  };

  const handleDelete = async (org: Organization) => {
    if (!confirm(`確定要刪除「${org.name}」嗎？`)) return;

    try {
      await organizationsApi.delete(token, org.id);
      fetchOrganizations();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingOrg) {
        await organizationsApi.update(token, editingOrg.id, formData);
      } else {
        await organizationsApi.create(token, formData);
      }
      setIsModalOpen(false);
      fetchOrganizations();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleServiceType = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      serviceTypes: prev.serviceTypes.includes(type)
        ? prev.serviceTypes.filter((t) => t !== type)
        : [...prev.serviceTypes, type],
    }));
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">業務組別管理</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
            匯出
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700"
          >
            新增組別
          </button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="搜尋組別名稱..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
          />
        </div>
        <FilterTabs
          tabs={serviceTypes}
          activeTab={activeFilter}
          onTabChange={setActiveFilter}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={organizations}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        actions={(org) => (
          <div className="flex gap-2">
            <button
              onClick={() => handleEdit(org)}
              className="text-teal-600 hover:text-teal-900"
            >
              編輯
            </button>
            <button
              onClick={() => handleDelete(org)}
              className="text-red-600 hover:text-red-900"
            >
              刪除
            </button>
          </div>
        )}
      />

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingOrg ? '編輯業務組別' : '新增業務組別'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              組別名稱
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              服務類型
            </label>
            <div className="flex flex-wrap gap-2">
              {serviceTypes.slice(1).map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => toggleServiceType(type.id)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    formData.serviceTypes.includes(type.id)
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </button>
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
              {submitting ? '處理中...' : (editingOrg ? '更新' : '建立')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
