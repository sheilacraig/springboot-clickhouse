import React from 'react';
import type { MaterializedViewStat, ServiceQualityStat } from '../../types/api';
import { Sparkles, Layers } from 'lucide-react';

interface DashboardTabProps {
  mvStats: MaterializedViewStat[];
  qualityStats: ServiceQualityStat[];
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ mvStats, qualityStats }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 物化视图实时预聚合 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                实时物化视图聚合大盘 (Materialized View)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                基于 <code className="text-emerald-400 bg-emerald-950/40 px-1 rounded font-mono">app_log.service_hourly_stats</code> 预聚合引擎
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              AggregatingMergeTree
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">请求总量</th>
                  <th className="py-2.5 px-3">错误数</th>
                  <th className="py-2.5 px-3">错误率</th>
                  <th className="py-2.5 px-3">均耗时</th>
                  <th className="py-2.5 px-3">最大耗时</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {mvStats.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                      暂无物化视图数据，请点击上方“生成假数据”
                    </td>
                  </tr>
                ) : (
                  mvStats.map((item, idx) => {
                    const sName = item.serviceName || item.service_name || '-';
                    const reqs = Number(item.totalRequests ?? item.total_requests ?? 0);
                    const errs = Number(item.totalErrors ?? item.total_errors ?? 0);
                    const rate = Number(item.errorRate ?? item.error_rate ?? 0);
                    const avgD = Number(item.avgDuration ?? item.avg_duration ?? 0);
                    const maxD = Number(item.maxDuration ?? item.max_duration ?? 0);

                    return (
                      <tr key={idx} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-3 font-sans font-bold text-white">{sName}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                            {reqs.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">
                          {errs > 0 ? <span className="text-rose-400 font-bold">{errs}</span> : '0'}
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          <span className={rate > 3 ? 'text-rose-400' : 'text-emerald-400'}>
                            {rate}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{avgD} ms</td>
                        <td className="py-2.5 px-3 text-amber-400">{maxD} ms</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 微服务质量条件聚合 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                多维服务质量分析 (Conditional Aggregation)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                单次扫描计算 <code className="text-cyan-400 bg-cyan-950/40 px-1 rounded font-mono">countIf / sumIf / avgIf</code>
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              OLAP 算子
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">200 成功</th>
                  <th className="py-2.5 px-3">4xx 异常</th>
                  <th className="py-2.5 px-3">5xx 错误</th>
                  <th className="py-2.5 px-3">成功均耗时</th>
                  <th className="py-2.5 px-3">异常均耗时</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {qualityStats.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  qualityStats.map((item, idx) => {
                    const sName = item.serviceName || item.service_name || '-';
                    const s200 = Number(item.successCount ?? item.success_count ?? 0);
                    const s4xx = Number(item.clientErrorCount ?? item.client_error_count ?? 0);
                    const s5xx = Number(item.serverErrorCount ?? item.server_error_count ?? 0);
                    const sAvg = Number(item.successAvgDurationMs ?? item.success_avg_duration_ms ?? 0);
                    const eAvg = Number(item.errorAvgDurationMs ?? item.error_avg_duration_ms ?? 0);

                    return (
                      <tr key={idx} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-3 font-sans font-bold text-white">{sName}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {s200.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-amber-400">{s4xx}</td>
                        <td className="py-2.5 px-3 text-rose-400 font-bold">{s5xx}</td>
                        <td className="py-2.5 px-3 text-emerald-300">{sAvg} ms</td>
                        <td className="py-2.5 px-3 text-rose-300">{eAvg} ms</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
