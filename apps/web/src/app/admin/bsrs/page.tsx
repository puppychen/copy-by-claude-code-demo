'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { useApi } from '@/hooks/useApi';
import { bsrsApi } from '@/lib/api';

// Risk level colors
const riskLevelColors: Record<string, string> = {
  '正常': 'bg-green-100 text-green-800',
  '輕度': 'bg-yellow-100 text-yellow-800',
  '中度': 'bg-orange-100 text-orange-800',
  '重度': 'bg-red-100 text-red-800',
};

interface BSRSRecord {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  user?: { name: string; email: string };
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number | null;
  totalScore: number;
  riskLevel: string;
  createdAt: string;
}

interface PaginatedResponse {
  data: BSRSRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function BSRSPage() {
  const { token, isAuthenticated } = useApi();
  const [records, setRecords] = useState<BSRSRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch records
  const fetchRecords = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await bsrsApi.getAll(token, {
        page,
        limit: 10,
        search: searchTerm || undefined,
      });
      setRecords(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入 BSRS 紀錄失敗');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, searchTerm]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRecords();
    }
  }, [isAuthenticated, fetchRecords]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(1);
        fetchRecords();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Filter records by risk level (client-side filter for selected tab)
  const filteredRecords = selectedRiskLevel
    ? records.filter((r) => r.riskLevel === selectedRiskLevel)
    : records;

  // Calculate statistics
  const stats = {
    total: records.length,
    normal: records.filter((r) => r.riskLevel === '正常').length,
    mild: records.filter((r) => r.riskLevel === '輕度').length,
    moderate: records.filter((r) => r.riskLevel === '中度').length,
    severe: records.filter((r) => r.riskLevel === '重度').length,
  };

  const columns = [
    {
      key: 'userName',
      header: '使用者',
      render: (record: BSRSRecord) => record.user?.name || record.userName || '-',
    },
    {
      key: 'createdAt',
      header: '填寫時間',
      render: (record: BSRSRecord) => new Date(record.createdAt).toLocaleString('zh-TW'),
    },
    { key: 'q1', header: 'Q1' },
    { key: 'q2', header: 'Q2' },
    { key: 'q3', header: 'Q3' },
    { key: 'q4', header: 'Q4' },
    { key: 'q5', header: 'Q5' },
    {
      key: 'q6',
      header: 'Q6',
      render: (record: BSRSRecord) => (
        <span>{record.q6 !== null ? record.q6 : '-'}</span>
      ),
    },
    { key: 'totalScore', header: '總分' },
    {
      key: 'riskLevel',
      header: '風險等級',
      render: (record: BSRSRecord) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            riskLevelColors[record.riskLevel] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {record.riskLevel}
        </span>
      ),
    },
  ];

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">BSRS系統</h1>
        <button className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          匯出數據
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Statistics cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">總填寫數</div>
          <div className="text-2xl font-semibold text-gray-900">{stats.total}</div>
        </div>
        <div className="bg-green-50 rounded-lg shadow p-4">
          <div className="text-sm text-green-600">正常</div>
          <div className="text-2xl font-semibold text-green-700">{stats.normal}</div>
        </div>
        <div className="bg-yellow-50 rounded-lg shadow p-4">
          <div className="text-sm text-yellow-600">輕度</div>
          <div className="text-2xl font-semibold text-yellow-700">{stats.mild}</div>
        </div>
        <div className="bg-orange-50 rounded-lg shadow p-4">
          <div className="text-sm text-orange-600">中度</div>
          <div className="text-2xl font-semibold text-orange-700">{stats.moderate}</div>
        </div>
        <div className="bg-red-50 rounded-lg shadow p-4">
          <div className="text-sm text-red-600">重度</div>
          <div className="text-2xl font-semibold text-red-700">{stats.severe}</div>
        </div>
      </div>

      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="搜尋使用者..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setSelectedRiskLevel('')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedRiskLevel === ''
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {['正常', '輕度', '中度', '重度'].map((level) => (
          <button
            key={level}
            onClick={() => setSelectedRiskLevel(level)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedRiskLevel === level
                ? riskLevelColors[level]
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* BSRS info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">簡式健康量表 (BSRS-5) 說明</h3>
        <div className="text-sm text-blue-700 space-y-1">
          <p>Q1: 睡眠困難 | Q2: 感覺緊張不安 | Q3: 覺得容易苦惱或動怒</p>
          <p>Q4: 感覺憂鬱、心情低落 | Q5: 覺得比不上別人 | Q6: 有自殺的想法 (選填)</p>
          <p className="mt-2">
            <strong>評分標準：</strong>0-5分 正常 | 6-9分 輕度 | 10-14分 中度 | 15分以上 重度
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredRecords}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}
