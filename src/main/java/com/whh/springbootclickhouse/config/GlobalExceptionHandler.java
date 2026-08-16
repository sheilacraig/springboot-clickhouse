package com.whh.springbootclickhouse.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/**
 * 全局异常处理器
 * 统一拦截 Controller 层异常，避免将 SQL 异常堆栈直接暴露给前端
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 参数校验失败（如非法 serviceName、越界的 total/batchSize/limit）
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException e) {
        log.warn("请求参数校验失败: {}", e.getMessage());
        Map<String, Object> body = new HashMap<>();
        body.put("status", "BAD_REQUEST");
        body.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    /**
     * 兜底异常：数据库异常、运行时异常等，只返回简要信息，不暴露堆栈
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception e) {
        log.error("接口处理异常: {}", e.getMessage(), e);
        Map<String, Object> body = new HashMap<>();
        body.put("status", "INTERNAL_ERROR");
        body.put("message", "服务内部错误，请查看服务端日志");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
