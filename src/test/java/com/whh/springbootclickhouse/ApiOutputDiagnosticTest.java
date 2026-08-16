package com.whh.springbootclickhouse;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONWriter;
import com.whh.springbootclickhouse.controller.ClickHouseLogController;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@Slf4j
@SpringBootTest
public class ApiOutputDiagnosticTest {

    @Autowired
    private ClickHouseLogController controller;

    @Test
    public void testAllControllerOutputs() {
        log.info("========== 1. /api/logs/count ==========");
        log.info(JSON.toJSONString(controller.getCount(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 2. /api/logs/analytics/service-quality ==========");
        log.info(JSON.toJSONString(controller.getServiceQuality(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 3. /api/logs/analytics/materialized-view ==========");
        log.info(JSON.toJSONString(controller.getMaterializedViewStats(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 4. /api/logs/analytics/hourly-buckets ==========");
        log.info(JSON.toJSONString(controller.getHourlyBuckets(24, 24), JSONWriter.Feature.PrettyFormat));

        log.info("========== 5. /api/logs/analytics/moving-avg ==========");
        log.info(JSON.toJSONString(controller.getMovingAverage("order-service", 10), JSONWriter.Feature.PrettyFormat));

        log.info("========== 6. /api/logs/analytics/quantiles ==========");
        log.info(JSON.toJSONString(controller.getLatencyQuantiles(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 7. /api/logs/analytics/topk ==========");
        log.info(JSON.toJSONString(controller.getTopK(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 8. /api/logs/analytics/cardinality ==========");
        log.info(JSON.toJSONString(controller.getCardinality(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 9. /api/logs/analytics/argmax-min ==========");
        log.info(JSON.toJSONString(controller.getArgMaxAndMin(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 10. /api/logs/analytics/trajectory ==========");
        log.info(JSON.toJSONString(controller.getUserTrajectory(30, 8), JSONWriter.Feature.PrettyFormat));

        log.info("========== 11. /api/logs/analytics/json-aggregation ==========");
        log.info(JSON.toJSONString(controller.getJsonAggregation(10), JSONWriter.Feature.PrettyFormat));

        log.info("========== 12. /api/logs/analytics/array-join ==========");
        log.info(JSON.toJSONString(controller.getArrayJoinAnalysis(), JSONWriter.Feature.PrettyFormat));

        log.info("========== 13. /api/logs/analytics/json-extract ==========");
        log.info(JSON.toJSONString(controller.getJsonExtract(8), JSONWriter.Feature.PrettyFormat));

        log.info("========== 14. /api/logs/analytics/basic-filter ==========");
        log.info(JSON.toJSONString(controller.getBasicFilter("order-service", 200, 5, 0), JSONWriter.Feature.PrettyFormat));
    }
}
