export interface AccessLog {
  logId?: string;
  traceId?: string;
  serviceName?: string;
  env?: string;
  logLevel?: string;
  userId?: number;
  tenantId?: number;
  ipAddress?: string;
  requestMethod?: string;
  requestUri?: string;
  statusCode?: number;
  durationMs?: number;
  bytesSent?: number;
  tags?: string[];
  extraJson?: string;
  eventTime?: string;
}

export interface MaterializedViewStat {
  serviceName?: string;
  service_name?: string;
  totalRequests?: number;
  total_requests?: number;
  totalErrors?: number;
  total_errors?: number;
  errorRate?: number;
  error_rate?: number;
  avgDuration?: number;
  avg_duration?: number;
  maxDuration?: number;
  max_duration?: number;
}

export interface ServiceQualityStat {
  serviceName?: string;
  service_name?: string;
  totalCount?: number;
  total_count?: number;
  successCount?: number;
  success_count?: number;
  clientErrorCount?: number;
  client_error_count?: number;
  serverErrorCount?: number;
  server_error_count?: number;
  errorRatePercent?: number;
  error_rate_percent?: number;
  overallAvgDurationMs?: number;
  overall_avg_duration_ms?: number;
  successAvgDurationMs?: number;
  success_avg_duration_ms?: number;
  errorAvgDurationMs?: number;
  error_avg_duration_ms?: number;
  successBytesSum?: number;
  success_bytes_sum?: number;
}

export interface HourlyBucketStat {
  timeBucket?: string;
  time_bucket?: string;
  qpsVolume?: number;
  qps_volume?: number;
  avgDuration?: number;
  avg_duration?: number;
  errorCount?: number;
  error_count?: number;
}

export interface MovingAvgStat {
  serviceName?: string;
  service_name?: string;
  hourly?: string;
  HOURLY?: string;
  hourlyReqCount?: number;
  hourly_req_count?: number;
  movingAvg3hReqCount?: number;
  moving_avg_3h_req_count?: number;
}

export interface QuantileStat {
  serviceName?: string;
  service_name?: string;
  requestCount?: number;
  request_count?: number;
  avgLatencyMs?: number;
  avg_latency_ms?: number;
  pLatencies?: number[];
  p_latencies?: number[];
}

export interface TopKStat {
  serviceName?: string;
  service_name?: string;
  top3HotUris?: string[];
  top3_hot_uris?: string[];
  top3ActiveIps?: string[];
  top3_active_ips?: string[];
}

export interface CardinalityStat {
  serviceName?: string;
  service_name?: string;
  hllApproxUniqueUsers?: number;
  hll_approx_unique_users?: number;
  combinedUniqueUsers?: number;
  combined_unique_users?: number;
  exactUniqueUsers?: number;
  exact_unique_users?: number;
  totalRequests?: number;
  total_requests?: number;
}

export interface ArgMaxStat {
  serviceName?: string;
  service_name?: string;
  maxDurationMs?: number;
  max_duration_ms?: number;
  slowestUri?: string;
  slowest_uri?: string;
  slowestLogId?: string;
  slowest_log_id?: string;
  minDurationMs?: number;
  min_duration_ms?: number;
  fastestUri?: string;
  fastest_uri?: string;
}

export interface TrajectoryStat {
  userId?: number;
  user_id?: number;
  visitCount?: number;
  visit_count?: number;
  visitedServices?: string[];
  visited_services?: string[];
  recentSampleUris?: string[];
  recent_sample_uris?: string[];
}

export interface JsonAggregationStat {
  city?: string;
  CITY?: string;
  isVip?: boolean | number;
  is_vip?: boolean | number;
  totalRequests?: number;
  total_requests?: number;
  avgDuration?: number;
  avg_duration?: number;
  errorRatePercent?: number;
  error_rate_percent?: number;
  avgRetryCount?: number;
  avg_retry_count?: number;
}

export interface ArrayJoinStat {
  tag?: string;
  TAG?: string;
  totalTaggedRequests?: number;
  total_tagged_requests?: number;
  avgDuration?: number;
  avg_duration?: number;
}

export interface JsonExtractStat {
  logId?: string;
  log_id?: string;
  device?: string;
  DEVICE?: string;
  browser?: string;
  BROWSER?: string;
  isVip?: boolean | number;
  is_vip?: boolean | number;
  retryCount?: number;
  retry_count?: number;
  city?: string;
  CITY?: string;
  errorCode?: string;
  error_code?: string;
}
