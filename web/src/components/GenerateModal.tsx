import React, { useState } from 'react';
import { X, Play, Loader2, Sparkles } from 'lucide-react';
import { ApiClient } from '../api/client';

interface GenerateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (count: number, costMs: number) => void;
}

export const GenerateModal: React.FC<GenerateModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [total, setTotal] = useState(200000);
  const [batchSize, setBatchSize] = useState(10000);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setProgress(15);

    const timer = setInterval(() => {
      setProgress((prev) => (prev < 90 ? prev + 15 : prev));
    }, 400);

    try {
      const res = await ApiClient.generateData(total, batchSize);
      clearInterval(timer);
      setProgress(100);

      if (res.status === 'SUCCESS') {
        setTimeout(() => {
          setLoading(false);
          setProgress(0);
          onSuccess(res.insertedTotal, res.costMs);
          onClose();
        }, 500);
      }
    } catch (err: any) {
      clearInterval(timer);
      setLoading(false);
      alert('写入失败: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">一键批量生成假数据</h2>
            <p className="text-xs text-slate-400">JDBC 批量流式写入 ClickHouse 并触发物化视图</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              生成总条数 (Rows)
            </label>
            <input
              type="number"
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
              step={10000}
              min={1000}
              max={1000000}
              disabled={loading}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition font-mono"
            />
            <div className="flex gap-2 mt-2">
              {[50000, 100000, 200000, 500000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTotal(v)}
                  className={`text-[11px] px-2 py-0.5 rounded border ${total === v ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-800/60 border-slate-700 text-slate-400'}`}
                >
                  {v / 10000} 万
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              每批次 Batch Size
            </label>
            <input
              type="number"
              value={batchSize}
              onChange={(e) => setBatchSize(Number(e.target.value))}
              step={1000}
              min={1000}
              max={50000}
              disabled={loading}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition font-mono"
            />
          </div>

          {loading && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ClickHouse 正在极速入库...
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 transition"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs font-bold text-white shadow-lg shadow-emerald-900/30 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  写入中...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  开始极速写入
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
