'use client';

import React from 'react';

export default function DatabaseManagementPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">資料庫備份管理</h1>
      </div>

      {/* Backup info */}
      <div className="bg-white rounded-lg shadow max-w-2xl mx-auto">
        <div className="p-8 text-center space-y-6">
          {/* Info text */}
          <p className="text-gray-600">
            系統每日 00:00 自動備份，備份檔保留 186 天。
          </p>

          {/* Action button */}
          <button
            onClick={() => {
              // In production, this would link to the database backend
              alert('此功能需要管理員權限');
            }}
            className="inline-flex items-center px-6 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            前往資料庫後台
          </button>
        </div>
      </div>

      {/* Additional info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
        <h3 className="text-sm font-medium text-blue-800 mb-2">備份說明</h3>
        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
          <li>系統會自動於每日凌晨 00:00 進行完整資料庫備份</li>
          <li>備份檔案會保留 186 天，超過期限會自動刪除</li>
          <li>如需手動備份或還原，請聯繫系統管理員</li>
          <li>資料庫後台僅限總管理員權限使用</li>
        </ul>
      </div>
    </div>
  );
}
