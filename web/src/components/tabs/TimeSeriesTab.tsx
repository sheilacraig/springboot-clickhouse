import React from 'react';
import type { HourlyBucketStat, MovingAvgStat } from '../../types/api';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { TrendingUp, Activity, Filter } from 'lucide-react';

interface TimeSeriesTabProps {
  hourlyBuckets: HourlyBucketStat[];
  movingAvgList: MovingAvgStat[];
  selectedService: string;
  onServiceChange: (service: string) => void;
}

export const TimeSeriesTab: React.FC<TimeSeriesTabProps> = ({
  hourlyBuckets,
  movingAvgList,
  selectedService,
  onServiceChange
}) => {
  const chartData = hourlyBuckets.map((item) => {
    const rawTime = item.timeBucket || item.time_bucket || '';
    const displayTime = rawTime.length >= 16 ? rawTime.substring(11, 16) : rawTime;
    return {
      time: displayTime,
      qps: Number(item.qpsVolume ?? item.qps_volume ?? 0),
      errors: Number(item.errorCount ?? item.error_count ?? 0),
      avgLatency: Number(item.avgDuration ?? item.avg_duration ?? 0)
    };
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 24 小时 QPS 与错误趋势图表 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              24 小时 QPS 流量与异常时序分桶分布
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              基于 <code className="text-sky-400 bg-sky-950/40 px-1 rounded font-mono">toStartOfHour(event_time)</code> 时间窗口统计
            </p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
            Time Series
          </span>
        </div>

        <div className="h-72 w-full pt-2">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              暂无时序数据
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorQps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorErrors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="qps"
                  name="小时请求量 (QPS)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorQps)"
                />
                <Area
                  type="monotone"
                  dataKey="errors"
                  name="错误数 (5xx)"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorErrors)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 3 小时滑动平均窗口分析 */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              3 小时滑动平均窗口分析 (Window Functions)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              利用 <code className="text-cyan-400 bg-cyan-950/40 px-1 rounded font-mono">avg(count()) OVER (ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code> 平滑毛刺
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400">切换服务:</span>
            <select
              value={selectedService}
              onChange={(e) => onServiceChange(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="order-service">order-service</option>
              <option value="user-service">user-service</option>
              <option value="payment-service">payment-service</option>
              <option value="inventory-service">inventory-service</option>
              <option value="gateway-service">gateway-service</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">服务名称</th>
                <th className="py-2.5 px-3">时间窗口 (Hour)</th>
                <th className="py-2.5 px-3">当小时实际请求量</th>
                <th className="py-2.5 px-3">3小时滑动平均 (平滑基线)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {movingAvgList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500 font-sans">
                    暂无滑动平均数据
                  </td>
                </tr>
              ) : (
                movingAvgList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 font-sans font-bold text-white">
                      {item.serviceName || item.service_name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{item.hourly}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        {Number(item.hourlyReqCount ?? item.hourly_req_count ?? 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-cyan-400">
                      {Number(item.movingAvg3hReqCount ?? item.moving_avg_3h_req_count ?? 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
