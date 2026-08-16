package com.whh.springbootclickhouse.mapper;

import com.mybatisflex.core.BaseMapper;
import com.whh.springbootclickhouse.model.AccessLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * AccessLog 基础数据访问接口 (MyBatis-Flex BaseMapper)
 * 提供实体标准 CRUD、Fluent QueryWrapper 链式查询以及批量写入
 */
@Mapper
public interface AccessLogMapper extends BaseMapper<AccessLog> {

    /**
     * 清空表数据
     */
    void truncateAccessLog();

    /**
     * 清空物化视图目标表数据
     */
    void truncateHourlyStats();

    /**
     * 获取最新日志记录 (XML 映射)
     */
    List<AccessLog> selectLatestLogs(@Param("limit") int limit);
}
