'use client';

import React from 'react';

export default function SystemInfoPage() {
  const systemInfo = {
    version: '3.9',
    lastUpdate: '2025/12/24',
    recommendedBrowser: 'Google Chrome',
    copyright: 'Copyright © 屏東縣政府衛生局',
    developer: 'PTSHB Development Team',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">系統資訊</h1>
      </div>

      {/* System info card */}
      <div className="bg-white rounded-lg shadow max-w-2xl mx-auto">
        <div className="p-6 space-y-4">
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">系統版本</span>
            <span className="text-gray-900 font-medium">{systemInfo.version}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">最近更新</span>
            <span className="text-gray-900 font-medium">{systemInfo.lastUpdate}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">建議瀏覽器</span>
            <span className="text-gray-900 font-medium">{systemInfo.recommendedBrowser}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">版權</span>
            <span className="text-gray-900 font-medium">{systemInfo.copyright}</span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-gray-600">製作</span>
            <span className="text-gray-900 font-medium">{systemInfo.developer}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
