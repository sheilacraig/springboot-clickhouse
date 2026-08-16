import React from 'react';
import type { JsonAggregationStat, ArrayJoinStat, JsonExtractStat } from '../../types/api';
import { FileJson, Tag, MapPin, Crown } from 'lucide-react';

interface JsonTabProps {
  jsonAggregation: JsonAggregationStat[];
  arrayJoinList: ArrayJoinStat[];
  jsonExtractList: JsonExtractStat[];
}

export const JsonTab: React.FC<JsonTabProps> = ({
  jsonAggregation,
  arrayJoinList,
  jsonExtractList
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 城市画像 x VIP 交叉统计 */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                城市画像与 VIP 交叉分析 (JSON 多维下钻)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                基于 <code className="text-emerald-400 bg-emerald-950/40 px-1 rounded font-mono">JSONExtractString(extra_json, 'location', 'city')</code>
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              JSON Agg
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">城市</th>
                  <th className="py-2.5 px-3">VIP 属性</th>
                  <th className="py-2.5 px-3">请求总量</th>
                  <th className="py-2.5 px-3">平均耗时</th>
                  <th className="py-2.5 px-3">错误率</th>
                  <th className="py-2.5 px-3">重试次数</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {jsonAggregation.map((item, idx) => {
                  const isVip =
                    item.isVip === true ||
                    item.isVip === 1 ||
                    item.is_vip === true ||
                    item.is_vip === 1;
                  const totalReqs = Number(item.totalRequests ?? item.total_requests ?? 0);
                  const avgD = Number(item.avgDuration ?? item.avg_duration ?? 0);
                  const errRate = Number(item.errorRatePercent ?? item.error_rate_percent ?? 0);
                  const retryC = Number(item.avgRetryCount ?? item.avg_retry_count ?? 0);

                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-sans font-bold text-white">
                        {item.city || item.CITY}
                      </td>
                      <td className="py-2.5 px-3">
                        {isVip ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px]">
                            <Crown className="w-3 h-3" /> VIP
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[11px]">
                            普通
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {totalReqs.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-400">
                        {avgD} ms
                      </td>
                      <td className="py-2.5 px-3 text-rose-400 font-bold">
                        {errRate}%
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {retryC}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 数组扁平化展开 ARRAY JOIN */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-purple-400" />
                业务标签频次与耗时分析 (ARRAY JOIN)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                <code className="text-purple-400 bg-purple-950/40 px-1 rounded font-mono">ARRAY JOIN tags AS tag</code> 展开统计
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Array Flatten
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">业务标签 (Tag)</th>
                  <th className="py-2.5 px-3">关联请求总量</th>
                  <th className="py-2.5 px-3">该标签平均耗时</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {arrayJoinList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                        #{item.tag || item.TAG}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-white">
                      {Number(item.totalTaggedRequests ?? item.total_tagged_requests ?? 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-cyan-400">
                      {item.avgDuration ?? item.avg_duration} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* JSON 原始提取样本 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <FileJson className="w-4 h-4 text-cyan-400" />
              JSON 属性字段提取明细
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              使用 <code className="text-cyan-400 bg-cyan-950/40 px-1 rounded font-mono">JSONExtractString / JSONExtractInt / JSONExtractBool</code>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">日志 ID</th>
                <th className="py-2.5 px-3">设备型号</th>
                <th className="py-2.5 px-3">浏览器</th>
                <th className="py-2.5 px-3">VIP 用户</th>
                <th className="py-2.5 px-3">重试次数</th>
                <th className="py-2.5 px-3">所在城市</th>
                <th className="py-2.5 px-3">业务错误码</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {jsonExtractList.map((item, idx) => {
                const isVip =
                  item.isVip === true ||
                  item.isVip === 1 ||
                  item.is_vip === true ||
                  item.is_vip === 1;
                const errCode = item.errorCode || item.error_code;
                const lId = item.logId || item.log_id || '';
                const rCount = item.retryCount ?? item.retry_count ?? 0;
                return (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 text-slate-500 text-[11px] truncate max-w-[120px]">
                      {lId.substring(0, 8)}...
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{item.device || item.DEVICE}</td>
                    <td className="py-2.5 px-3 text-slate-300">{item.browser || item.BROWSER}</td>
                    <td className="py-2.5 px-3">
                      {isVip ? (
                        <span className="text-amber-400 font-semibold">VIP</span>
                      ) : (
                        <span className="text-slate-500">普通</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{rCount}</td>
                    <td className="py-2.5 px-3 font-sans text-white">{item.city || item.CITY || '-'}</td>
                    <td className="py-2.5 px-3">
                      {errCode ? (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[11px]">
                          {errCode}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
