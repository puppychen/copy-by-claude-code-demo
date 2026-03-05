'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useApi } from '@/hooks/useApi';
import { measurementsApi } from '@/lib/api';

// Measurement types
const measurementTypes = [
  { id: 'BLOOD_PRESSURE', label: '血壓', color: 'bg-red-100 text-red-800', icon: '❤️' },
  { id: 'BLOOD_SUGAR', label: '血糖', color: 'bg-green-100 text-green-800', icon: '🍬' },
  { id: 'BODY_TEMP', label: '體溫', color: 'bg-teal-100 text-teal-800', icon: '🌡️' },
  { id: 'PULSE', label: '脈搏', color: 'bg-purple-100 text-purple-800', icon: '💗' },
  { id: 'BLOOD_OXYGEN', label: '血氧', color: 'bg-yellow-100 text-yellow-800', icon: '🫁' },
];

interface User {
  id: string;
  name: string;
  measurementCount?: number;
}

interface Measurement {
  id: string;
  type: string;
  value: number;
  value2?: number;
  unit: string;
  measuredAt: string;
}

export default function MeasurementManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [users, setUsers] = useState<User[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMeasurements, setLoadingMeasurements] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState('BLOOD_PRESSURE');

  // Fetch users
  const fetchUsers = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response = await measurementsApi.getUsers(token, {
        limit: 100,
        search: searchTerm || undefined,
      });
      setUsers(response.data || response || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入使用者失敗');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [token, searchTerm]);

  // Fetch measurements for selected user
  const fetchMeasurements = useCallback(async () => {
    if (!token || !selectedUserId) return;

    setLoadingMeasurements(true);
    try {
      const response = await measurementsApi.getByUser(token, selectedUserId, selectedType);
      setMeasurements(response.data || response || []);
    } catch (err) {
      console.error('載入量測資料失敗:', err);
      setMeasurements([]);
    } finally {
      setLoadingMeasurements(false);
    }
  }, [token, selectedUserId, selectedType]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
    }
  }, [isAuthenticated, fetchUsers]);

  useEffect(() => {
    if (selectedUserId) {
      fetchMeasurements();
    }
  }, [selectedUserId, selectedType, fetchMeasurements]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        fetchUsers();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const selectedUser = users.find((u) => u.id === selectedUserId);

  const getUnit = (type: string) => {
    switch (type) {
      case 'BLOOD_PRESSURE': return 'mmHg';
      case 'BLOOD_SUGAR': return 'mg/dL';
      case 'BODY_TEMP': return '°C';
      case 'PULSE': return 'bpm';
      case 'BLOOD_OXYGEN': return '%';
      default: return '';
    }
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">生理量測紀錄系統</h1>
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

      {/* Main content */}
      <div className="flex gap-6">
        {/* User list panel */}
        <div className="w-80 flex-shrink-0">
          <div className="bg-white rounded-lg shadow">
            {/* Search */}
            <div className="p-4 border-b">
              <input
                type="text"
                placeholder="搜尋姓名"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              />
            </div>

            {/* User list */}
            <div className="max-h-[600px] overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500">載入中...</div>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={`w-full px-4 py-3 text-left border-b hover:bg-gray-50 transition-colors ${
                      selectedUserId === user.id
                        ? 'bg-amber-50 border-l-4 border-l-amber-400'
                        : ''
                    }`}
                  >
                    <span className="text-gray-900">{user.name}</span>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">暫無資料</div>
              )}
            </div>
          </div>
        </div>

        {/* Measurement data panel */}
        <div className="flex-1">
          {selectedUserId ? (
            <div className="bg-white rounded-lg shadow p-6">
              {/* User name */}
              <h2 className="text-xl font-medium text-gray-900 mb-4">
                {selectedUser?.name} 的生理量測數據
              </h2>

              {/* Type tabs */}
              <div className="flex gap-2 mb-6 flex-wrap">
                {measurementTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedType === type.id
                        ? type.color
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type.icon} {type.label}
                  </button>
                ))}
              </div>

              {/* Measurements table */}
              {loadingMeasurements ? (
                <div className="text-center py-12 text-gray-500">載入中...</div>
              ) : measurements.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          量測時間
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {selectedType === 'BLOOD_PRESSURE' ? '收縮壓' : '數值'}
                        </th>
                        {selectedType === 'BLOOD_PRESSURE' && (
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            舒張壓
                          </th>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          單位
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {measurements.map((m) => (
                        <tr key={m.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(m.measuredAt).toLocaleString('zh-TW')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                            {m.value}
                          </td>
                          {selectedType === 'BLOOD_PRESSURE' && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                              {m.value2}
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {m.unit || getUnit(selectedType)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  暫無錄得數據
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 flex items-center justify-center h-64">
              <p className="text-gray-500">請先從左邊列表選擇使用者</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
