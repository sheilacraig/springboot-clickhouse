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
} from '../types/api';

const BASE_URL = '/api/logs';

export const ApiClient = {
  // 1. 基础数据管理
  async getTotalCount(): Promise<number> {
    const res = await fetch(`${BASE_URL}/count`);
    const data = await res.json();
    return data.totalCount || 0;
  },

  async generateData(total = 200000, batchSize = 10000): Promise<{
    status: string;
    insertedTotal: number;
    batchSize: number;
    costMs: number;
    currentTotalRows: number;
  }> {
    const res = await fetch(`${BASE_URL}/generate?total=${total}&batchSize=${batchSize}`, {
      method: 'POST'
    });
    return res.json();
  },

  async truncateTables(): Promise<{ status: string; message: string }> {
    const res = await fetch(`${BASE_URL}/truncate`, { method: 'POST' });
    return res.json();
  },

  // 2. 实时物化视图与服务质量
  async getMaterializedViewStats(): Promise<MaterializedViewStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/materialized-view`);
    return res.json();
  },

  async getServiceQuality(): Promise<ServiceQualityStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/service-quality`);
    return res.json();
  },

  // 3. 时序与滑动窗口
  async getHourlyBuckets(hours = 24, limit = 24): Promise<HourlyBucketStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/hourly-buckets?hours=${hours}&limit=${limit}`);
    return res.json();
  },

  async getMovingAverage(serviceName = 'order-service', limit = 10): Promise<MovingAvgStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/moving-avg?serviceName=${serviceName}&limit=${limit}`);
    return res.json();
  },

  // 4. 核心高阶 OLAP
  async getQuantiles(): Promise<QuantileStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/quantiles`);
    return res.json();
  },

  async getTopK(): Promise<TopKStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/topk`);
    return res.json();
  },

  async getCardinality(): Promise<CardinalityStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/cardinality`);
    return res.json();
  },

  async getArgMaxMin(): Promise<ArgMaxStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/argmax-min`);
    return res.json();
  },

  async getTrajectory(minVisitCount = 30, limit = 10): Promise<TrajectoryStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/trajectory?minVisitCount=${minVisitCount}&limit=${limit}`);
    return res.json();
  },

  // 5. JSON 与标签
  async getJsonAggregation(limit = 10): Promise<JsonAggregationStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/json-aggregation?limit=${limit}`);
    return res.json();
  },

  async getArrayJoin(): Promise<ArrayJoinStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/array-join`);
    return res.json();
  },

  async getJsonExtract(limit = 10): Promise<JsonExtractStat[]> {
    const res = await fetch(`${BASE_URL}/analytics/json-extract?limit=${limit}`);
    return res.json();
  },

  // 6. 日志明细与 EXPLAIN
  async getFilteredLogs(serviceName = 'order-service', minStatusCode = 200, limit = 20, offset = 0): Promise<AccessLog[]> {
    const res = await fetch(
      `${BASE_URL}/analytics/basic-filter?serviceName=${serviceName}&minStatusCode=${minStatusCode}&limit=${limit}&offset=${offset}`
    );
    return res.json();
  },

  async getExplainPlan(tenantId = 1, serviceName = 'order-service'): Promise<any[]> {
    const res = await fetch(`${BASE_URL}/analytics/explain?tenantId=${tenantId}&serviceName=${serviceName}`);
    return res.json();
  }
};
