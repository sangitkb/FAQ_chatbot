import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Plus,
  Trash2,
  Edit2,
  Upload,
  RefreshCw,
  Search,
  CheckCircle,
  AlertCircle,
  Database,
  SlidersHorizontal,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';
const CATEGORIES = ['All', 'Admissions', 'Fees', 'Hostel', 'Exams', 'Library', 'Placements'];

export default function AdminDashboard({ threshold, setThreshold }) {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusMsg, setStatusMsg] = useState(null);

  // Form State (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [formCategory, setFormCategory] = useState('Admissions');
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');

  // CSV Upload State
  const [csvFile, setCsvFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchFaqs();
  }, [selectedCategory, search]);

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (search.trim()) params.search = search.trim();

      const res = await axios.get(`${API_BASE}/faqs`, { params });
      setFaqs(res.data.faqs || []);
    } catch (err) {
      console.error('Failed to fetch FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (faq = null) => {
    if (faq) {
      setEditingFaq(faq);
      setFormCategory(faq.category);
      setFormQuestion(faq.question);
      setFormAnswer(faq.answer);
    } else {
      setEditingFaq(null);
      setFormCategory('Admissions');
      setFormQuestion('');
      setFormAnswer('');
    }
    setIsModalOpen(true);
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!formQuestion.trim() || !formAnswer.trim()) return;

    try {
      if (editingFaq) {
        await axios.put(`${API_BASE}/faqs/${editingFaq.id}`, {
          category: formCategory,
          question: formQuestion,
          answer: formAnswer,
        });
        showStatus('FAQ updated and re-embedded successfully!');
      } else {
        await axios.post(`${API_BASE}/faqs`, {
          category: formCategory,
          question: formQuestion,
          answer: formAnswer,
        });
        showStatus('New FAQ added and embedded!');
      }
      setIsModalOpen(false);
      fetchFaqs();
    } catch (err) {
      console.error('Failed to save FAQ:', err);
      showStatus('Error saving FAQ: ' + (err.response?.data?.error || err.message), true);
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ entry?')) return;
    try {
      await axios.delete(`${API_BASE}/faqs/${id}`);
      showStatus('FAQ deleted successfully.');
      fetchFaqs();
    } catch (err) {
      console.error('Failed to delete FAQ:', err);
      showStatus('Failed to delete FAQ.', true);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    const formData = new FormData();
    formData.append('file', csvFile);

    setUploading(true);
    try {
      const res = await axios.post(`${API_BASE}/faqs/bulk-upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showStatus(`Bulk Upload Complete! ${res.data.inserted} added.`);
      setCsvFile(null);
      fetchFaqs();
    } catch (err) {
      console.error('Bulk upload error:', err);
      showStatus('CSV bulk upload failed.', true);
    } finally {
      setUploading(false);
    }
  };

  const handleReembedAll = async () => {
    if (!window.confirm('Re-calculate embeddings for all FAQs? This may take a minute.')) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/faqs/reembed-all`);
      showStatus(res.data.message);
    } catch (err) {
      showStatus('Re-embedding failed.', true);
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (msg, isError = false) => {
    setStatusMsg({ msg, isError });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Alert status notification */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between transition ${
            statusMsg.isError
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMsg.isError ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <CheckCircle className="w-5 h-5" />
            )}
            <span className="text-xs font-semibold">{statusMsg.msg}</span>
          </div>
        </div>
      )}

      {/* Control Toolbar & Config */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Similarity Threshold Config */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              Cosine Similarity Threshold
            </span>
            <span className="font-mono text-xs text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              {threshold}
            </span>
          </div>
          <input
            type="range"
            min="0.10"
            max="0.80"
            step="0.05"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <p className="text-[11px] text-slate-500">
            Queries matching below {threshold} trigger low confidence fallback.
          </p>
        </div>

        {/* CSV Bulk Upload */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Upload className="w-4 h-4 text-blue-600" />
            Bulk CSV Import
          </span>
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            />
            <button
              onClick={handleCsvUpload}
              disabled={!csvFile || uploading}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shrink-0"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500">Columns: category, question, answer</p>
        </div>

        {/* System Vector Maintenance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600" />
            Vector Re-indexing
          </span>
          <button
            onClick={handleReembedAll}
            disabled={loading}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Re-calculate All FAQ Embeddings
          </button>
        </div>
      </div>

      {/* Main FAQ Data Table Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Campus FAQ Knowledge Base</h2>
            <p className="text-xs text-slate-500">
              Manage knowledge base entries for semantic search and RAG synthesis ({faqs.length} entries)
            </p>
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-md shadow-blue-600/20 transition self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add New FAQ
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-2">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search FAQ text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 text-slate-900 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* FAQs Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3 w-12 text-center">#</th>
                <th className="p-3 w-28">Category</th>
                <th className="p-3">Question</th>
                <th className="p-3">Answer</th>
                <th className="p-3 w-24 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {faqs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-slate-400">
                    No FAQs found matching filters.
                  </td>
                </tr>
              ) : (
                faqs.map((faq, index) => (
                  <tr key={faq.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3 text-center text-slate-400 font-mono">{index + 1}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {faq.category}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-900">{faq.question}</td>
                    <td className="p-3 text-slate-600 line-clamp-2 max-w-md">{faq.answer}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleOpenModal(faq)}
                        className="p-1.5 bg-slate-100 hover:bg-blue-50 text-blue-600 rounded-lg transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteFaq(faq.id)}
                        className="p-1.5 bg-slate-100 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit FAQ Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              {editingFaq ? 'Edit FAQ Entry' : 'Add New FAQ Entry'}
            </h3>

            <form onSubmit={handleSaveFaq} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 focus:outline-none focus:border-blue-600"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. What is the hostel fee?"
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Answer</label>
                <textarea
                  required
                  rows="4"
                  placeholder="Official details and policy answer..."
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs rounded-xl p-2.5 border border-slate-200 focus:outline-none focus:border-blue-600"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20"
                >
                  {editingFaq ? 'Save Changes' : 'Create & Embed'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
