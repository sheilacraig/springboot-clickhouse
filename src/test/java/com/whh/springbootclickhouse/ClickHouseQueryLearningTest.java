package com.whh.springbootclickhouse;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONWriter;
import com.mybatisflex.core.query.QueryWrapper;
import com.whh.springbootclickhouse.mapper.AccessLogMapper;
import com.whh.springbootclickhouse.mapper.LogAnalyticsMapper;
import com.whh.springbootclickhouse.model.AccessLog;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Map;

/**
 * ClickHouse 核心特性与 SQL 学习查询套件 (MyBatis-Flex + XML 映射版)
 * 遵循阿里 Java 开发规范：所有复杂 OLAP 分析 SQL 均外部化到 resources/mapper/LogAnalyticsMapper.xml
 */
@Slf4j
@SpringBootTest
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class ClickHouseQueryLearningTest {

    @Autowired
    private LogAnalyticsMapper logAnalyticsMapper;

    @Autowired
    private AccessLogMapper accessLogMapper;

    /**
     * 辅助打印查询结果，自动解包 java.sql.Array
     */
    private void printQueryResult(String title, String mapperMethod, Object result, long costMs) {
        log.info("\n================================================================================");
        log.info("【{}】", title);
        log.info("【调用 Mapper 接口】: {}", mapperMethod);
        log.info("【执行耗时】: {} ms", costMs);
        log.info("【结果详情】:\n{}", JSON.toJSONString(result, JSONWriter.Feature.PrettyFormat));
        log.info("================================================================================\n");
    }

    // =========================================================================
    // 1. 基础过滤与多维检索
    // =========================================================================

    @Test
    @Order(1)
    @DisplayName("1.1 基础范围过滤与排序分页 (XML 映射器 selectBasicFiltered)")
    public void testBasicFilterAndPagination() {
        long start = System.currentTimeMillis();
        List<AccessLog> list = logAnalyticsMapper.selectBasicFiltered("order-service", 400, 5, 0);
        printQueryResult("1.1 基础范围过滤与排序分页", "LogAnalyticsMapper.selectBasicFiltered", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(2)
    @DisplayName("1.2 字符串模糊搜索与 Token 匹配 (XML 映射器 selectStringSearch)")
    public void testStringSearch() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectStringSearch("order", "pay", 10);
        printQueryResult("1.2 字符串模糊搜索与 Token 匹配", "LogAnalyticsMapper.selectStringSearch", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(3)
    @DisplayName("1.3 MyBatis-Flex 强类型 Fluent 动态查询 (无需手写 SQL)")
    public void testMyBatisFlexFluentQuery() {
        long start = System.currentTimeMillis();
        // 演示 MyBatis-Flex Fluent API 查询 ClickHouse
        QueryWrapper queryWrapper = QueryWrapper.create()
                .select()
                .from("access_log")
                .where("service_name = 'user-service'")
                .and("status_code = 200")
                .orderBy("event_time", false)
                .limit(5);

        List<AccessLog> list = accessLogMapper.selectListByQuery(queryWrapper);
        printQueryResult("1.3 MyBatis-Flex Fluent API 动态查询", "accessLogMapper.selectListByQuery(QueryWrapper)", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 2. ClickHouse 条件聚合 (countIf / sumIf / avgIf)
    // =========================================================================

    @Test
    @Order(4)
    @DisplayName("2.1 条件聚合算子 (XML 映射器 selectServiceQualitySummary)")
    public void testConditionalAggregation() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectServiceQualitySummary();
        printQueryResult("2.1 各服务质量概览 (countIf / avgIf / sumIf 条件聚合)", "LogAnalyticsMapper.selectServiceQualitySummary", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 3. ClickHouse 核心高阶函数 (去重基数 / 分位数 / TopK / 极值关联 / 数组聚合)
    // =========================================================================

    @Test
    @Order(5)
    @DisplayName("3.1 去重基数估算性能对比 (uniq vs uniqCombined64 vs uniqExact)")
    public void testCardinalityFunctions() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectCardinalityComparison();
        printQueryResult("3.1 去重函数对比 (uniq / uniqCombined64 / uniqExact)", "LogAnalyticsMapper.selectCardinalityComparison", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(6)
    @DisplayName("3.2 延迟分位数分析 (P50 / P90 / P95 / P99 / P999 分布)")
    public void testLatencyQuantiles() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectLatencyQuantiles();
        printQueryResult("3.2 响应耗时分位数分析 (quantiles P50/P90/P95/P99/P999)", "LogAnalyticsMapper.selectLatencyQuantiles", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(7)
    @DisplayName("3.3 Top-K 高频热点统计 (topK 热点 URI 与活跃 IP)")
    public void testTopKFunction() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectTopK();
        printQueryResult("3.3 Top-K 热点 URI 与高频 IP 统计 (topK)", "LogAnalyticsMapper.selectTopK", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(8)
    @DisplayName("3.4 极值关联查询 (argMax / argMin 查找最慢接口及关联日志ID)")
    public void testArgMaxAndArgMin() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectArgMaxAndMin();
        printQueryResult("3.4 极值关联查询 (argMax / argMin 查找最慢接口及关联ID)", "LogAnalyticsMapper.selectArgMaxAndMin", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(9)
    @DisplayName("3.5 数组聚合算子 (groupArray / groupUniqArray 将列聚合成数组)")
    public void testGroupArrayFunctions() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectUserTrajectory(45, 5);
        printQueryResult("3.5 用户访问轨迹聚合 (groupArray / groupUniqArray)", "LogAnalyticsMapper.selectUserTrajectory", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 4. 时间序列与分桶分析
    // =========================================================================

    @Test
    @Order(10)
    @DisplayName("4.1 时间分桶统计 (按小时分桶 toStartOfHour)")
    public void testTimeSeriesBucketing() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectHourlyBuckets(24, 24);
        printQueryResult("4.1 最近24小时按小时分桶统计 (toStartOfHour)", "LogAnalyticsMapper.selectHourlyBuckets", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(11)
    @DisplayName("4.2 窗口分析函数 (3小时滑动平均与前后对比)")
    public void testWindowFunctions() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectMovingAverageWindow("order-service", 10);
        printQueryResult("4.2 窗口函数 3小时滑动平均 (OVER / ROWS BETWEEN)", "LogAnalyticsMapper.selectMovingAverageWindow", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 5. JSON 数据提取与深度分析 (ClickHouse JSON Functions)
    // =========================================================================

    @Test
    @Order(12)
    @DisplayName("5.1 JSON 字段解析 (提取设备、浏览器、VIP标识、重试次数、城市)")
    public void testJsonExtraction() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectJsonExtraction(5);
        printQueryResult("5.1 JSON 字段提取 (JSONExtractString / JSONExtractInt / JSONExtractBool)", "LogAnalyticsMapper.selectJsonExtraction", list, System.currentTimeMillis() - start);
    }

    @Test
    @Order(13)
    @DisplayName("5.2 基于 JSON 属性的多维交叉统计 (按城市与VIP分析质量与重试率)")
    public void testJsonAggregation() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectJsonAggregation(10);
        printQueryResult("5.2 基于 JSON 属性的多维交叉统计 (按城市与VIP分析质量与重试率)", "LogAnalyticsMapper.selectJsonAggregation", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 6. 数组类型分析 (Array Functions)
    // =========================================================================

    @Test
    @Order(14)
    @DisplayName("6.1 数组函数分析 (has 标签过滤 与 arrayJoin 标签扁平化展开统计)")
    public void testArrayFunctions() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectArrayJoinAnalysis();
        printQueryResult("6.1 数组扁平化展开与频次统计 (ARRAY JOIN tags)", "LogAnalyticsMapper.selectArrayJoinAnalysis", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 7. 物化视图与预聚合加速
    // =========================================================================

    @Test
    @Order(15)
    @DisplayName("7.1 物化视图预聚合查询 (毫秒级汇总 service_hourly_stats)")
    public void testMaterializedViewQuery() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.selectMaterializedViewStats();
        printQueryResult("7.1 物化视图服务每小时预聚合结果查询", "LogAnalyticsMapper.selectMaterializedViewStats", list, System.currentTimeMillis() - start);
    }

    // =========================================================================
    // 8. 执行计划与索引修剪分析 (EXPLAIN)
    // =========================================================================

    @Test
    @Order(16)
    @DisplayName("8.1 ClickHouse 执行计划分析 (EXPLAIN indexes = 1 检查主键与分区修剪)")
    public void testExplainPlan() {
        long start = System.currentTimeMillis();
        List<Map<String, Object>> list = logAnalyticsMapper.explainIndexPruning(1, "order-service");
        printQueryResult("8.1 ClickHouse 索引修剪与执行计划分析", "LogAnalyticsMapper.explainIndexPruning", list, System.currentTimeMillis() - start);
    }
}
