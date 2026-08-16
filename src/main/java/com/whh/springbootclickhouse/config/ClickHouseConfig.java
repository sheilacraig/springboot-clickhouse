package com.whh.springbootclickhouse.config;

import com.mybatisflex.spring.FlexSqlSessionFactoryBean;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.ibatis.session.SqlSessionFactory;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

import javax.sql.DataSource;

/**
 * ClickHouse 核心配置类
 * 负责 Mapper 扫描、FlexSqlSessionFactory 以及从外部 schema.sql 自动化加载表结构与物化视图。
 *
 * 注意：mybatis-flex-spring-boot3-starter 的自动装配在 Spring Boot 4 下不生效
 * （容器不会自动创建 SqlSessionFactory，启动报 "Property 'sqlSessionFactory' or
 * 'sqlSessionTemplate' are required"），因此这里必须手动声明 SqlSessionFactory Bean。
 * 相应的，MyBatis 配置（mapper 路径、驼峰映射、日志实现）统一在本类维护，
 * application.yaml 中不再保留 mybatis-flex.* 配置段。
 */
@Slf4j
@Configuration
@MapperScan("com.whh.springbootclickhouse.mapper")
@RequiredArgsConstructor
public class ClickHouseConfig {

    private final DataSource dataSource;

    /**
     * 配置 MyBatis-Flex SqlSessionFactory
     */
    @Bean
    public SqlSessionFactory sqlSessionFactory() throws Exception {
        FlexSqlSessionFactoryBean factoryBean = new FlexSqlSessionFactoryBean();
        factoryBean.setDataSource(dataSource);
        factoryBean.setMapperLocations(new PathMatchingResourcePatternResolver().getResources("classpath:mapper/*.xml"));
        com.mybatisflex.core.mybatis.FlexConfiguration configuration = new com.mybatisflex.core.mybatis.FlexConfiguration();
        configuration.setMapUnderscoreToCamelCase(true);
        configuration.setLogImpl(org.apache.ibatis.logging.slf4j.Slf4jImpl.class);
        factoryBean.setConfiguration(configuration);
        return factoryBean.getObject();
    }

    /**
     * 系统启动时从 classpath:schema.sql 自动执行 DDL 初始化脚本
     * 遵循阿里开发规范：彻底移除 Java 代码中的硬编码 SQL 字符串
     */
    @Bean
    public ApplicationRunner clickHouseSchemaInitializer() {
        return (ApplicationArguments args) -> {
            log.info(">>>>>> 正在通过 classpath:schema.sql 初始化 ClickHouse 表结构与物化视图...");
            try {
                Resource resource = new ClassPathResource("schema.sql");
                ResourceDatabasePopulator populator = new ResourceDatabasePopulator(resource);
                populator.setContinueOnError(true);
                populator.setSeparator(";");
                populator.execute(dataSource);
                log.info(">>>>>> ClickHouse 表结构与物化视图从 schema.sql 初始化完成！");
            } catch (Exception e) {
                log.warn("ClickHouse 初始化表结构提示: {}", e.getMessage());
            }
        };
    }
}
