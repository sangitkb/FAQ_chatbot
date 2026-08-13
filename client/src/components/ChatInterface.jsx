import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Send,
  Sparkles,
  Bot,
  User,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  HelpCircle,
  Building,
  RefreshCw,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const QUICK_PROMPTS = [
  'What are the B.Tech admission eligibility criteria?',
  'What are the hostel curfew and in-out timings?',
  'What is the annual tuition fee for B.Tech?',
  'How many books can I borrow from the library?',
  'When do campus placement drives start?',
  'What is the minimum exam attendance requirement?',
];

export default function ChatInterface({ threshold, onOpenContactModal }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hello! I am CampusQuery AI. Ask me anything about admissions, course fees, hostel rules, exams, scholarships, or campus facilities!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedSources, setExpandedSources] = useState({});
  const [feedbackSent, setFeedbackSent] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const toggleSource = (msgId) => {
    setExpandedSources((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleSend = async (textToSend) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    const userMsgId = Date.now().toString();
    const userMessage = {
      id: userMsgId,
      sender: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/query`, {
        question: queryText,
        threshold: parseFloat(threshold),
        session_id: 'session_' + Math.floor(Math.random() * 10000),
      });

      const botMsgId = (Date.now() + 1).toString();
      const botMessage = {
        id: botMsgId,
        sender: 'bot',
        log_id: res.data.log_id,
        text: res.data.answer,
        sources: res.data.sources || [],
        confidenceScore: res.data.confidence_score,
        isLowConfidence: res.data.is_low_confidence,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('Query request failed:', err);
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "I'm having trouble connecting to the college server. Please make sure the backend server is running on port 5000.",
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (logId, msgId, type) => {
    if (!logId || feedbackSent[msgId]) return;
    try {
      await axios.post(`${API_BASE}/feedback`, { log_id: logId, feedback: type });
      setFeedbackSent((prev) => ({ ...prev, [msgId]: type }));
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-400 flex items-center justify-center shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              CampusQuery Assistant
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                RAG v1.0
              </span>
            </h2>
            <p className="text-xs text-slate-500">Semantic Search + Grounded LLM Answers</p>
          </div>
        </div>

        <button
          onClick={onOpenContactModal}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 shadow-sm transition"
        >
          <Building className="w-3.5 h-3.5 text-blue-600" />
          Campus Contact
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-blue-600 border border-slate-200'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Bubble Container */}
            <div className="space-y-2 max-w-[85%]">
              <div
                className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                }`}
              >
                {/* Low Confidence Warning */}
                {msg.isLowConfidence && (
                  <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Low Confidence Match (&lt; {threshold})</span>
                      No exact official FAQ matched your query closely. Below is a general response.
                    </div>
                  </div>
                )}

                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Footer Meta */}
                <div
                  className={`mt-2 flex items-center justify-between text-[11px] ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  <span>{msg.timestamp}</span>

                  {msg.sender === 'bot' && msg.confidenceScore !== undefined && (
                    <span className="font-mono text-slate-500">
                      Score: {(msg.confidenceScore * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>

              {/* Sources Section (Bot Only) */}
              {msg.sender === 'bot' && msg.sources && msg.sources.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-3 text-xs shadow-sm">
                  <button
                    onClick={() => toggleSource(msg.id)}
                    className="flex items-center justify-between w-full text-slate-700 hover:text-blue-600 font-medium transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                      Retrieved FAQ Sources ({msg.sources.length})
                    </span>
                    {expandedSources[msg.id] ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {expandedSources[msg.id] && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                      {msg.sources.map((src, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-lg bg-blue-50/50 border border-blue-100 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                              {src.category}
                            </span>
                            <span className="font-mono text-[10px] text-blue-700 font-bold">
                              Match: {(src.score * 100).toFixed(1)}%
                            </span>
                          </div>
                          <p className="font-semibold text-slate-900">{src.question}</p>
                          <p className="text-slate-600 text-[11px] line-clamp-2">{src.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Feedback Buttons */}
              {msg.sender === 'bot' && msg.log_id && (
                <div className="flex items-center justify-end gap-2 text-xs text-slate-400">
                  <span className="text-[11px]">Was this helpful?</span>
                  <button
                    onClick={() => handleFeedback(msg.log_id, msg.id, 'positive')}
                    disabled={feedbackSent[msg.id]}
                    className={`p-1 rounded hover:bg-slate-200 transition ${
                      feedbackSent[msg.id] === 'positive'
                        ? 'text-emerald-600 font-bold'
                        : 'hover:text-slate-700'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleFeedback(msg.log_id, msg.id, 'negative')}
                    disabled={feedbackSent[msg.id]}
                    className={`p-1 rounded hover:bg-slate-200 transition ${
                      feedbackSent[msg.id] === 'negative'
                        ? 'text-rose-600 font-bold'
                        : 'hover:text-slate-700'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                  {feedbackSent[msg.id] && (
                    <span className="text-[10px] text-emerald-600 font-semibold">Recorded!</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-3 mr-auto max-w-md">
            <div className="w-9 h-9 rounded-xl bg-white text-blue-600 border border-slate-200 flex items-center justify-center shrink-0 shadow-sm">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-none bg-white border border-slate-200 shadow-sm flex items-center gap-3">
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
              <span className="text-xs text-slate-600 font-medium">
                Embedding question &amp; searching vector database...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="px-6 py-2.5 bg-white border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
        <span className="text-xs font-semibold text-slate-500 shrink-0">Suggested:</span>
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="text-xs whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-slate-700 border border-slate-200 transition shrink-0 font-medium"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CampusQuery (e.g. What are the hostel fees?)"
            className="flex-1 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 focus:bg-white transition"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 text-white rounded-xl shadow-md shadow-blue-600/20 transition flex items-center justify-center shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
