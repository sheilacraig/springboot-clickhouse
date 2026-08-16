package com.whh.springbootclickhouse.model;

import com.mybatisflex.annotation.Column;
import com.mybatisflex.annotation.Id;
import com.mybatisflex.annotation.KeyType;
import com.mybatisflex.annotation.Table;
import com.whh.springbootclickhouse.config.ClickHouseArrayTypeHandler;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

/**
 * ClickHouse 访问日志实体模型 (MyBatis-Flex Entity)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("access_log")
public class AccessLog implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 日志唯一ID (UUID)
     */
    @Id(keyType = KeyType.None)
    private String logId;

    /**
     * 分布式链路追踪 TraceId
     */
    private String traceId;

    /**
     * 服务名称 (如: user-service, order-service)
     */
    private String serviceName;

    /**
     * 环境 (prod, staging, dev)
     */
    private String env;

    /**
     * 日志级别 (INFO, WARN, ERROR, DEBUG)
     */
    private String logLevel;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 租户ID
     */
    private Integer tenantId;

    /**
     * 客户端IP地址
     */
    private String ipAddress;

    /**
     * HTTP请求方式 (GET, POST, PUT, DELETE)
     */
    private String requestMethod;

    /**
     * 请求URI路径 (如: /api/v1/orders/create)
     */
    private String requestUri;

    /**
     * HTTP状态码 (如: 200, 400, 404, 500)
     */
    private Integer statusCode;

    /**
     * 接口响应耗时 (毫秒)
     */
    private Long durationMs;

    /**
     * 响应发送字节数
     */
    private Long bytesSent;

    /**
     * 业务标签列表 (Array(String))
     */
    @Column(typeHandler = ClickHouseArrayTypeHandler.class)
    private List<String> tags;

    /**
     * 附加结构化JSON扩展字段 (JSON 字符串)
     */
    private String extraJson;

    /**
     * 日志事件发生时间 (精确到毫秒)
     */
    private LocalDateTime eventTime;
}
