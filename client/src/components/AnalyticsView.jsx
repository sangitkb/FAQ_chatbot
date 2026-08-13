import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HelpCircle, AlertTriangle, ThumbsUp, ThumbsDown, RefreshCw } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

export default function AnalyticsView() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/analytics`);
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 gap-2">
        <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
        <span className="text-xs font-semibold text-slate-600">Loading analytics...</span>
      </div>
    );
  }

  const positiveFeedback = stats?.feedback_summary?.find((f) => f.feedback === 'positive')?.count || 0;
  const negativeFeedback = stats?.feedback_summary?.find((f) => f.feedback === 'negative')?.count || 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 border-l-4 border-l-blue-600">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total User Queries</span>
          <p className="text-3xl font-extrabold text-slate-900">{stats?.total_queries || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 border-l-4 border-l-amber-500">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Low Confidence (&lt; threshold)</span>
          <p className="text-3xl font-extrabold text-amber-600">{stats?.low_conf_queries || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 border-l-4 border-l-emerald-500">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Positive Feedback</span>
          <p className="text-3xl font-extrabold text-emerald-600 flex items-center gap-2">
            <ThumbsUp className="w-5 h-5" />
            {positiveFeedback}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 border-l-4 border-l-rose-500">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Negative Feedback</span>
          <p className="text-3xl font-extrabold text-rose-600 flex items-center gap-2">
            <ThumbsDown className="w-5 h-5" />
            {negativeFeedback}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Asked Questions */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            Most Frequently Asked Questions
          </h3>
          <div className="space-y-3">
            {(!stats?.top_questions || stats.top_questions.length === 0) ? (
              <p className="text-xs text-slate-400 py-4">No query logs recorded yet.</p>
            ) : (
              stats.top_questions.map((q, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-800 font-medium line-clamp-1 flex-1 pr-2">{q.user_question}</span>
                  <div className="flex items-center gap-2 font-mono shrink-0">
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
                      {q.frequency}x
                    </span>
                    <span className="text-slate-500 text-[10px]">
                      {(q.avg_confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Confidence / Unanswered Questions Log */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Unanswered / Low-Confidence Log
          </h3>
          <div className="space-y-3">
            {(!stats?.unanswered_queries || stats.unanswered_queries.length === 0) ? (
              <p className="text-xs text-slate-400 py-4">No low confidence queries flagged.</p>
            ) : (
              stats.unanswered_queries.map((q) => (
                <div key={q.id} className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-amber-700 font-semibold">
                    <span className="font-mono">Log ID #{q.id}</span>
                    <span className="font-mono">Score: {(q.confidence_score * 100).toFixed(1)}%</span>
                  </div>
                  <p className="font-semibold text-slate-800">{q.user_question}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
