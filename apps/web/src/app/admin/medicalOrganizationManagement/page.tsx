'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { useApi } from '@/hooks/useApi';
import { medicalOrganizationsApi } from '@/lib/api';

// Organization types
const orgTypes = [
  { id: 'all', label: '全部' },
  { id: '醫院', label: '醫院' },
  { id: '西醫', label: '西醫' },
  { id: '中醫', label: '中醫' },
  { id: '牙醫', label: '牙醫' },
  { id: '藥局', label: '藥局' },
  { id: '中心', label: '中心' },
  { id: '衛生所', label: '衛生所' },
];

// Vaccine types
const vaccineTypes = [
  'M痘疫苗',
  '卡介苗',
  '肺炎鏈球菌疫苗',
  '流感疫苗',
  '常規疫苗',
  '新冠肺炎疫苗',
  'HPV公費疫苗',
];

// Service types
const serviceTypes = [
  '戒菸',
  'ICOPE評估醫事單位',
  '代謝症候群防治機構',
  '成人健檢之醫療院所',
];

interface MedicalOrg {
  id: string;
  name: string;
  type: string;
  address: string;
  phone: string;
  vaccines: string[];
  services: string[];
  createdAt?: string;
}

interface PaginatedResponse {
  data: MedicalOrg[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function MedicalOrganizationManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [orgs, setOrgs] = useState<MedicalOrg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [selectedVaccine, setSelectedVaccine] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<MedicalOrg | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '醫院',
    address: '',
    phone: '',
    vaccines: [] as string[],
    services: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch organizations
  const fetchOrgs = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await medicalOrganizationsApi.getAll(token, {
        page,
        limit: 10,
        search: searchTerm || undefined,
        type: activeType !== 'all' ? activeType : undefined,
        vaccine: selectedVaccine || undefined,
        service: selectedService || undefined,
      });
      setOrgs(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入機構失敗');
      setOrgs([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, searchTerm, activeType, selectedVaccine, selectedService]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrgs();
    }
  }, [isAuthenticated, fetchOrgs]);

  // Debounce search and reset page on filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(1);
        fetchOrgs();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, activeType, selectedVaccine, selectedService]);

  const columns = [
    { key: 'name', header: '機構名稱' },
    { key: 'type', header: '類型' },
    { key: 'address', header: '地址' },
    { key: 'phone', header: '電話' },
    {
      key: 'vaccines',
      header: '疫苗服務',
      render: (org: MedicalOrg) => (
        <div className="flex flex-wrap gap-1">
          {(org.vaccines || []).slice(0, 2).map((v) => (
            <span key={v} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
              {v}
            </span>
          ))}
          {(org.vaccines || []).length > 2 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              +{org.vaccines.length - 2}
            </span>
          )}
        </div>
      ),
    },
  ];

  const handleCreate = () => {
    setEditingOrg(null);
    setFormData({
      name: '',
      type: '醫院',
      address: '',
      phone: '',
      vaccines: [],
      services: [],
    });
    setIsModalOpen(true);
  };

  const handleEdit = (org: MedicalOrg) => {
    setEditingOrg(org);
    setFormData({
      name: org.name,
      type: org.type,
      address: org.address,
      phone: org.phone,
      vaccines: [...(org.vaccines || [])],
      services: [...(org.services || [])],
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (org: MedicalOrg) => {
    if (!confirm(`確定要刪除「${org.name}」嗎？`)) return;

    try {
      await medicalOrganizationsApi.delete(token, org.id);
      fetchOrgs();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingOrg) {
        await medicalOrganizationsApi.update(token, editingOrg.id, formData);
      } else {
        await medicalOrganizationsApi.create(token, formData);
      }
      setIsModalOpen(false);
      fetchOrgs();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleVaccine = (vaccine: string) => {
    setFormData((prev) => ({
      ...prev,
      vaccines: prev.vaccines.includes(vaccine)
        ? prev.vaccines.filter((v) => v !== vaccine)
        : [...prev.vaccines, vaccine],
    }));
  };

  const toggleService = (service: string) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service],
    }));
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">就醫資訊管理</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
            匯出
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700"
          >
            新增機構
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
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="搜尋機構名稱或地址..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <select
            value={selectedVaccine}
            onChange={(e) => setSelectedVaccine(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="">全部疫苗</option>
            {vaccineTypes.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="">全部服務</option>
            {serviceTypes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <FilterTabs
          tabs={orgTypes}
          activeTab={activeType}
          onTabChange={setActiveType}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={orgs}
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
        title={editingOrg ? '編輯醫療機構' : '新增醫療機構'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                機構名稱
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
                機構類型
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              >
                {orgTypes.slice(1).map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              地址
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              電話
            </label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              疫苗服務
            </label>
            <div className="flex flex-wrap gap-2">
              {vaccineTypes.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => toggleVaccine(v)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    formData.vaccines.includes(v)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              其他服務
            </label>
            <div className="flex flex-wrap gap-2">
              {serviceTypes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleService(s)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    formData.services.includes(s)
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {s}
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
