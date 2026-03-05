'use client';

import React, { useState } from 'react';

export default function StoryBoardPage() {
  const [inputValue, setInputValue] = useState('');
  const [checkboxValue, setCheckboxValue] = useState(false);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">UI 元件庫</h1>
      </div>

      {/* ActionButton */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">ActionButton</h2>
        <button className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700">
          按我
        </button>
      </div>

      {/* AddressInput */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">AddressInput</h2>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">地址</label>
          <div className="flex gap-2">
            <input
              type="text"
              value="屏東縣"
              disabled
              className="px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
            />
            <select className="px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500">
              <option>請選擇</option>
              <option>屏東市</option>
              <option>潮州鎮</option>
              <option>東港鎮</option>
              <option>恆春鎮</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="請輸入"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
          />
        </div>
      </div>

      {/* AgreeTerms */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">AgreeTerms</h2>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={checkboxValue}
            onChange={(e) => setCheckboxValue(e.target.checked)}
            className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
          />
          <span className="ml-2 text-sm text-gray-700">
            我同意 <a href="#" className="text-teal-600 hover:underline">某某條列</a>
          </span>
        </label>
      </div>

      {/* ArticleCard */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">ArticleCard</h2>
        <div className="border rounded-lg overflow-hidden max-w-sm">
          <div className="h-40 bg-gray-200 flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="p-4">
            <h3 className="font-medium text-gray-900">標題</h3>
            <div className="mt-2 flex items-center justify-between">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-100 text-teal-800">
                類別
              </span>
              <span className="text-sm text-gray-500">組別</span>
            </div>
          </div>
        </div>
      </div>

      {/* Badge */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Badge</h2>
        <div className="flex gap-2 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            gray
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            green
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            red
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            blue
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
            amber
          </span>
        </div>
      </div>

      {/* Input */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Input</h2>
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Text Input</label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="請輸入文字"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Disabled Input</label>
            <input
              type="text"
              disabled
              placeholder="已停用"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Select */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Select</h2>
        <div className="max-w-md">
          <label className="block text-sm font-medium text-gray-700 mb-1">選擇項目</label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500">
            <option>請選擇</option>
            <option>選項一</option>
            <option>選項二</option>
            <option>選項三</option>
          </select>
        </div>
      </div>

      {/* Toggle */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Toggle</h2>
        <label className="flex items-center cursor-pointer">
          <div className="relative">
            <input type="checkbox" className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
          </div>
          <span className="ml-3 text-sm font-medium text-gray-900">Toggle switch</span>
        </label>
      </div>
    </div>
  );
}
