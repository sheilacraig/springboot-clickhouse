# Spring Boot 整合 ClickHouse 核心指南与 20 万假数据学习实战

本项目基于 **Spring Boot (Java 21)** 与 **ClickHouse (24.x/25.x/26.x 最新版)** 深度整合，采用官方最新推荐的驱动架构与连接池设计，涵盖了 `app_log` 数据库与表结构构建、20 万条包含多层 JSON 负载的高拟真数据生成、以及系统化的 ClickHouse 核心分析与聚合查询实战教程。

---

## 目录
- [一、 架构与依赖配置（官方推荐最新版）](#一-架构与依赖配置官方推荐最新版)
  - [1.1 Maven 依赖配置 (`pom.xml`)](#11-maven-依赖配置-pomxml)
  - [1.2 数据源与连接池配置 (`application.yaml`)](#12-数据源与连接池配置-applicationyaml)
- [二、 数据库与表结构设计及 DDL 脚本](#二-数据库与表结构设计及-ddl-脚本)
  - [2.1 数据库创建](#21-数据库创建)
  - [2.2 访问日志明细表 (`app_log.access_log`)](#22-访问日志明细表-app_logaccess_log)
  - [2.3 实时物化视图与预聚合 (`app_log.mv_service_hourly_stats`)](#23-实时物化视图与预聚合-app_logmv_service_hourly_stats)
- [三、 20 万假数据生成与批量写入性能](#三-20-万假数据生成与批量写入性能)
  - [3.1 假数据生成特征](#31-假数据生成特征)
  - [3.2 批量写入实测性能](#32-批量写入实测性能)
- [四、 ClickHouse 核心学习查询教程与实战范例（全套 15 类 SQL）](#四-clickhouse-核心学习查询教程与实战范例全套-15-类-sql)
  - [4.1 基础范围过滤与排序分页](#41-基础范围过滤与排序分页-利用主键与分区剪枝)
  - [4.2 字符串模糊搜索与 Token 匹配](#42-字符串模糊搜索与-token-匹配-like-vs-hastoken)
  - [4.3 ClickHouse 条件聚合算子 (`countIf` / `sumIf` / `avgIf`)](#43-clickhouse-条件聚合算子-countif--sumif--avgif)
  - [4.4 去重基数估算性能对比 (`uniq` vs `uniqCombined64` vs `uniqExact`)](#44-去重基数估算性能对比-uniq-vs-uniqcombined64-vs-uniqexact)
  - [4.5 延迟分位数统计 (`quantiles` P50 / P90 / P95 / P99 / P999)](#45-延迟分位数统计-quantiles-p50--p90--p95--p99--p999)
  - [4.6 Top-K 高频热点统计 (`topK`)](#46-top-k-高频热点统计-topk)
  - [4.7 极值关联查询 (`argMax` / `argMin`)](#47-极值关联查询-argmax--argmin)
  - [4.8 用户访问轨迹数组聚合 (`groupArray` / `groupUniqArray`)](#48-用户访问轨迹数组聚合-grouparray--groupuniqarray)
  - [4.9 时间序列分桶统计 (`toStartOfHour` / `toStartOfInterval`)](#49-时间序列分桶统计-tostartofhour--tostartofinterval)
  - [4.10 窗口分析与 3 小时滑动平均 (`OVER / ROWS BETWEEN`)](#410-窗口分析与-3-小时滑动平均-over--rows-between)
  - [4.11 JSON 字段基础与嵌套层级提取](#411-json-字段基础与嵌套层级提取)
  - [4.12 基于 JSON 属性的多维交叉统计](#412-基于-json-属性的多维交叉统计-城市画像-x-vip-质量分析)
  - [4.13 数组展开与标签频次统计 (`ARRAY JOIN`)](#413-数组展开与标签频次统计-array-join)
  - [4.14 物化视图毫秒级预聚合查询](#414-物化视图毫秒级预聚合查询)
  - [4.15 执行计划与主键/分区修剪分析 (`EXPLAIN`)](#415-执行计划与主键分区修剪分析-explain)
- [五、 核心代码文件索引与 API 说明](#五-核心代码文件索引与-api-说明)
  - [5.1 核心代码文件索引](#51-核心代码文件索引)
  - [5.2 RESTful API 接口说明](#52-restful-api-接口说明)

---

## 一、 架构与依赖配置（官方推荐最新版）

### 1.1 Maven 依赖配置 (`pom.xml`)
- **ClickHouse 官方驱动**：`com.clickhouse:clickhouse-jdbc:0.8.6`（新一代官方 JDBC 驱动，兼容 ClickHouse 24.x/25.x/26.x）。
- **MyBatis-Flex ORM 框架**：`com.mybatis-flex:mybatis-flex-spring-boot3-starter:1.10.7` + `mybatis-flex-processor:1.10.7`（支持 Fluent API、BaseMapper 标准 CRUD 与 XML 外部化解耦）。
- **JSON 序列化**：`com.alibaba.fastjson2:fastjson2:2.0.57`。
- **传输压缩与数据访问**：`org.lz4:lz4-java:1.8.0` + `spring-boot-starter-jdbc` (HikariCP) + `spring-boot-starter-web`。

```xml
<dependencies>
    <!-- MyBatis-Flex 核心 Starter -->
    <dependency>
        <groupId>com.mybatis-flex</groupId>
        <artifactId>mybatis-flex-spring-boot3-starter</artifactId>
        <version>1.10.7</version>
    </dependency>

    <!-- Spring Boot 核心组件 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-jdbc</artifactId>
    </dependency>

    <!-- ClickHouse 官方最新 JDBC 驱动 -->
    <dependency>
        <groupId>com.clickhouse</groupId>
        <artifactId>clickhouse-jdbc</artifactId>
        <version>0.8.6</version>
    </dependency>

    <!-- FastJSON2 最新版 -->
    <dependency>
        <groupId>com.alibaba.fastjson2</groupId>
        <artifactId>fastjson2</artifactId>
        <version>2.0.57</version>
    </dependency>

    <!-- LZ4 压缩支持 -->
    <dependency>
        <groupId>org.lz4</groupId>
        <artifactId>lz4-java</artifactId>
        <version>1.8.0</version>
    </dependency>

    <!-- Lombok 与 测试套件 -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

### 1.2 数据源与连接池配置 (`application.yaml`)
```yaml
server:
  port: 8080

spring:
  application:
    name: springboot-clickhouse
  datasource:
    # ClickHouse 官方 JDBC URL (HTTP 端口 8123，数据库 app_log，目标主机 192.168.100.10)
    url: jdbc:clickhouse://192.168.100.10:8123/app_log?clickhouse_setting_enable_http_compression=0&socket_timeout=60000&connection_timeout=10000
    driver-class-name: com.clickhouse.jdbc.ClickHouseDriver
    username: ${CLICKHOUSE_USERNAME:default}
    # 密码通过环境变量注入，避免明文提交仓库；本地默认值仅用于开发
    password: ${CLICKHOUSE_PASSWORD:ClickHouse@2026}
    hikari:
      pool-name: ClickHouseHikariPool
      maximum-pool-size: 16
      minimum-idle: 4
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      connection-test-query: SELECT 1
      auto-commit: true

# 注意：mybatis-flex-spring-boot3-starter 自动装配在 Spring Boot 4 下不生效，
# MyBatis 相关配置（mapper 路径、驼峰映射、日志实现）统一在 ClickHouseConfig 中手动维护。

logging:
  level:
    com.whh.springbootclickhouse: INFO
    org.apache.ibatis: INFO
    org.mybatis: INFO
    com.clickhouse.jdbc: INFO
```

---

## 二、 数据库与表结构设计及 DDL 脚本

完整独立建表脚本可直接查阅：[doc/schema.sql](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/doc/schema.sql)

### 2.1 数据库创建
```sql
CREATE DATABASE IF NOT EXISTS app_log;
```

### 2.2 访问日志明细表 (`app_log.access_log`)
结合 ClickHouse 列存最佳实践（低基数编码、毫秒时间戳、标签数组、结构化 JSON、月度分区、复合排序键）：

```sql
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
```

### 2.3 实时物化视图与预聚合 (`app_log.mv_service_hourly_stats`)
```sql
-- 预聚合目标表 (AggregatingMergeTree 引擎)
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

-- 实时物化视图 (数据写入明细表时自动流式聚合)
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
```

---

## 三、 20 万假数据生成与批量写入性能

测试类：[Generate200kDataTest.java](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/test/java/com/whh/springbootclickhouse/Generate200kDataTest.java)

### 3.1 假数据生成特征
- **微服务分布**：`user-service`, `order-service`, `payment-service`, `inventory-service`, `gateway-service`, `auth-service`
- **状态码与错误**：85% `200`，5% `400`，3% `404`，5% `500`，2% `503`
- **响应耗时**：正常响应（10ms~250ms），长尾毛刺响应（500ms~3500ms），专用于测试 P95/P99/P999 分位数与最慢接口关联
- **时间分布**：过去 7 天内离散与峰值时间分布
- **JSON 扩展负载 (`extra_json`)**：
  ```json
  {
    "device": "iPhone 15 Pro",
    "browser": "Safari",
    "os_version": "iOS 17.4",
    "is_vip": true,
    "retry_count": 2,
    "location": {
      "country": "CN",
      "city": "Beijing"
    },
    "error_info": {
      "code": "ERR_SYS_500",
      "msg": "Internal service exception on order-service",
      "stack_trace_snippet": "NullPointerException at line 128"
    }
  }
  ```

### 3.2 批量写入实测性能
- **生成总行数**：200,000 条
- **批次大小**：10,000 条/批
- **总耗时**：**2.60 秒**
- **写入吞吐量**：**76,952.67 条/秒 (QPS)**

---

## 四、 ClickHouse 核心学习查询教程与实战范例（全套 15 类 SQL）

测试类：[ClickHouseQueryLearningTest.java](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/test/java/com/whh/springbootclickhouse/ClickHouseQueryLearningTest.java)

### 4.1 基础范围过滤与排序分页 (利用主键与分区剪枝)
```sql
SELECT
    log_id,
    service_name,
    env,
    user_id,
    request_method,
    request_uri,
    status_code,
    duration_ms,
    event_time
FROM app_log.access_log
WHERE service_name = 'order-service'
  AND status_code >= 400
  AND event_time >= now() - INTERVAL 3 DAY
ORDER BY event_time DESC
LIMIT 5 OFFSET 0;
```

### 4.2 字符串模糊搜索与 Token 匹配 (`LIKE` vs `hasToken`)
```sql
SELECT
    service_name,
    request_uri,
    count() AS total_requests,
    avg(duration_ms) AS avg_duration
FROM app_log.access_log
WHERE request_uri LIKE '%order%'
   OR hasToken(request_uri, 'pay')
GROUP BY service_name, request_uri
ORDER BY total_requests DESC
LIMIT 10;
```

### 4.3 ClickHouse 条件聚合算子 (`countIf` / `sumIf` / `avgIf`)
> **核心优势**：在传统数据库中需要写多个 `COUNT(CASE WHEN ...)`，在 ClickHouse 中直接使用 `*If` 后缀算子，单次表扫描同时统计成功率、错误率、错误耗时与成功流量。

```sql
SELECT
    service_name,
    count() AS total_count,
    countIf(status_code = 200) AS success_count,
    countIf(status_code >= 400 AND status_code < 500) AS client_error_count,
    countIf(status_code >= 500) AS server_error_count,
    round(countIf(status_code >= 500) * 100.0 / count(), 2) AS error_rate_percent,
    round(avg(duration_ms), 2) AS overall_avg_duration_ms,
    round(avgIf(duration_ms, status_code = 200), 2) AS success_avg_duration_ms,
    round(avgIf(duration_ms, status_code >= 500), 2) AS error_avg_duration_ms,
    sumIf(bytes_sent, status_code = 200) AS success_bytes_sum
FROM app_log.access_log
GROUP BY service_name
ORDER BY error_rate_percent DESC, total_count DESC;
```

### 4.4 去重基数估算性能对比 (`uniq` vs `uniqCombined64` vs `uniqExact`)
- `uniq`: 基于 HyperLogLog 极速近似去重，耗内存极低。
- `uniqCombined64`: 工业级高精度近似去重（海量数据推荐）。
- `uniqExact`: 精确去重（等价于传统 `COUNT(DISTINCT)`）。

```sql
SELECT
    service_name,
    uniq(user_id) AS hll_approx_unique_users,
    uniqCombined64(user_id) AS combined_unique_users,
    uniqExact(user_id) AS exact_unique_users,
    count() AS total_requests
FROM app_log.access_log
GROUP BY service_name
ORDER BY total_requests DESC;
```

### 4.5 延迟分位数统计 (`quantiles` P50 / P90 / P95 / P99 / P999)
```sql
SELECT
    service_name,
    count() AS request_count,
    round(avg(duration_ms), 2) AS avg_latency_ms,
    quantiles(0.50, 0.90, 0.95, 0.99, 0.999)(duration_ms) AS p_latencies
FROM app_log.access_log
GROUP BY service_name
ORDER BY request_count DESC;
```

### 4.6 Top-K 高频热点统计 (`topK`)
```sql
SELECT
    service_name,
    topK(3)(request_uri) AS top3_hot_uris,
    topK(3)(ip_address) AS top3_active_ips
FROM app_log.access_log
GROUP BY service_name;
```

### 4.7 极值关联查询 (`argMax` / `argMin`)
> **核心优势**：无需编写子查询或窗口函数，直接提取耗时最大/最小时对应的 URI 或日志 ID。

```sql
SELECT
    service_name,
    max(duration_ms) AS max_duration_ms,
    argMax(request_uri, duration_ms) AS slowest_uri,
    argMax(log_id, duration_ms) AS slowest_log_id,
    min(duration_ms) AS min_duration_ms,
    argMin(request_uri, duration_ms) AS fastest_uri
FROM app_log.access_log
GROUP BY service_name;
```

### 4.8 用户访问轨迹数组聚合 (`groupArray` / `groupUniqArray`)
```sql
SELECT
    user_id,
    count() AS visit_count,
    groupUniqArray(service_name) AS visited_services,
    groupArray(5)(request_uri) AS recent_sample_uris
FROM app_log.access_log
GROUP BY user_id
HAVING visit_count > 45
ORDER BY visit_count DESC
LIMIT 5;
```

### 4.9 时间序列分桶统计 (`toStartOfHour` / `toStartOfInterval`)
```sql
SELECT
    toStartOfHour(event_time) AS time_bucket,
    count() AS qps_volume,
    round(avg(duration_ms), 2) AS avg_duration,
    countIf(status_code >= 500) AS error_count
FROM app_log.access_log
WHERE event_time >= now() - INTERVAL 24 HOUR
GROUP BY time_bucket
ORDER BY time_bucket ASC
LIMIT 24;
```

### 4.10 窗口分析与 3 小时滑动平均 (`OVER / ROWS BETWEEN`)
```sql
SELECT
    service_name,
    toStartOfHour(event_time) AS hourly,
    count() AS hourly_req_count,
    round(avg(count()) OVER (
        PARTITION BY service_name
        ORDER BY toStartOfHour(event_time)
        ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ), 2) AS moving_avg_3h_req_count
FROM app_log.access_log
WHERE service_name = 'order-service'
GROUP BY service_name, hourly
ORDER BY hourly DESC
LIMIT 10;
```

### 4.11 JSON 字段基础与嵌套层级提取
```sql
SELECT
    log_id,
    JSONExtractString(extra_json, 'device') AS device,
    JSONExtractString(extra_json, 'browser') AS browser,
    JSONExtractBool(extra_json, 'is_vip') AS is_vip,
    JSONExtractInt(extra_json, 'retry_count') AS retry_count,
    JSONExtractString(extra_json, 'location', 'city') AS city,
    JSONExtractString(extra_json, 'error_info', 'code') AS error_code
FROM app_log.access_log
WHERE extra_json != ''
LIMIT 5;
```

### 4.12 基于 JSON 属性的多维交叉统计 (城市画像 x VIP 质量分析)
```sql
SELECT
    JSONExtractString(extra_json, 'location', 'city') AS city,
    JSONExtractBool(extra_json, 'is_vip') AS is_vip,
    count() AS total_requests,
    round(avg(duration_ms), 2) AS avg_duration,
    round(countIf(status_code >= 500) * 100.0 / count(), 2) AS error_rate_percent,
    round(avg(JSONExtractInt(extra_json, 'retry_count')), 2) AS avg_retry_count
FROM app_log.access_log
WHERE city != ''
GROUP BY city, is_vip
ORDER BY city ASC, is_vip DESC
LIMIT 10;
```

### 4.13 数组展开与标签频次统计 (`ARRAY JOIN`)
```sql
SELECT
    tag,
    count() AS total_tagged_requests,
    round(avg(duration_ms), 2) AS avg_duration
FROM app_log.access_log
ARRAY JOIN tags AS tag
GROUP BY tag
ORDER BY total_tagged_requests DESC;
```

### 4.14 物化视图毫秒级预聚合查询
```sql
SELECT
    service_name,
    sum(request_count) AS total_requests,
    sum(error_count) AS total_errors,
    round(sum(error_count) * 100.0 / sum(request_count), 2) AS error_rate,
    round(sum(total_duration) / sum(request_count), 2) AS avg_duration,
    max(max_duration) AS max_duration
FROM app_log.service_hourly_stats
GROUP BY service_name
ORDER BY total_requests DESC;
```

### 4.15 执行计划与主键/分区修剪分析 (`EXPLAIN`)
```sql
EXPLAIN indexes = 1
SELECT
    count()
FROM app_log.access_log
WHERE tenant_id = 1
  AND service_name = 'order-service'
  AND event_time >= now() - INTERVAL 1 DAY;
```

---

## 五、 核心代码文件索引与 API 说明

### 5.1 核心代码文件索引
| 分类 | 文件路径 | 核心作用说明 |
| :--- | :--- | :--- |
| **SQL 脚本** | [`doc/schema.sql`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/doc/schema.sql) / [`resources/schema.sql`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/resources/schema.sql) | 数据库、明细表、预聚合表与物化视图 DDL 脚本 |
| **应用配置** | [`src/main/resources/application.yaml`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/resources/application.yaml) | ClickHouse 数据源、HikariCP 连接池与 MyBatis-Flex 参数配置 |
| **配置类** | [`ClickHouseConfig.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/config/ClickHouseConfig.java) | FlexSqlSessionFactory、MapperScan 与启动自动化 schema.sql 初始化 |
| **类型处理器** | [`ClickHouseArrayTypeHandler.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/config/ClickHouseArrayTypeHandler.java) | 支持 `List<String>` 与 ClickHouse `Array(String)` 之间的双向类型转换 |
| **实体类** | [`AccessLog.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/model/AccessLog.java) | MyBatis-Flex 实体模型 (`@Table`, `@Id`, `@Column`) |
| **基础 Mapper** | [`AccessLogMapper.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/mapper/AccessLogMapper.java) | 继承 `BaseMapper<AccessLog>`，提供标准 CRUD 与 QueryWrapper 链式查询 |
| **分析 Mapper** | [`LogAnalyticsMapper.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/mapper/LogAnalyticsMapper.java) | 声明全套 15 类 ClickHouse 高阶 OLAP 分析接口 |
| **Mapper XML** | [`AccessLogMapper.xml`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/resources/mapper/AccessLogMapper.xml) | 基础表清空与最新日志查询 XML 映射 |
| **分析 XML** | [`LogAnalyticsMapper.xml`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/resources/mapper/LogAnalyticsMapper.xml) | 外部化解耦全套 15 类复杂 ClickHouse 分析 SQL，遵循阿里开发规范 |
| **仓储层** | [`AccessLogRepository.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/repository/AccessLogRepository.java) | 结合 MyBatis-Flex 与 PreparedStatement 高性能批量写入 |
| **服务层** | [`DataGeneratorService.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/service/DataGeneratorService.java) | 20 万假数据高拟真分批并发生成服务 |
| **REST 控制器** | [`ClickHouseLogController.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/java/com/whh/springbootclickhouse/controller/ClickHouseLogController.java) | 提供生成假数据、查数量、查最新日志、查物化视图等 HTTP 接口 |
| **20万生成测试** | [`Generate200kDataTest.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/test/java/com/whh/springbootclickhouse/Generate200kDataTest.java) | 自动化清空并生成 200,000 条假数据与写入吞吐量校验 |
| **学习查询测试** | [`ClickHouseQueryLearningTest.java`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/test/java/com/whh/springbootclickhouse/ClickHouseQueryLearningTest.java) | 16 个全景测试用例（覆盖 Mapper 接口与 Flex Fluent API） |

### 5.2 Web 可视化大盘 (Vite + React + Tailwind CSS)
前端采用企业级主流现代技术栈构建，实现前后端分离与一键无缝打包集成：
- **技术栈**：**Vite 8** + **React 19** + **TypeScript** + **Tailwind CSS v4** + **Recharts** + **Lucide Icons**
- **工程目录**：[`web/`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/web/)
- **生产打包产物**：构建自动部署至 [`src/main/resources/static/`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/src/main/resources/static/)

#### 💻 前端开发与运行命令：
```bash
# 1. 进入 web 目录
cd web

# 2. 安装依赖（首次运行）
npm install

# 3. 启动前端热重载开发服务器（自动反向代理 /api 到后端 8080 端口）
npm run dev
# 浏览器访问开发环境：http://localhost:5173

# 4. 构建生产打包（生成极致压缩的静态资源）
npm run build
```

#### 🌐 启动 Spring Boot 后直接访问：
当 Spring Boot 启动后，已内置打包好的静态前端资源，直接在浏览器打开：
👉 **`http://localhost:8080/`** 或 **`http://localhost:8080/index.html`**

#### 🖥️ Web 界面涵盖的核心功能区：
1. **📊 实时大盘与物化视图**：实时展示全站总日志行数、各微服务总吞吐量、物化视图 `service_hourly_stats` 毫秒级汇总、`countIf / avgIf` 服务质量全景。
2. **📈 时序分桶与滑动窗口**：24 小时动态 Recharts 面积折线图（QPS 流量与 5xx 错误分布）、3 小时滑动平均窗口分析平滑毛刺。
3. **🎯 核心高阶 OLAP 算子**：
   - 响应耗时分位数分析（P50 / P90 / P95 / P99 / P99.9）。
   - Top-K 热点 URI 与活跃 IP 统计。
   - 去重基数估算算法对比（HyperLogLog `uniq` vs `uniqCombined64` vs 精确 `uniqExact` 误差评估）。
   - 最值关联属性挖掘（`argMax` 最慢日志与接口定位）。
   - 用户访问轨迹数组聚合（`groupArray` / `groupUniqArray`）。
4. **🔍 JSON 字段与标签数组分析**：城市画像 x VIP 用户交叉质量分析、`ARRAY JOIN` 业务标签扁平化展开、JSON 嵌套属性提取。
5. **⚡ 日志明细检索与 EXPLAIN 分析器**：多维条件过滤分页查询、一键触发 ClickHouse `EXPLAIN indexes = 1` 索引修剪分析与 JSON 结构抽屉。
6. **🚀 便捷交互工具**：模态框一键极速生成 20 万假数据（带实时写入进度条与耗时）、一键安全清空表、数据实时刷新。

### 5.3 RESTful API 接口汇总
项目启动后，可通过以下接口进行 HTTP 交互：
- **生成假数据**：`POST http://localhost:8080/api/logs/generate?total=200000&batchSize=10000`
- **查询总行数**：`GET http://localhost:8080/api/logs/count`
- **查询最新日志**：`GET http://localhost:8080/api/logs/latest?limit=20`
- **基础多维过滤**：`GET http://localhost:8080/api/logs/analytics/basic-filter?serviceName=order-service&minStatusCode=200&limit=20`
- **字符串与分词搜**：`GET http://localhost:8080/api/logs/analytics/string-search?keyword=order&token=pay&limit=10`
- **服务质量条件聚合**：`GET http://localhost:8080/api/logs/analytics/service-quality`
- **去重基数对比**：`GET http://localhost:8080/api/logs/analytics/cardinality`
- **耗时分位数 SLA**：`GET http://localhost:8080/api/logs/analytics/quantiles`
- **Top-K 热点统计**：`GET http://localhost:8080/api/logs/analytics/topk`
- **最值关联 argMax**：`GET http://localhost:8080/api/logs/analytics/argmax-min`
- **用户行为轨迹**：`GET http://localhost:8080/api/logs/analytics/trajectory?minVisitCount=30&limit=10`
- **24小时时序分桶**：`GET http://localhost:8080/api/logs/analytics/hourly-buckets?hours=24&limit=24`
- **滑动窗口平均**：`GET http://localhost:8080/api/logs/analytics/moving-avg?serviceName=order-service&limit=10`
- **JSON 属性提取**：`GET http://localhost:8080/api/logs/analytics/json-extract?limit=10`
- **城市 x VIP 聚合**：`GET http://localhost:8080/api/logs/analytics/json-aggregation?limit=10`
- **标签展开 ARRAY JOIN**：`GET http://localhost:8080/api/logs/analytics/array-join`
- **物化视图大盘**：`GET http://localhost:8080/api/logs/analytics/materialized-view` 或 `GET /api/logs/service-stats`
- **执行计划分析**：`GET http://localhost:8080/api/logs/analytics/explain?tenantId=1&serviceName=order-service`
- **清空数据表**：`POST http://localhost:8080/api/logs/truncate`
