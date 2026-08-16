package com.whh.springbootclickhouse.controller;

import com.whh.springbootclickhouse.mapper.LogAnalyticsMapper;
import com.whh.springbootclickhouse.model.AccessLog;
import com.whh.springbootclickhouse.repository.AccessLogRepository;
import com.whh.springbootclickhouse.service.DataGeneratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * ClickHouse 日志与统计 REST 接口控制器
 * 提供完整的数据生成、基础统计与全套 15 类 OLAP 分析 RESTful 接口
 */
@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
// 生产环境前端由本服务静态资源直接托管（同源），无需放开 CORS；
// 仅放行本地前端开发端口，切勿使用 "*" 全开放
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class ClickHouseLogController {

    private final DataGeneratorService dataGeneratorService;
    private final AccessLogRepository accessLogRepository;
    private final LogAnalyticsMapper logAnalyticsMapper;

    /**
     * 服务名白名单（防止 EXPLAIN 语句中 ${} 文本拼接导致 SQL 注入）
     */
    private static final Pattern SERVICE_NAME_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]{1,64}$");

    /** 单次生成数据总量上限，防止恶意大参数打爆内存与数据库 */
    private static final int MAX_GENERATE_TOTAL = 2_000_000;

    /** 单次批量大小上限 */
    private static final int MAX_BATCH_SIZE = 100_000;

    /** 明细查询 limit 上限 */
    private static final int MAX_QUERY_LIMIT = 500;

    /**
     * 校验服务名合法性，仅允许字母、数字、中划线、下划线
     */
    private static void validateServiceName(String serviceName) {
        if (serviceName == null || !SERVICE_NAME_PATTERN.matcher(serviceName).matches()) {
            throw new IllegalArgumentException(
                    "非法的 serviceName: 仅允许 1-64 位字母、数字、中划线、下划线");
        }
    }

    // =========================================================================
    // 1. 数据管理与基础统计
    // =========================================================================

    /**
     * 生成假数据接口
     * 例: POST /api/logs/generate?total=200000&batchSize=10000
     */
    @PostMapping("/generate")
    public Map<String, Object> generateData(
            @RequestParam(defaultValue = "200000") int total,
            @RequestParam(defaultValue = "10000") int batchSize) {
        if (total <= 0 || total > MAX_GENERATE_TOTAL) {
            throw new IllegalArgumentException("total 必须在 1 ~ " + MAX_GENERATE_TOTAL + " 之间");
        }
        if (batchSize <= 0 || batchSize > MAX_BATCH_SIZE) {
            throw new IllegalArgumentException("batchSize 必须在 1 ~ " + MAX_BATCH_SIZE + " 之间");
        }
        long start = System.currentTimeMillis();
        dataGeneratorService.generateAndInsertData(total, batchSize);
        long cost = System.currentTimeMillis() - start;

        Map<String, Object> result = new HashMap<>();
        result.put("status", "SUCCESS");
        result.put("insertedTotal", total);
        result.put("batchSize", batchSize);
        result.put("costMs", cost);
        result.put("currentTotalRows", accessLogRepository.count());
        return result;
    }

    /**
     * 获取当前总日志行数 (MyBatis-Flex Count)
     */
    @GetMapping("/count")
    public Map<String, Object> getCount() {
        Map<String, Object> result = new HashMap<>();
        result.put("totalCount", accessLogRepository.count());
        return result;
    }

    /**
     * 获取最新日志明细记录 (XML 映射)
     */
    @GetMapping("/latest")
    public List<AccessLog> getLatest(@RequestParam(defaultValue = "20") int limit) {
        if (limit <= 0 || limit > MAX_QUERY_LIMIT) {
            throw new IllegalArgumentException("limit 必须在 1 ~ " + MAX_QUERY_LIMIT + " 之间");
        }
        return accessLogRepository.queryLatestLogs(limit);
    }

    /**
     * 清空测试数据
     */
    @PostMapping("/truncate")
    public Map<String, Object> truncate() {
        accessLogRepository.truncateTable();
        Map<String, Object> result = new HashMap<>();
        result.put("status", "SUCCESS");
        result.put("message", "Tables truncated successfully");
        return result;
    }

    // =========================================================================
    // 2. ClickHouse OLAP 分析与高阶聚合接口 (全套 15 类)
    // =========================================================================

    /**
     * 1.1 基础范围过滤与排序分页
     */
    @GetMapping("/analytics/basic-filter")
    public List<AccessLog> getBasicFilter(
            @RequestParam(defaultValue = "order-service") String serviceName,
            @RequestParam(defaultValue = "200") int minStatusCode,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset) {
        return logAnalyticsMapper.selectBasicFiltered(serviceName, minStatusCode, limit, offset);
    }

    /**
     * 1.2 字符串模糊搜索与 Token 匹配
     */
    @GetMapping("/analytics/string-search")
    public List<Map<String, Object>> getStringSearch(
            @RequestParam(defaultValue = "order") String keyword,
            @RequestParam(defaultValue = "pay") String token,
            @RequestParam(defaultValue = "10") int limit) {
        return logAnalyticsMapper.selectStringSearch(keyword, token, limit);
    }

    /**
     * 2.1 条件聚合算子 (countIf, sumIf, avgIf 各微服务质量概览)
     */
    @GetMapping("/analytics/service-quality")
    public List<Map<String, Object>> getServiceQuality() {
        return logAnalyticsMapper.selectServiceQualitySummary();
    }

    /**
     * 3.1 去重基数估算性能对比 (uniq vs uniqCombined64 vs uniqExact)
     */
    @GetMapping("/analytics/cardinality")
    public List<Map<String, Object>> getCardinality() {
        return logAnalyticsMapper.selectCardinalityComparison();
    }

    /**
     * 3.2 延迟分位数统计 (P50 / P90 / P95 / P99 / P999 分布)
     */
    @GetMapping("/analytics/quantiles")
    public List<Map<String, Object>> getLatencyQuantiles() {
        return logAnalyticsMapper.selectLatencyQuantiles();
    }

    /**
     * 3.3 Top-K 高频热点统计 (topK 热点 URI 与活跃 IP)
     */
    @GetMapping("/analytics/topk")
    public List<Map<String, Object>> getTopK() {
        return logAnalyticsMapper.selectTopK();
    }

    /**
     * 3.4 极值关联查询 (argMax / argMin 查找最慢接口及关联日志ID)
     */
    @GetMapping("/analytics/argmax-min")
    public List<Map<String, Object>> getArgMaxAndMin() {
        return logAnalyticsMapper.selectArgMaxAndMin();
    }

    /**
     * 3.5 用户访问轨迹数组聚合 (groupArray / groupUniqArray)
     */
    @GetMapping("/analytics/trajectory")
    public List<Map<String, Object>> getUserTrajectory(
            @RequestParam(defaultValue = "40") int minVisitCount,
            @RequestParam(defaultValue = "10") int limit) {
        return logAnalyticsMapper.selectUserTrajectory(minVisitCount, limit);
    }

    /**
     * 4.1 时间分桶统计 (按小时分桶 toStartOfHour)
     */
    @GetMapping("/analytics/hourly-buckets")
    public List<Map<String, Object>> getHourlyBuckets(
            @RequestParam(defaultValue = "24") int hours,
            @RequestParam(defaultValue = "24") int limit) {
        return logAnalyticsMapper.selectHourlyBuckets(hours, limit);
    }

    /**
     * 4.2 窗口分析函数 (3小时滑动平均与前后对比)
     */
    @GetMapping("/analytics/moving-avg")
    public List<Map<String, Object>> getMovingAverage(
            @RequestParam(defaultValue = "order-service") String serviceName,
            @RequestParam(defaultValue = "10") int limit) {
        return logAnalyticsMapper.selectMovingAverageWindow(serviceName, limit);
    }

    /**
     * 5.1 JSON 字段解析 (提取设备、浏览器、VIP标识、重试次数、城市)
     */
    @GetMapping("/analytics/json-extract")
    public List<Map<String, Object>> getJsonExtract(@RequestParam(defaultValue = "10") int limit) {
        return logAnalyticsMapper.selectJsonExtraction(limit);
    }

    /**
     * 5.2 基于 JSON 属性的多维交叉统计 (按城市与VIP分析质量与重试率)
     */
    @GetMapping("/analytics/json-aggregation")
    public List<Map<String, Object>> getJsonAggregation(@RequestParam(defaultValue = "10") int limit) {
        return logAnalyticsMapper.selectJsonAggregation(limit);
    }

    /**
     * 6.1 数组扁平化展开与频次统计 (ARRAY JOIN tags)
     */
    @GetMapping("/analytics/array-join")
    public List<Map<String, Object>> getArrayJoinAnalysis() {
        return logAnalyticsMapper.selectArrayJoinAnalysis();
    }

    /**
     * 7.1 物化视图预聚合查询 (service_hourly_stats 毫秒级汇总)
     */
    @GetMapping({"/analytics/materialized-view", "/service-stats"})
    public List<Map<String, Object>> getMaterializedViewStats() {
        return logAnalyticsMapper.selectMaterializedViewStats();
    }

    /**
     * 8.1 执行计划与索引修剪分析 (EXPLAIN indexes = 1)
     */
    @GetMapping("/analytics/explain")
    public List<Map<String, Object>> getExplainPlan(
            @RequestParam(defaultValue = "1") int tenantId,
            @RequestParam(defaultValue = "order-service") String serviceName) {
        // EXPLAIN 不支持 #{} 参数绑定，XML 中使用 ${} 文本拼接，此处必须做白名单校验防注入
        validateServiceName(serviceName);
        return logAnalyticsMapper.explainIndexPruning(tenantId, serviceName);
    }
}
