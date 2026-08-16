package com.whh.springbootclickhouse;

import com.whh.springbootclickhouse.repository.AccessLogRepository;
import com.whh.springbootclickhouse.service.DataGeneratorService;
import lombok.extern.slf4j.Slf4j;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 20 万假数据生成与批量写入测试类
 */
@Slf4j
@SpringBootTest
public class Generate200kDataTest {

    @Autowired
    private DataGeneratorService dataGeneratorService;

    @Autowired
    private AccessLogRepository accessLogRepository;

    @Test
    @DisplayName("生成 200,000 条包含 JSON 负载的假数据并批量写入 ClickHouse")
    public void testGenerate200kLogs() {
        log.info("================== 开始执行 200,000 条假数据生成任务 ==================");

        // 1. 先清空旧数据
        accessLogRepository.truncateTable();

        // 2. 批量生成 200,000 条，每批次 10,000 条
        int totalRecords = 200_000;
        int batchSize = 10_000;

        long startTime = System.currentTimeMillis();
        dataGeneratorService.generateAndInsertData(totalRecords, batchSize);
        long totalDurationMs = System.currentTimeMillis() - startTime;

        // 3. 校验写入条数
        Long count = accessLogRepository.count();
        log.info("====================================================================");
        log.info("【写入结果统计】");
        log.info("  目标生成行数: {}", totalRecords);
        log.info("  实际查询行数: {}", count);
        log.info("  总耗时: {} ms (约 {} 秒)", totalDurationMs, String.format("%.2f", totalDurationMs / 1000.0));
        log.info("  平均写入吞吐: {} rows/sec", String.format("%.2f", (double) totalRecords / (totalDurationMs / 1000.0)));
        log.info("====================================================================");

        assertTrue(count >= totalRecords, "数据库记录数应该大于等于 200,000");
    }
}
