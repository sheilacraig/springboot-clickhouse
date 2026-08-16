package com.whh.springbootclickhouse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class SpringbootClickhouseApplication {

    public static void main(String[] args) {
        // 固定 JVM 默认时区，与 ClickHouse 表结构 DateTime64(3, 'Asia/Shanghai') 对齐，
        // 避免部署到非东八区机器时 event_time 写入错位
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Shanghai"));
        SpringApplication.run(SpringbootClickhouseApplication.class, args);
    }

}
