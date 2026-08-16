import React from 'react';
import { Play, Trash2, RefreshCw } from 'lucide-react';

interface NavbarProps {
  totalCount: number;
  loading: boolean;
  onOpenGenerate: () => void;
  onTruncate: () => void;
  onRefresh: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalCount,
  loading,
  onOpenGenerate,
  onTruncate,
  onRefresh
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-3.5 flex flex-wrap justify-between items-center gap-4">
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-white font-black text-lg tracking-wider">
          CH
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
            ClickHouse 实时日志与 OLAP 统计大盘
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Vite + React + Tailwind
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Spring Boot 3 (Java 21) &middot; MyBatis-Flex &middot; ClickHouse 26.x 官方驱动
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-300">
          <span className={`w-2.5 h-2.5 rounded-full ${loading ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'}`}></span>
          <span>ClickHouse: <strong className="text-white font-mono text-sm">{totalCount.toLocaleString()}</strong> 行日志</span>
        </div>

        <button
          onClick={onOpenGenerate}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-900/30 transition active:scale-95"
        >
          <Play className="w-3.5 h-3.5" />
          生成假数据
        </button>

        <button
          onClick={onTruncate}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold transition active:scale-95"
        >
          <Trash2 className="w-3.5 h-3.5" />
          清空表
        </button>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </button>
      </div>
    </header>
  );
};
