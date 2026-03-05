'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { useApi } from '@/hooks/useApi';
import { casesApi, organizationsApi } from '@/lib/api';

// Case status options
const caseStatuses = [
  { id: 'all', label: '全部' },
  { id: 'PENDING', label: '待派案' },
  { id: 'DESIGNATED', label: '指定派案' },
  { id: 'ACCEPTED', label: '已接案' },
  { id: 'CLOSED', label: '已結案' },
  { id: 'INELIGIBLE', label: '不符合資格' },
  { id: 'NO_NEED', label: '評估後無需求' },
  { id: 'DECEASED', label: '已去世' },
];

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  DESIGNATED: 'bg-blue-100 text-blue-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-800',
  INELIGIBLE: 'bg-red-100 text-red-800',
  NO_NEED: 'bg-orange-100 text-orange-800',
  DECEASED: 'bg-gray-300 text-gray-700',
};

interface Case {
  id: string;
  status: string;
  serviceType: string;
  applicantName: string;
  applicantOrg: string;
  applicantPhone: string;
  clientName: string;
  clientGender: string;
  clientIdNumber: string;
  clientBirthday: string;
  clientAddress: string;
  hasTube: boolean;
  tubeType?: string;
  createdAt: string;
  assignedOrgId?: string;
  assignedOrg?: { id: string; name: string };
}

interface Organization {
  id: string;
  name: string;
}

interface PaginatedResponse {
  data: Case[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function CaseManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [cases, setCases] = useState<Case[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch cases
  const fetchCases = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await casesApi.getAll(token, {
        page,
        limit: 10,
        status: activeStatus !== 'all' ? activeStatus : undefined,
      });
      setCases(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入案件失敗');
      setCases([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, activeStatus]);

  // Fetch organizations for assignment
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
      fetchCases();
      fetchOrganizations();
    }
  }, [isAuthenticated, fetchCases, fetchOrganizations]);

  // Reset page when filter changes
  useEffect(() => {
    setPage(1);
  }, [activeStatus]);

  const columns = [
    { key: 'serviceType', header: '案件分類' },
    { key: 'clientName', header: '個案姓名' },
    { key: 'clientGender', header: '性別' },
    { key: 'applicantOrg', header: '申請單位' },
    {
      key: 'status',
      header: '狀態',
      render: (c: Case) => {
        const status = caseStatuses.find((s) => s.id === c.status);
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[c.status] || 'bg-gray-100 text-gray-800'}`}>
            {status?.label || c.status}
          </span>
        );
      },
    },
    {
      key: 'assignedOrg',
      header: '派案單位',
      render: (c: Case) => c.assignedOrg?.name || '-',
    },
    {
      key: 'createdAt',
      header: '申請日期',
      render: (c: Case) => new Date(c.createdAt).toLocaleDateString('zh-TW'),
    },
  ];

  const handleViewDetail = (c: Case) => {
    setSelectedCase(c);
    setIsDetailModalOpen(true);
  };

  const handleStatusChange = async (caseId: string, newStatus: string) => {
    setSubmitting(true);
    try {
      await casesApi.updateStatus(token, caseId, newStatus);
      fetchCases();
      if (selectedCase?.id === caseId) {
        setSelectedCase({ ...selectedCase, status: newStatus });
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : '更新狀態失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = (c: Case) => {
    setSelectedCase(c);
    setSelectedOrgId('');
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = async () => {
    if (!selectedCase || !selectedOrgId) return;

    setSubmitting(true);
    try {
      await casesApi.assign(token, selectedCase.id, selectedOrgId);
      await casesApi.updateStatus(token, selectedCase.id, 'DESIGNATED');
      setIsAssignModalOpen(false);
      fetchCases();
    } catch (err) {
      alert(err instanceof Error ? err.message : '派案失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (c: Case) => {
    if (!confirm(`確定要刪除此案件嗎？`)) return;

    try {
      await casesApi.delete(token, c.id);
      fetchCases();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">案件管理</h1>
        <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
          匯出
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Status Tabs */}
      <div className="overflow-x-auto">
        <FilterTabs
          tabs={caseStatuses}
          activeTab={activeStatus}
          onTabChange={setActiveStatus}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={cases}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        onRowClick={handleViewDetail}
        actions={(c) => (
          <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); handleViewDetail(c); }}
              className="text-teal-600 hover:text-teal-900"
            >
              詳情
            </button>
            {c.status === 'PENDING' && (
              <button
                onClick={(e) => { e.stopPropagation(); handleAssign(c); }}
                className="text-blue-600 hover:text-blue-900"
              >
                派案
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(c); }}
              className="text-red-600 hover:text-red-900"
            >
              刪除
            </button>
          </div>
        )}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="案件詳情"
        size="xl"
      >
        {selectedCase && (
          <div className="space-y-6">
            {/* Status and Actions */}
            <div className="flex items-center justify-between pb-4 border-b">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">狀態：</span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[selectedCase.status] || 'bg-gray-100 text-gray-800'}`}>
                  {caseStatuses.find((s) => s.id === selectedCase.status)?.label || selectedCase.status}
                </span>
              </div>
              <div className="flex gap-2">
                {selectedCase.status === 'PENDING' && (
                  <button
                    onClick={() => {
                      setIsDetailModalOpen(false);
                      handleAssign(selectedCase);
                    }}
                    className="px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    disabled={submitting}
                  >
                    派案
                  </button>
                )}
                {selectedCase.status === 'DESIGNATED' && (
                  <button
                    onClick={() => handleStatusChange(selectedCase.id, 'ACCEPTED')}
                    className="px-3 py-1 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                    disabled={submitting}
                  >
                    接案
                  </button>
                )}
                {selectedCase.status === 'ACCEPTED' && (
                  <button
                    onClick={() => handleStatusChange(selectedCase.id, 'CLOSED')}
                    className="px-3 py-1 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-700"
                    disabled={submitting}
                  >
                    結案
                  </button>
                )}
              </div>
            </div>

            {/* Case Info */}
            <div className="grid grid-cols-2 gap-6">
              {/* Applicant Info */}
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900 border-b pb-2">申請人資訊</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">申請人：</span>
                    <span className="ml-2">{selectedCase.applicantName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">申請單位：</span>
                    <span className="ml-2">{selectedCase.applicantOrg}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">聯絡電話：</span>
                    <span className="ml-2">{selectedCase.applicantPhone}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">申請日期：</span>
                    <span className="ml-2">{new Date(selectedCase.createdAt).toLocaleDateString('zh-TW')}</span>
                  </div>
                </div>
              </div>

              {/* Client Info */}
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900 border-b pb-2">個案資訊</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">個案姓名：</span>
                    <span className="ml-2">{selectedCase.clientName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">性別：</span>
                    <span className="ml-2">{selectedCase.clientGender}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">身分證字號：</span>
                    <span className="ml-2">{selectedCase.clientIdNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">出生日期：</span>
                    <span className="ml-2">{selectedCase.clientBirthday}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">居住地址：</span>
                    <span className="ml-2">{selectedCase.clientAddress}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">管路裝置：</span>
                    <span className="ml-2">{selectedCase.hasTube ? `有 (${selectedCase.tubeType})` : '無'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignment Info */}
            {selectedCase.assignedOrg?.name && (
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900 border-b pb-2">派案資訊</h3>
                <div className="text-sm">
                  <span className="text-gray-500">派案單位：</span>
                  <span className="ml-2">{selectedCase.assignedOrg.name}</span>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div className="flex justify-end pt-4">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                關閉
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Assign Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="派案"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            為案件 <strong>{selectedCase?.clientName}</strong> 選擇派案單位
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              選擇單位
            </label>
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">請選擇...</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={submitting}
            >
              取消
            </button>
            <button
              onClick={handleAssignSubmit}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50"
              disabled={submitting || !selectedOrgId}
            >
              {submitting ? '處理中...' : '確認派案'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
