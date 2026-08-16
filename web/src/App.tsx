import { useState, useEffect } from 'react';
import { ApiClient } from './api/client';
import type {
  AccessLog,
  MaterializedViewStat,
  ServiceQualityStat,
  HourlyBucketStat,
  MovingAvgStat,
  QuantileStat,
  TopKStat,
  CardinalityStat,
  ArgMaxStat,
  TrajectoryStat,
  JsonAggregationStat,
  ArrayJoinStat,
  JsonExtractStat
} from './types/api';
import { Navbar } from './components/Navbar';
import { KpiCards } from './components/KpiCards';
import { GenerateModal } from './components/GenerateModal';
import { DashboardTab } from './components/tabs/DashboardTab';
import { TimeSeriesTab } from './components/tabs/TimeSeriesTab';
import { OlapTab } from './components/tabs/OlapTab';
import { JsonTab } from './components/tabs/JsonTab';
import { LogsTab } from './components/tabs/LogsTab';
import {
  LayoutDashboard,
  LineChart,
  Target,
  FileJson,
  Terminal,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'timeseries' | 'olap' | 'json' | 'logs'>('dashboard');
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // 全局 KPI 概览数据
  const [overallAvgLatency, setOverallAvgLatency] = useState(0);
  const [overallErrorRate, setOverallErrorRate] = useState(0);

  // 各 Tab 状态数据
  const [mvStats, setMvStats] = useState<MaterializedViewStat[]>([]);
  const [qualityStats, setQualityStats] = useState<ServiceQualityStat[]>([]);
  const [hourlyBuckets, setHourlyBuckets] = useState<HourlyBucketStat[]>([]);
  const [movingAvgList, setMovingAvgList] = useState<MovingAvgStat[]>([]);
  const [selectedService, setSelectedService] = useState('order-service');

  const [quantiles, setQuantiles] = useState<QuantileStat[]>([]);
  const [topKList, setTopKList] = useState<TopKStat[]>([]);
  const [cardinalityList, setCardinalityList] = useState<CardinalityStat[]>([]);
  const [argMaxList, setArgMaxList] = useState<ArgMaxStat[]>([]);
  const [trajectoryList, setTrajectoryList] = useState<TrajectoryStat[]>([]);

  const [jsonAggregation, setJsonAggregation] = useState<JsonAggregationStat[]>([]);
  const [arrayJoinList, setArrayJoinList] = useState<ArrayJoinStat[]>([]);
  const [jsonExtractList, setJsonExtractList] = useState<JsonExtractStat[]>([]);

  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [logFilterService, setLogFilterService] = useState('order-service');
  const [logFilterStatus, setLogFilterStatus] = useState(200);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchGlobalKpi = async () => {
    try {
      const [count, mv] = await Promise.all([
        ApiClient.getTotalCount(),
        ApiClient.getMaterializedViewStats()
      ]);
      setTotalCount(count);

      if (mv && mv.length > 0) {
        let totalReq = 0;
        let totalErr = 0;
        let durationSum = 0;
        mv.forEach((item) => {
          const req = Number(item.totalRequests ?? item.total_requests ?? 0);
          const err = Number(item.totalErrors ?? item.total_errors ?? 0);
          const avgD = Number(item.avgDuration ?? item.avg_duration ?? 0);
          totalReq += req;
          totalErr += err;
          durationSum += avgD * req;
        });
        if (totalReq > 0) {
          setOverallAvgLatency(durationSum / totalReq);
          setOverallErrorRate((totalErr / totalReq) * 100);
        }
      }
    } catch (e) {
      console.error('获取全局 KPI 异常', e);
    }
  };

  const loadTabData = async (tab = activeTab) => {
    setLoading(true);
    fetchGlobalKpi();
    try {
      if (tab === 'dashboard') {
        const [mv, q] = await Promise.all([
          ApiClient.getMaterializedViewStats(),
          ApiClient.getServiceQuality()
        ]);
        setMvStats(mv || []);
        setQualityStats(q || []);
      } else if (tab === 'timeseries') {
        const [hb, ma] = await Promise.all([
          ApiClient.getHourlyBuckets(24, 24),
          ApiClient.getMovingAverage(selectedService, 10)
        ]);
        setHourlyBuckets(hb || []);
        setMovingAvgList(ma || []);
      } else if (tab === 'olap') {
        const [qt, tk, cd, am, tr] = await Promise.all([
          ApiClient.getQuantiles(),
          ApiClient.getTopK(),
          ApiClient.getCardinality(),
          ApiClient.getArgMaxMin(),
          ApiClient.getTrajectory(30, 8)
        ]);
        setQuantiles(qt || []);
        setTopKList(tk || []);
        setCardinalityList(cd || []);
        setArgMaxList(am || []);
        setTrajectoryList(tr || []);
      } else if (tab === 'json') {
        const [ja, aj, je] = await Promise.all([
          ApiClient.getJsonAggregation(10),
          ApiClient.getArrayJoin(),
          ApiClient.getJsonExtract(8)
        ]);
        setJsonAggregation(ja || []);
        setArrayJoinList(aj || []);
        setJsonExtractList(je || []);
      } else if (tab === 'logs') {
        const lgs = await ApiClient.getFilteredLogs(logFilterService, logFilterStatus, 20, 0);
        setLogs(lgs || []);
      }
    } catch (err: any) {
      showToast('数据加载失败: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  const handleMovingAvgServiceChange = async (service: string) => {
    setSelectedService(service);
    try {
      const ma = await ApiClient.getMovingAverage(service, 10);
      setMovingAvgList(ma || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogFilterChange = async (service: string, status: number) => {
    setLogFilterService(service);
    setLogFilterStatus(status);
    setLoading(true);
    try {
      const lgs = await ApiClient.getFilteredLogs(service, status, 20, 0);
      setLogs(lgs || []);
    } catch (err: any) {
      showToast('检索失败: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTruncate = async () => {
    if (!window.confirm('⚠️ 确认清空 ClickHouse access_log 明细表与物化视图表吗？')) {
      return;
    }
    try {
      await ApiClient.truncateTables();
      showToast('表已成功清空！', 'success');
      setOverallAvgLatency(0);
      setOverallErrorRate(0);
      setTotalCount(0);
      loadTabData(activeTab);
    } catch (err: any) {
      showToast('清空失败: ' + err.message, 'error');
    }
  };

  const navItems = [
    { id: 'dashboard', label: '实时大盘与物化视图', icon: LayoutDashboard },
    { id: 'timeseries', label: '时序分桶与滑动窗口', icon: LineChart },
    { id: 'olap', label: '核心高阶算子 (分位数/TopK/去重)', icon: Target },
    { id: 'json', label: 'JSON 字段与标签数组分析', icon: FileJson },
    { id: 'logs', label: '日志明细与执行计划 EXPLAIN', icon: Terminal }
  ] as const;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar
        totalCount={totalCount}
        loading={loading}
        onOpenGenerate={() => setIsGenerateOpen(true)}
        onTruncate={handleTruncate}
        onRefresh={() => loadTabData(activeTab)}
      />

      {/* 导航标签条 */}
      <div className="bg-slate-900/70 border-b border-slate-800 px-6 overflow-x-auto flex gap-2 sticky top-[65px] z-40 backdrop-blur-md">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'text-cyan-400 border-cyan-400 bg-cyan-500/5'
                  : 'text-slate-400 border-transparent hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        <KpiCards
          totalRows={totalCount}
          serviceCount={5}
          avgLatency={overallAvgLatency}
          errorRate={overallErrorRate}
        />

        {activeTab === 'dashboard' && <DashboardTab mvStats={mvStats} qualityStats={qualityStats} />}
        {activeTab === 'timeseries' && (
          <TimeSeriesTab
            hourlyBuckets={hourlyBuckets}
            movingAvgList={movingAvgList}
            selectedService={selectedService}
            onServiceChange={handleMovingAvgServiceChange}
          />
        )}
        {activeTab === 'olap' && (
          <OlapTab
            quantiles={quantiles}
            topKList={topKList}
            cardinalityList={cardinalityList}
            argMaxList={argMaxList}
            trajectoryList={trajectoryList}
          />
        )}
        {activeTab === 'json' && (
          <JsonTab
            jsonAggregation={jsonAggregation}
            arrayJoinList={arrayJoinList}
            jsonExtractList={jsonExtractList}
          />
        )}
        {activeTab === 'logs' && (
          <LogsTab
            logs={logs}
            serviceName={logFilterService}
            minStatus={logFilterStatus}
            onFilterChange={handleLogFilterChange}
            loading={loading}
          />
        )}
      </main>

      <GenerateModal
        isOpen={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        onSuccess={(count, costMs) => {
          showToast(`🎉 成功写入 ${count.toLocaleString()} 条假数据！耗时: ${costMs} ms`, 'success');
          loadTabData(activeTab);
        }}
      />

      {/* Toast 提示 */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-slate-900/95 border-emerald-500/40 text-emerald-300 shadow-emerald-950/50'
                : 'bg-slate-900/95 border-rose-500/40 text-rose-300 shadow-rose-950/50'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
