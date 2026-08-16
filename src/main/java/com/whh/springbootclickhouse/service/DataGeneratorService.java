package com.whh.springbootclickhouse.service;

import com.alibaba.fastjson2.JSONObject;
import com.whh.springbootclickhouse.model.AccessLog;
import com.whh.springbootclickhouse.repository.AccessLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

/**
 * 假数据生成服务
 * 用于高性能生成并批量写入 20 万+ 丰富真实的测试数据
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DataGeneratorService {

    private final AccessLogRepository accessLogRepository;

    private static final String[] SERVICES = {
        "user-service", "order-service", "payment-service", "inventory-service", "gateway-service", "auth-service"
    };

    private static final String[] ENVS = {"prod", "staging", "dev"};
    private static final String[] METHODS = {"GET", "POST", "PUT", "DELETE"};

    private static final String[] URIS = {
        "/api/v1/users/login",
        "/api/v1/users/profile",
        "/api/v1/orders/create",
        "/api/v1/orders/query",
        "/api/v1/orders/pay",
        "/api/v1/products/list",
        "/api/v1/products/detail",
        "/api/v1/cart/add",
        "/api/v1/cart/checkout",
        "/api/v1/inventory/deduct"
    };

    private static final String[] DEVICES = {
        "iPhone 15 Pro", "iPhone 14", "Xiaomi 14", "Huawei Mate 60", "Samsung Galaxy S24", "MacBook Pro", "Windows PC"
    };

    private static final String[] BROWSERS = {"Chrome", "Safari", "Edge", "Firefox", "WeChatApp"};
    private static final String[] OS_VERSIONS = {"iOS 17.4", "iOS 16.5", "Android 14", "Android 13", "Windows 11", "macOS Sonoma"};
    private static final String[] CITIES = {"Beijing", "Shanghai", "Shenzhen", "Guangzhou", "Hangzhou", "Chengdu", "Wuhan", "Nanjing"};
    private static final String[] ALL_TAGS = {"vip", "app", "web", "h5", "promo", "coupon", "flash_sale", "ab_test_v2", "gray_release"};

    /**
     * 生成并批量插入测试数据
     *
     * @param totalRecords 总记录数 (例如 200,000)
     * @param batchSize    每批次写入条数 (例如 10,000)
     */
    public void generateAndInsertData(int totalRecords, int batchSize) {
        // 防御性校验：batchSize <= 0 会导致 while 循环中 inserted 永不增长，造成死循环
        if (totalRecords <= 0) {
            throw new IllegalArgumentException("totalRecords 必须为正整数: " + totalRecords);
        }
        if (batchSize <= 0) {
            throw new IllegalArgumentException("batchSize 必须为正整数: " + batchSize);
        }
        log.info(">>>>>> 开始生成并写入 {} 条假数据，每批次大小: {}...", totalRecords, batchSize);
        long startTime = System.currentTimeMillis();

        int inserted = 0;
        LocalDateTime now = LocalDateTime.now();

        List<AccessLog> batchList = new ArrayList<>(batchSize);

        while (inserted < totalRecords) {
            int currentBatchSize = Math.min(batchSize, totalRecords - inserted);
            batchList.clear();

            for (int i = 0; i < currentBatchSize; i++) {
                batchList.add(buildRandomLog(now));
            }

            long batchStart = System.currentTimeMillis();
            accessLogRepository.batchInsert(batchList);
            inserted += currentBatchSize;
            long batchCost = System.currentTimeMillis() - batchStart;

            log.info("已写入 [{}/{}] 条数据，当前批次耗时: {} ms，总进度: {}%",
                inserted, totalRecords, batchCost, String.format("%.2f", (inserted * 100.0 / totalRecords)));
        }

        long totalCost = System.currentTimeMillis() - startTime;
        double qps = (double) totalRecords / (totalCost / 1000.0);
        log.info(">>>>>> 假数据生成与批量写入全部完成！总条数: {}, 总耗时: {} ms ({} 秒), 写入速度: {} 条/秒 (QPS)",
            totalRecords, totalCost, String.format("%.2f", totalCost / 1000.0), String.format("%.2f", qps));
    }

    /**
     * 构造单条高拟真日志记录
     */
    private AccessLog buildRandomLog(LocalDateTime baseTime) {
        ThreadLocalRandom random = ThreadLocalRandom.current();

        String service = SERVICES[random.nextInt(SERVICES.length)];
        String env = random.nextDouble() < 0.8 ? "prod" : (random.nextDouble() < 0.6 ? "staging" : "dev");
        String method = METHODS[random.nextInt(METHODS.length)];
        String uri = URIS[random.nextInt(URIS.length)];
        long userId = random.nextLong(100000, 105000); // 集中在 5000 个用户，便于测试去重、复购与活跃度
        int tenantId = random.nextInt(1, 10);

        // 状态码分布模拟: 85% 200, 5% 400, 3% 404, 5% 500, 2% 503
        int statusCode;
        String logLevel;
        double codeRand = random.nextDouble();
        if (codeRand < 0.85) {
            statusCode = 200;
            logLevel = "INFO";
        } else if (codeRand < 0.90) {
            statusCode = 400;
            logLevel = "WARN";
        } else if (codeRand < 0.93) {
            statusCode = 404;
            logLevel = "WARN";
        } else if (codeRand < 0.98) {
            statusCode = 500;
            logLevel = "ERROR";
        } else {
            statusCode = 503;
            logLevel = "ERROR";
        }

        // 耗时模拟: 正常分布 10ms~250ms，5% 长尾尖刺 500ms~3500ms
        long durationMs;
        if (random.nextDouble() < 0.95) {
            durationMs = random.nextLong(10, 250);
        } else {
            durationMs = random.nextLong(500, 3500);
        }

        long bytesSent = random.nextLong(200, 20480);

        // 随机分配 1~3 个业务标签
        int tagCount = random.nextInt(1, 4);
        List<String> tags = new ArrayList<>(tagCount);
        for (int i = 0; i < tagCount; i++) {
            String tag = ALL_TAGS[random.nextInt(ALL_TAGS.length)];
            if (!tags.contains(tag)) {
                tags.add(tag);
            }
        }

        // 构造结构化 JSON 扩展信息 (使用 FastJSON2)
        JSONObject extraJson = new JSONObject();
        extraJson.put("device", DEVICES[random.nextInt(DEVICES.length)]);
        extraJson.put("browser", BROWSERS[random.nextInt(BROWSERS.length)]);
        extraJson.put("os_version", OS_VERSIONS[random.nextInt(OS_VERSIONS.length)]);
        boolean isVip = random.nextDouble() < 0.25;
        extraJson.put("is_vip", isVip);
        extraJson.put("retry_count", random.nextInt(0, 4));

        JSONObject location = new JSONObject();
        location.put("country", "CN");
        location.put("city", CITIES[random.nextInt(CITIES.length)]);
        extraJson.put("location", location);

        if (statusCode >= 500) {
            JSONObject errorInfo = new JSONObject();
            errorInfo.put("code", "ERR_SYS_" + statusCode);
            errorInfo.put("msg", "Internal service exception on " + service);
            errorInfo.put("stack_trace_snippet", "NullPointerException at line " + random.nextInt(50, 500));
            extraJson.put("error_info", errorInfo);
        }

        // 时间分布：过去 7 天内随机偏移，包含秒与毫秒
        long secondOffset = random.nextLong(0, 7 * 24 * 3600);
        long nanoOffset = random.nextLong(0, 1_000_000_000);
        LocalDateTime eventTime = baseTime.minusSeconds(secondOffset).minusNanos(nanoOffset);

        String ip = String.format("%d.%d.%d.%d",
            random.nextInt(1, 224),
            random.nextInt(1, 255),
            random.nextInt(1, 255),
            random.nextInt(1, 255)
        );

        return AccessLog.builder()
            .logId(UUID.randomUUID().toString())
            .traceId(UUID.randomUUID().toString().replace("-", ""))
            .serviceName(service)
            .env(env)
            .logLevel(logLevel)
            .userId(userId)
            .tenantId(tenantId)
            .ipAddress(ip)
            .requestMethod(method)
            .requestUri(uri)
            .statusCode(statusCode)
            .durationMs(durationMs)
            .bytesSent(bytesSent)
            .tags(tags)
            .extraJson(extraJson.toJSONString())
            .eventTime(eventTime)
            .build();
    }
}
