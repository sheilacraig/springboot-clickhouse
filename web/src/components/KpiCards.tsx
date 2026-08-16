import React from 'react';
import { Database, Server, Clock, AlertTriangle } from 'lucide-react';

interface KpiCardsProps {
  totalRows: number;
  serviceCount: number;
  avgLatency: number;
  errorRate: number;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  totalRows,
  serviceCount,
  avgLatency,
  errorRate
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4.5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">总日志存储行数</span>
          <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
            <Database className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-white tracking-tight font-mono">
          {totalRows.toLocaleString()}
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-emerald-400 font-medium">MergeTree</span> 列式高倍压缩
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4.5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">监控微服务</span>
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Server className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-white tracking-tight font-mono">
          {serviceCount} <span className="text-sm font-normal text-slate-400">个服务</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-indigo-400 font-medium">LowCardinality</span> 字典优化
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4.5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">全站平均延迟</span>
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-white tracking-tight font-mono">
          {avgLatency.toFixed(1)} <span className="text-sm font-normal text-slate-400">ms</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-cyan-400 font-medium">avg(duration_ms)</span> 毫秒级汇总
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4.5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider">系统错误率 (&gt;=500)</span>
          <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className={`text-2xl font-black tracking-tight font-mono ${errorRate > 3 ? 'text-rose-400' : 'text-emerald-400'}`}>
          {errorRate.toFixed(2)}%
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-rose-400 font-medium">countIf</span> 条件聚合统计
        </div>
      </div>
    </div>
  );
};
