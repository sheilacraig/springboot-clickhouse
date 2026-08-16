import React from 'react';
import type {
  QuantileStat,
  TopKStat,
  CardinalityStat,
  ArgMaxStat,
  TrajectoryStat
} from '../../types/api';
import { Percent, Flame, Users, Target, GitCommit } from 'lucide-react';

interface OlapTabProps {
  quantiles: QuantileStat[];
  topKList: TopKStat[];
  cardinalityList: CardinalityStat[];
  argMaxList: ArgMaxStat[];
  trajectoryList: TrajectoryStat[];
}

export const OlapTab: React.FC<OlapTabProps> = ({
  quantiles,
  topKList,
  cardinalityList,
  argMaxList,
  trajectoryList
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 耗时分位数 SLA 分析 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Percent className="w-4 h-4 text-purple-400" />
                响应耗时分位数分布 (SLA 分析)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                <code className="text-purple-400 bg-purple-950/40 px-1 rounded font-mono">quantiles(0.50, 0.90, 0.95, 0.99, 0.999)(duration_ms)</code>
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Quantiles
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">P50 (中位数)</th>
                  <th className="py-2.5 px-3">P90</th>
                  <th className="py-2.5 px-3">P95</th>
                  <th className="py-2.5 px-3">P99 (长尾)</th>
                  <th className="py-2.5 px-3">P99.9 (极端)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {quantiles.map((item, idx) => {
                  const sName = item.serviceName || item.service_name;
                  const p = item.pLatencies || item.p_latencies || [0, 0, 0, 0, 0];
                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-sans font-bold text-white">
                        {sName}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-400">{p[0]} ms</td>
                      <td className="py-2.5 px-3 text-slate-300">{p[1]} ms</td>
                      <td className="py-2.5 px-3 text-slate-300">{p[2]} ms</td>
                      <td className="py-2.5 px-3 text-amber-400 font-bold">{p[3]} ms</td>
                      <td className="py-2.5 px-3 text-rose-400 font-bold">{p[4]} ms</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top-K 高频热点统计 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                Top-K 高频热点 URI 与高频 IP
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                使用 <code className="text-amber-400 bg-amber-950/40 px-1 rounded font-mono">topK(3)(request_uri)</code> 近似统计
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Top-K
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">Top 3 热点 URI</th>
                  <th className="py-2.5 px-3">Top 3 活跃 IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {topKList.map((item, idx) => {
                  const sName = item.serviceName || item.service_name;
                  const uris = item.top3HotUris || item.top3_hot_uris || [];
                  const ips = item.top3ActiveIps || item.top3_active_ips || [];
                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-sans font-bold text-white">
                        {sName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 space-y-0.5">
                        {uris.map((u, i) => (
                          <div key={i} className="text-[11px] font-mono text-cyan-300 truncate max-w-[220px]">
                            {u}
                          </div>
                        ))}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 space-y-0.5">
                        {ips.map((ip, i) => (
                          <span key={i} className="inline-block mr-1 px-1.5 py-0.5 rounded bg-slate-800 text-[11px] text-slate-400">
                            {ip}
                          </span>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 去重基数对比 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                去重基数算法对比 (UV 统计)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                <code className="text-emerald-400 bg-emerald-950/40 px-1 rounded font-mono">uniq (HLL)</code> vs <code className="text-emerald-400 bg-emerald-950/40 px-1 rounded font-mono">uniqExact (精确)</code>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">HLL 近似 (uniq)</th>
                  <th className="py-2.5 px-3">Combined64</th>
                  <th className="py-2.5 px-3">精确去重 (uniqExact)</th>
                  <th className="py-2.5 px-3">估算误差率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {cardinalityList.map((item, idx) => {
                  const sName = item.serviceName || item.service_name;
                  const approx = Number(item.hllApproxUniqueUsers ?? item.hll_approx_unique_users ?? 0);
                  const combined = Number(item.combinedUniqueUsers ?? item.combined_unique_users ?? 0);
                  const exact = Number(item.exactUniqueUsers ?? item.exact_unique_users ?? 0);
                  const err = exact > 0 ? (((Math.abs(approx - exact)) / exact) * 100).toFixed(2) : '0';
                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-sans font-bold text-white">
                        {sName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">{approx.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {combined.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-emerald-400">{exact.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-sky-400">&plusmn;{err}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 极值关联挖掘 argMax / argMin */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-rose-400" />
                最值关联属性挖掘 (argMax / argMin)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                直接定位最慢延迟对应的 <code className="text-rose-400 bg-rose-950/40 px-1 rounded font-mono">request_uri</code> 与 <code className="text-rose-400 bg-rose-950/40 px-1 rounded font-mono">log_id</code>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">微服务</th>
                  <th className="py-2.5 px-3">最大耗时</th>
                  <th className="py-2.5 px-3">最慢接口 URI</th>
                  <th className="py-2.5 px-3">关联 Log ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {argMaxList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 font-sans font-bold text-white">
                      {item.serviceName || item.service_name}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-rose-400">
                      {item.maxDurationMs ?? item.max_duration_ms} ms
                    </td>
                    <td className="py-2.5 px-3 text-cyan-300 truncate max-w-[180px]">
                      {item.slowestUri || item.slowest_uri}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px] truncate max-w-[140px]">
                      {item.slowestLogId || item.slowest_log_id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 用户行为轨迹聚合 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-indigo-400" />
              用户访问轨迹数组聚合 (groupArray / groupUniqArray)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              将用户在分布式微服务流转的多条日志聚合为连续轨迹序列
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            Array Agg
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">用户 ID</th>
                <th className="py-2.5 px-3">总访问频次</th>
                <th className="py-2.5 px-3">流转访问过的微服务 (去重序列)</th>
                <th className="py-2.5 px-3">采样访问路径序列</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {trajectoryList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500 font-sans">
                    暂无用户轨迹数据
                  </td>
                </tr>
              ) : (
                trajectoryList.map((item, idx) => {
                  const uId = item.userId ?? item.user_id;
                  const vCount = item.visitCount ?? item.visit_count;
                  const services = item.visitedServices || item.visited_services || [];
                  const uris = item.recentSampleUris || item.recent_sample_uris || [];
                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-bold text-white">
                        UID: {uId}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {vCount} 次
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        <div className="flex flex-wrap gap-1 items-center">
                          {services.map((s, i) => (
                            <React.Fragment key={i}>
                              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] text-cyan-400">
                                {s}
                              </span>
                              {i < services.length - 1 && <span className="text-slate-600">&rarr;</span>}
                            </React.Fragment>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400 text-[11px] truncate max-w-[340px]">
                        {uris.join('  ➔  ')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
