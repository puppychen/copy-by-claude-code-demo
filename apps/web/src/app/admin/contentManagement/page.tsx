'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useApi } from '@/hooks/useApi';
import { categoriesApi, articlesApi } from '@/lib/api';

interface Article {
  id: string;
  title: string;
  content?: string;
  categoryId?: string;
}

interface Category {
  id: string;
  name: string;
  parentId?: string | null;
  children: Category[];
  articles: Article[];
}

export default function ContentManagementPage() {
  const { token, isAuthenticated } = useApi();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Modal states
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [parentCategoryId, setParentCategoryId] = useState<string | null>(null);

  // Form data
  const [categoryName, setCategoryName] = useState('');
  const [articleData, setArticleData] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories tree
  const fetchCategories = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      const data = await categoriesApi.getTree(token);
      // Handle both array response and object with data property
      const categoriesData = Array.isArray(data) ? data : (data.data || []);
      setCategories(categoriesData);
      // Auto-expand first level
      if (categoriesData.length > 0) {
        setExpandedIds(new Set(categoriesData.slice(0, 3).map((c: Category) => c.id)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '載入分類失敗');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated, fetchCategories]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAddCategory = (parentId: string | null = null) => {
    setEditingCategory(null);
    setParentCategoryId(parentId);
    setCategoryName('');
    setIsCategoryModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!confirm(`確定要刪除「${category.name}」及其所有子分類和文章嗎？`)) return;

    try {
      await categoriesApi.delete(token, category.id);
      fetchCategories();
      if (selectedCategory?.id === category.id) {
        setSelectedCategory(null);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleAddArticle = (category: Category) => {
    setSelectedCategory(category);
    setEditingArticle(null);
    setArticleData({ title: '', content: '' });
    setIsArticleModalOpen(true);
  };

  const handleEditArticle = (category: Category, article: Article) => {
    setSelectedCategory(category);
    setEditingArticle(article);
    setArticleData({ title: article.title, content: article.content || '' });
    setIsArticleModalOpen(true);
  };

  const handleDeleteArticle = async (article: Article) => {
    if (!confirm(`確定要刪除「${article.title}」嗎？`)) return;

    try {
      await articlesApi.delete(token, article.id);
      fetchCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingCategory) {
        await categoriesApi.update(token, editingCategory.id, { name: categoryName });
      } else {
        await categoriesApi.create(token, {
          name: categoryName,
          parentId: parentCategoryId,
        });
      }
      setIsCategoryModalOpen(false);
      fetchCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const handleArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;

    setSubmitting(true);
    try {
      if (editingArticle) {
        await articlesApi.update(token, editingArticle.id, articleData);
      } else {
        await articlesApi.create(token, {
          ...articleData,
          categoryId: selectedCategory.id,
        });
      }
      setIsArticleModalOpen(false);
      fetchCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const renderCategory = (category: Category, level: number = 0) => {
    const isExpanded = expandedIds.has(category.id);
    const hasChildren = (category.children?.length > 0) || (category.articles?.length > 0);

    return (
      <div key={category.id} className="select-none">
        <div
          className={`flex items-center gap-2 py-2 px-3 hover:bg-gray-100 rounded-md cursor-pointer group ${
            selectedCategory?.id === category.id ? 'bg-teal-50' : ''
          }`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
          onClick={() => setSelectedCategory(category)}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(category.id);
              }}
              className="w-5 h-5 flex items-center justify-center text-gray-500 hover:text-gray-700"
            >
              {isExpanded ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </button>
          )}
          {!hasChildren && <span className="w-5" />}
          <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
          </svg>
          <span className="flex-1 text-sm text-gray-700">{category.name}</span>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAddCategory(category.id);
              }}
              className="p-1 text-gray-400 hover:text-teal-600"
              title="新增子分類"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEditCategory(category);
              }}
              className="p-1 text-gray-400 hover:text-blue-600"
              title="編輯分類"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteCategory(category);
              }}
              className="p-1 text-gray-400 hover:text-red-600"
              title="刪除分類"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        {isExpanded && (
          <div>
            {(category.children || []).map((child) => renderCategory(child, level + 1))}
            {(category.articles || []).map((article) => (
              <div
                key={article.id}
                className="flex items-center gap-2 py-2 px-3 hover:bg-gray-100 rounded-md cursor-pointer group"
                style={{ paddingLeft: `${(level + 1) * 20 + 12}px` }}
                onClick={() => handleEditArticle(category, article)}
              >
                <span className="w-5" />
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="flex-1 text-sm text-gray-600">{article.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteArticle(article);
                  }}
                  className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100"
                  title="刪除文章"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (!isAuthenticated) {
    return <div className="p-4">請先登入...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">衛教資訊管理</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
            匯出報表
          </button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Tree */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium text-gray-900">分類結構</h2>
            <button
              onClick={() => handleAddCategory()}
              className="px-3 py-1 text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              + 新增分類
            </button>
          </div>
          {loading ? (
            <div className="py-4 text-center text-gray-500">載入中...</div>
          ) : (
            <div className="space-y-1">
              {categories.map((category) => renderCategory(category))}
              {categories.length === 0 && (
                <div className="py-4 text-center text-gray-500">尚無分類</div>
              )}
            </div>
          )}
        </div>

        {/* Selected Category Detail */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          {selectedCategory ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">{selectedCategory.name}</h2>
                <button
                  onClick={() => handleAddArticle(selectedCategory)}
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700"
                >
                  新增文章
                </button>
              </div>
              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-3">文章列表</h3>
                {(selectedCategory.articles || []).length > 0 ? (
                  <div className="space-y-2">
                    {selectedCategory.articles.map((article) => (
                      <div
                        key={article.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-md hover:bg-gray-100 cursor-pointer"
                        onClick={() => handleEditArticle(selectedCategory, article)}
                      >
                        <span className="text-sm text-gray-700">{article.title}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditArticle(selectedCategory, article);
                            }}
                            className="text-teal-600 hover:text-teal-900 text-sm"
                          >
                            編輯
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteArticle(article);
                            }}
                            className="text-red-600 hover:text-red-900 text-sm"
                          >
                            刪除
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">此分類尚無文章</p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              請選擇分類以檢視詳情
            </div>
          )}
        </div>
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={editingCategory ? '編輯分類' : '新增分類'}
        size="sm"
      >
        <form onSubmit={handleCategorySubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              分類名稱
            </label>
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsCategoryModalOpen(false)}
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
              {submitting ? '處理中...' : (editingCategory ? '更新' : '建立')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Article Modal */}
      <Modal
        isOpen={isArticleModalOpen}
        onClose={() => setIsArticleModalOpen(false)}
        title={editingArticle ? '編輯文章' : '新增文章'}
        size="lg"
      >
        <form onSubmit={handleArticleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              文章標題
            </label>
            <input
              type="text"
              value={articleData.title}
              onChange={(e) => setArticleData({ ...articleData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              文章內容
            </label>
            <textarea
              value={articleData.content}
              onChange={(e) => setArticleData({ ...articleData, content: e.target.value })}
              rows={10}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsArticleModalOpen(false)}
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
              {submitting ? '處理中...' : (editingArticle ? '更新' : '建立')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
