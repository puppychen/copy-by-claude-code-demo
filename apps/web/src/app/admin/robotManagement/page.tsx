'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { useApi } from '@/hooks/useApi';
import { chatbotRulesApi } from '@/lib/api';

// Match types
const matchTypes = [
  { id: 'EXACT', label: '完全相符' },
  { id: 'PARTIAL', label: '部分相符' },
];

// Response types
const responseTypes = [
  { id: 'TEXT', label: '文字' },
  { id: 'IMAGE', label: '圖片' },
  { id: 'FLEX', label: '圖文選單' },
];

interface Response {
  id?: string;
  type: string;
  content: string;
  order: number;
}

interface ChatbotRule {
  id: string;
  keywords: string[];
  priority: number;
  matchType: string;
  isEnabled: boolean;
  responses: Response[];
  createdAt?: string;
}

interface PaginatedResponse {
  data: ChatbotRule[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function RobotManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [rules, setRules] = useState<ChatbotRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ChatbotRule | null>(null);
  const [formData, setFormData] = useState({
    keywords: '',
    priority: 100,
    matchType: 'PARTIAL',
    isEnabled: true,
    responses: [{ type: 'TEXT', content: '', order: 0 }] as Response[],
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch rules
  const fetchRules = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const response: PaginatedResponse = await chatbotRulesApi.getAll(token, {
        page,
        limit: 10,
        search: searchTerm || undefined,
      });
      setRules(response.data || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入規則失敗');
      setRules([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, searchTerm]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRules();
    }
  }, [isAuthenticated, fetchRules]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        setPage(1);
        fetchRules();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const columns = [
    {
      key: 'keywords',
      header: '關鍵字',
      render: (rule: ChatbotRule) => (
        <div className="flex flex-wrap gap-1">
          {(rule.keywords || []).map((keyword, i) => (
            <span
              key={i}
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
            >
              {keyword}
            </span>
          ))}
        </div>
      ),
    },
    { key: 'priority', header: '優先度' },
    {
      key: 'matchType',
      header: '比對類型',
      render: (rule: ChatbotRule) => {
        const type = matchTypes.find((t) => t.id === rule.matchType);
        return type?.label || rule.matchType;
      },
    },
    {
      key: 'responses',
      header: '回覆數量',
      render: (rule: ChatbotRule) => `${(rule.responses || []).length} 則`,
    },
    {
      key: 'isEnabled',
      header: '狀態',
      render: (rule: ChatbotRule) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            rule.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {rule.isEnabled ? '啟用' : '停用'}
        </span>
      ),
    },
  ];

  const handleCreate = () => {
    setEditingRule(null);
    setFormData({
      keywords: '',
      priority: 100,
      matchType: 'PARTIAL',
      isEnabled: true,
      responses: [{ type: 'TEXT', content: '', order: 0 }],
    });
    setIsModalOpen(true);
  };

  const handleEdit = (rule: ChatbotRule) => {
    setEditingRule(rule);
    setFormData({
      keywords: (rule.keywords || []).join(', '),
      priority: rule.priority,
      matchType: rule.matchType,
      isEnabled: rule.isEnabled,
      responses: (rule.responses || []).map((r) => ({ type: r.type, content: r.content, order: r.order })),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (rule: ChatbotRule) => {
    if (!confirm('確定要刪除此規則嗎？')) return;

    try {
      await chatbotRulesApi.delete(token, rule.id);
      fetchRules();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleToggle = async (rule: ChatbotRule) => {
    try {
      await chatbotRulesApi.toggle(token, rule.id);
      fetchRules();
    } catch (err) {
      alert(err instanceof Error ? err.message : '切換狀態失敗');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const keywords = formData.keywords.split(',').map((k) => k.trim()).filter(Boolean);
    const data = {
      keywords,
      priority: formData.priority,
      matchType: formData.matchType,
      isEnabled: formData.isEnabled,
      responses: formData.responses.map((r, i) => ({
        type: r.type,
        content: r.content,
        order: i,
      })),
    };

    try {
      if (editingRule) {
        await chatbotRulesApi.update(token, editingRule.id, data);
      } else {
        await chatbotRulesApi.create(token, data);
      }
      setIsModalOpen(false);
      fetchRules();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const addResponse = () => {
    setFormData((prev) => ({
      ...prev,
      responses: [...prev.responses, { type: 'TEXT', content: '', order: prev.responses.length }],
    }));
  };

  const removeResponse = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      responses: prev.responses.filter((_, i) => i !== index),
    }));
  };

  const updateResponse = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      responses: prev.responses.map((r, i) =>
        i === index ? { ...r, [field]: value } : r
      ),
    }));
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">聊天機器人管理</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
            匯出
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700"
          >
            新增規則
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
          placeholder="搜尋關鍵字..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={rules}
        loading={loading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        actions={(rule) => (
          <div className="flex gap-2">
            <button
              onClick={() => handleToggle(rule)}
              className={rule.isEnabled ? 'text-yellow-600 hover:text-yellow-900' : 'text-green-600 hover:text-green-900'}
            >
              {rule.isEnabled ? '停用' : '啟用'}
            </button>
            <button
              onClick={() => handleEdit(rule)}
              className="text-teal-600 hover:text-teal-900"
            >
              編輯
            </button>
            <button
              onClick={() => handleDelete(rule)}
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
        title={editingRule ? '編輯規則' : '新增規則'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              關鍵字 <span className="text-gray-400">(多個關鍵字請用逗號分隔)</span>
            </label>
            <input
              type="text"
              value={formData.keywords}
              onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              placeholder="例如：你好, 哈囉, Hi"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                優先度 <span className="text-gray-400">(數字越小優先度越高)</span>
              </label>
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                min={1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                比對類型
              </label>
              <select
                value={formData.matchType}
                onChange={(e) => setFormData({ ...formData, matchType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              >
                {matchTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                自動回覆訊息
              </label>
              <button
                type="button"
                onClick={addResponse}
                className="text-sm text-teal-600 hover:text-teal-700"
              >
                + 新增回覆
              </button>
            </div>
            <div className="space-y-3">
              {formData.responses.map((response, index) => (
                <div key={index} className="border rounded-md p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">回覆 {index + 1}</span>
                    {formData.responses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeResponse(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        移除
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">訊息類型</label>
                    <select
                      value={response.type}
                      onChange={(e) => updateResponse(index, 'type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                    >
                      {responseTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      {response.type === 'TEXT' ? '文字內容' : response.type === 'IMAGE' ? '圖片網址' : 'Flex Message JSON'}
                    </label>
                    <textarea
                      value={response.content}
                      onChange={(e) => updateResponse(index, 'content', e.target.value)}
                      rows={response.type === 'FLEX' ? 6 : 3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                      required
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isEnabled"
              checked={formData.isEnabled}
              onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
              className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
            />
            <label htmlFor="isEnabled" className="text-sm text-gray-700">
              啟用此規則
            </label>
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
              {submitting ? '處理中...' : (editingRule ? '更新' : '建立')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
