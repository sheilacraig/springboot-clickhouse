-- =============================================================================
-- ClickHouse 数据库与数据表初始化脚本
-- 数据库: app_log
-- 包含: 明细日志表 (MergeTree)、服务小时预聚合表 (AggregatingMergeTree)、实时物化视图 (Materialized View)
-- =============================================================================

-- 1. 创建数据库
CREATE DATABASE IF NOT EXISTS app_log;

-- 2. 创建核心访问日志明细表 (MergeTree 引擎)
CREATE TABLE IF NOT EXISTS app_log.access_log
(
    log_id          String COMMENT '日志唯一UUID',
    trace_id        String COMMENT '分布式链路跟踪TraceId',
    service_name    LowCardinality(String) COMMENT '微服务名称(低基数字典编码)',
    env             LowCardinality(String) COMMENT '部署环境: prod, staging, dev',
    log_level       LowCardinality(String) COMMENT '日志级别: INFO, WARN, ERROR, DEBUG',
    user_id         UInt64 COMMENT '用户ID',
    tenant_id       UInt32 COMMENT '租户ID',
    ip_address      String COMMENT '客户端IP地址',
    request_method  LowCardinality(String) COMMENT 'HTTP请求方式: GET, POST, PUT, DELETE',
    request_uri     String COMMENT '请求URI路径',
    status_code     UInt16 COMMENT 'HTTP状态码: 200, 400, 404, 500 等',
    duration_ms     UInt32 COMMENT '响应耗时(毫秒)',
    bytes_sent      UInt64 COMMENT '响应数据量字节数',
    tags            Array(String) COMMENT '业务标签数组',
    extra_json      String COMMENT '结构化JSON扩展字段(含设备、地理位置、VIP、重试、错误堆栈等)',
    event_time      DateTime64(3, 'Asia/Shanghai') COMMENT '日志事件产生时间(毫秒精度)',
    event_date      Date MATERIALIZED toDate(event_time) COMMENT '物化分区日期字段'
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (tenant_id, service_name, event_time, user_id)
SETTINGS index_granularity = 8192;

-- 3. 创建服务每小时预聚合表 (AggregatingMergeTree 引擎)
CREATE TABLE IF NOT EXISTS app_log.service_hourly_stats
(
    hourly_window   DateTime COMMENT '按小时分桶时间窗口',
    service_name    LowCardinality(String) COMMENT '微服务名称',
    request_count   SimpleAggregateFunction(sum, UInt64) COMMENT '每小时请求总量',
    error_count     SimpleAggregateFunction(sum, UInt64) COMMENT '每小时服务端错误数(>=500)',
    total_duration  SimpleAggregateFunction(sum, UInt64) COMMENT '每小时总耗时(毫秒)',
    max_duration    SimpleAggregateFunction(max, UInt32) COMMENT '每小时最大耗时(毫秒)'
)
ENGINE = AggregatingMergeTree()
PARTITION BY toYYYYMM(hourly_window)
ORDER BY (service_name, hourly_window);

-- 4. 创建实时物化视图 (当 access_log 写入时，自动流式预聚合写入 service_hourly_stats)
CREATE MATERIALIZED VIEW IF NOT EXISTS app_log.mv_service_hourly_stats
TO app_log.service_hourly_stats
AS SELECT
    toStartOfHour(event_time) AS hourly_window,
    service_name,
    count() AS request_count,
    countIf(status_code >= 500) AS error_count,
    sum(duration_ms) AS total_duration,
    max(duration_ms) AS max_duration
FROM app_log.access_log
GROUP BY hourly_window, service_name;

-- =============================================================================
-- 常用运维与验证命令参考
-- =============================================================================
-- 查看数据库与表
-- SHOW DATABASES;
-- SHOW TABLES FROM app_log;

-- 查看表数据量
-- SELECT count() FROM app_log.access_log;
-- SELECT count() FROM app_log.service_hourly_stats;

-- 查看分区与数据大小
-- SELECT partition, name, num_rows, data_uncompressed_bytes, data_compressed_bytes, bytes_on_disk
-- FROM system.parts
-- WHERE database = 'app_log' AND table = 'access_log' AND active = 1;

-- 清空表数据
-- TRUNCATE TABLE IF EXISTS app_log.access_log;
-- TRUNCATE TABLE IF EXISTS app_log.service_hourly_stats;
