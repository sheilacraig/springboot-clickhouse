package com.whh.springbootclickhouse.mapper;

import com.whh.springbootclickhouse.model.AccessLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * ClickHouse 深度分析与 OLAP 聚合查询 Mapper
 * 对应 XML 文件: resources/mapper/LogAnalyticsMapper.xml
 * 完全遵循阿里规范，将多维指标、分位数、JSON抽取、时间分桶、物化视图等复杂 SQL 外部化解耦
 */
@Mapper
public interface LogAnalyticsMapper {

    /**
     * 1.1 基础范围过滤与排序分页
     */
    List<AccessLog> selectBasicFiltered(
            @Param("serviceName") String serviceName,
            @Param("minStatusCode") int minStatusCode,
            @Param("limit") int limit,
            @Param("offset") int offset
    );

    /**
     * 1.2 字符串模糊搜索与 Token 匹配
     */
    List<Map<String, Object>> selectStringSearch(
            @Param("keyword") String keyword,
            @Param("token") String token,
            @Param("limit") int limit
    );

    /**
     * 2.1 条件聚合算子 (countIf, sumIf, avgIf 单次扫描计算多维质量指标)
     */
    List<Map<String, Object>> selectServiceQualitySummary();

    /**
     * 3.1 去重基数估算对比 (uniq vs uniqCombined64 vs uniqExact)
     */
    List<Map<String, Object>> selectCardinalityComparison();

    /**
     * 3.2 延迟分位数统计 (P50 / P90 / P95 / P99 / P999 分布)
     */
    List<Map<String, Object>> selectLatencyQuantiles();

    /**
     * 3.3 Top-K 高频热点统计 (topK 热点 URI 与活跃 IP)
     */
    List<Map<String, Object>> selectTopK();

    /**
     * 3.4 极值关联查询 (argMax / argMin 查找最慢接口及关联日志ID)
     */
    List<Map<String, Object>> selectArgMaxAndMin();

    /**
     * 3.5 用户访问轨迹数组聚合 (groupArray / groupUniqArray)
     */
    List<Map<String, Object>> selectUserTrajectory(
            @Param("minVisitCount") int minVisitCount,
            @Param("limit") int limit
    );

    /**
     * 4.1 时间分桶统计 (按小时分桶 toStartOfHour)
     */
    List<Map<String, Object>> selectHourlyBuckets(
            @Param("hours") int hours,
            @Param("limit") int limit
    );

    /**
     * 4.2 窗口分析函数 (3小时滑动平均与前后对比)
     */
    List<Map<String, Object>> selectMovingAverageWindow(
            @Param("serviceName") String serviceName,
            @Param("limit") int limit
    );

    /**
     * 5.1 JSON 字段解析 (提取设备、浏览器、VIP标识、重试次数、城市)
     */
    List<Map<String, Object>> selectJsonExtraction(@Param("limit") int limit);

    /**
     * 5.2 基于 JSON 属性的多维交叉统计 (按城市与VIP分析质量与重试率)
     */
    List<Map<String, Object>> selectJsonAggregation(@Param("limit") int limit);

    /**
     * 6.1 数组扁平化展开与频次统计 (ARRAY JOIN tags)
     */
    List<Map<String, Object>> selectArrayJoinAnalysis();

    /**
     * 7.1 物化视图预聚合查询 (service_hourly_stats 毫秒级汇总)
     */
    List<Map<String, Object>> selectMaterializedViewStats();

    /**
     * 8.1 执行计划与索引修剪分析 (EXPLAIN indexes = 1)
     */
    List<Map<String, Object>> explainIndexPruning(
            @Param("tenantId") int tenantId,
            @Param("serviceName") String serviceName
    );
}
