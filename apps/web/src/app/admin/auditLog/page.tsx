'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { useApi } from '@/hooks/useApi';
import { auditLogsApi } from '@/lib/api';

// Action type colors
const actionColors: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
};

// Action type labels
const actionLabels: Record<string, string> = {
  CREATE: '新增',
  UPDATE: '更新',
  DELETE: '刪除',
};

interface AuditLog {
  id: string;
  operatorId: string;
  operatorName?: string;
  operator?: { name: string };
  action: string;
  tableName: string;
  recordId: string;
  oldData: any;
  newData: any;
  createdAt: string;
}

interface PaginatedResponse {
  data: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function AuditLogPage() {
  const { token, isAuthenticated } = useApi();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');

  // Fetch logs
  const fetchLogs = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await auditLogsApi.getAll(token, {
        page,
        limit: 10,
        action: selectedAction || undefined,
      });
      setLogs(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入系統紀錄失敗');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, selectedAction]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchLogs();
    }
  }, [isAuthenticated, fetchLogs]);

  // Reset page when filter changes
  useEffect(() => {
    setPage(1);
  }, [selectedAction]);

  const columns = [
    {
      key: 'operatorId',
      header: '操作者ID',
      render: (log: AuditLog) => (
        <span className="font-mono text-xs text-gray-500 truncate max-w-[200px] block">
          {log.operatorId}
        </span>
      ),
    },
    {
      key: 'operatorName',
      header: '操作者姓名',
      render: (log: AuditLog) => log.operator?.name || log.operatorName || '-',
    },
    {
      key: 'action',
      header: '動作',
      render: (log: AuditLog) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            actionColors[log.action] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {actionLabels[log.action] || log.action}
        </span>
      ),
    },
    {
      key: 'tableName',
      header: '表單',
      render: (log: AuditLog) => (
        <span className="text-teal-600 hover:underline cursor-pointer">
          {log.tableName}
        </span>
      ),
    },
    {
      key: 'oldData',
      header: '異動資料',
      render: (log: AuditLog) => (
        <button
          onClick={() => {
            setSelectedLog(log);
            setIsModalOpen(true);
          }}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </button>
      ),
    },
    {
      key: 'createdAt',
      header: '操作時間',
      render: (log: AuditLog) => new Date(log.createdAt).toLocaleString('zh-TW'),
    },
  ];

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">系統編輯紀錄</h1>
        <button className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          匯出資料
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Action filter */}
      <div className="flex gap-2">
        <button
          onClick={() => setSelectedAction('')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedAction === ''
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {Object.entries(actionLabels).map(([action, label]) => (
          <button
            key={action}
            onClick={() => setSelectedAction(action)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedAction === action
                ? actionColors[action]
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="異動資料詳情"
        size="lg"
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">操作者</label>
                <p className="mt-1 text-gray-900">
                  {selectedLog.operator?.name || selectedLog.operatorName || '-'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">動作</label>
                <p className="mt-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      actionColors[selectedLog.action] || 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {actionLabels[selectedLog.action] || selectedLog.action}
                  </span>
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">表單</label>
                <p className="mt-1 text-gray-900">{selectedLog.tableName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">記錄ID</label>
                <p className="mt-1 text-gray-900 font-mono text-sm">{selectedLog.recordId}</p>
              </div>
            </div>

            {selectedLog.oldData && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">舊資料</label>
                <pre className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-800 overflow-auto">
                  {JSON.stringify(selectedLog.oldData, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.newData && (
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">新資料</label>
                <pre className="bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-800 overflow-auto">
                  {JSON.stringify(selectedLog.newData, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-500">操作時間</label>
              <p className="mt-1 text-gray-900">
                {new Date(selectedLog.createdAt).toLocaleString('zh-TW')}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
