import React, { useState } from 'react';
import type { AccessLog } from '../../types/api';
import { ApiClient } from '../../api/client';
import { Search, Terminal, Code2, Eye, X } from 'lucide-react';

interface LogsTabProps {
  logs: AccessLog[];
  serviceName: string;
  minStatus: number;
  onFilterChange: (service: string, minStatus: number) => void;
  loading: boolean;
}

export const LogsTab: React.FC<LogsTabProps> = ({
  logs,
  serviceName,
  minStatus,
  onFilterChange,
  loading
}) => {
  const [explainData, setExplainData] = useState<any[] | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [selectedJson, setSelectedJson] = useState<string | null>(null);

  const handleExplain = async () => {
    setExplainLoading(true);
    try {
      const plan = await ApiClient.getExplainPlan(1, serviceName);
      setExplainData(plan);
    } catch (err: any) {
      alert('EXPLAIN 执行失败: ' + err.message);
    } finally {
      setExplainLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 筛选过滤工具条 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4.5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">微服务:</span>
            <select
              value={serviceName}
              onChange={(e) => onFilterChange(e.target.value, minStatus)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="order-service">order-service</option>
              <option value="user-service">user-service</option>
              <option value="payment-service">payment-service</option>
              <option value="inventory-service">inventory-service</option>
              <option value="gateway-service">gateway-service</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">最小状态码:</span>
            <select
              value={minStatus}
              onChange={(e) => onFilterChange(serviceName, Number(e.target.value))}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="200">200 (全部)</option>
              <option value="400">400 (仅客户端及服务端错误)</option>
              <option value="500">500 (仅服务端严重错误)</option>
            </select>
          </div>

          <button
            onClick={() => onFilterChange(serviceName, minStatus)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-900/20 transition active:scale-95 disabled:opacity-50"
          >
            <Search className="w-3.5 h-3.5" />
            检索日志
          </button>
        </div>

        <button
          onClick={handleExplain}
          disabled={explainLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition active:scale-95"
        >
          <Terminal className="w-3.5 h-3.5" />
          {explainLoading ? '分析中...' : '分析 EXPLAIN indexes = 1 执行计划'}
        </button>
      </div>

      {/* EXPLAIN 结果抽屉 */}
      {explainData && (
        <div className="bg-slate-950 border border-indigo-900/60 rounded-2xl p-5 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-indigo-950">
            <h3 className="text-xs font-bold text-indigo-400 flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              ClickHouse 执行计划分析 (EXPLAIN indexes = 1 AST)
            </h3>
            <button
              onClick={() => setExplainData(null)}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <pre className="bg-[#050811] p-4 rounded-xl text-xs font-mono text-cyan-300 overflow-x-auto max-h-72">
            {JSON.stringify(explainData, null, 2)}
          </pre>
        </div>
      )}

      {/* 日志明细列表 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-400" />
              实时访问日志明细 (Top 20)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              展示包含链路 TraceId、毫秒耗时、状态码、Array 标签与 JSON 结构
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">时间</th>
                <th className="py-2.5 px-3">微服务</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">URI</th>
                <th className="py-2.5 px-3">状态码</th>
                <th className="py-2.5 px-3">耗时</th>
                <th className="py-2.5 px-3">用户ID</th>
                <th className="py-2.5 px-3">标签 (Tags)</th>
                <th className="py-2.5 px-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 font-sans">
                    未检索到符合条件的日志
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => {
                  const status = log.statusCode ?? 200;
                  const statusClass =
                    status >= 500
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : status >= 400
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 text-slate-400 text-[11px] whitespace-nowrap">
                        {log.eventTime ? log.eventTime.replace('T', ' ') : '-'}
                      </td>
                      <td className="py-2.5 px-3 font-sans font-bold text-white">{log.serviceName}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-[11px]">
                          {log.requestMethod}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-cyan-300 truncate max-w-[200px]">{log.requestUri}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${statusClass}`}>
                          {status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-white">{log.durationMs} ms</td>
                      <td className="py-2.5 px-3 text-slate-400">{log.userId}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex gap-1 flex-wrap">
                          {(log.tags || []).map((t, ti) => (
                            <span key={ti} className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-400">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => setSelectedJson(log.extraJson ?? null)}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-cyan-400 border border-slate-700 transition"
                        >
                          查看 JSON
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON 查看弹窗 */}
      {selectedJson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                Extra JSON 原始负载
              </h3>
              <button
                onClick={() => setSelectedJson(null)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <pre className="bg-slate-950 p-4 rounded-xl text-xs font-mono text-cyan-300 overflow-y-auto max-h-96 border border-slate-800">
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(selectedJson), null, 2);
                } catch {
                  return selectedJson;
                }
              })()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
