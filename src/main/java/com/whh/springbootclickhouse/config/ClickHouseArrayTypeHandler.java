package com.whh.springbootclickhouse.config;

import org.apache.ibatis.type.BaseTypeHandler;
import org.apache.ibatis.type.JdbcType;
import org.apache.ibatis.type.MappedJdbcTypes;
import org.apache.ibatis.type.MappedTypes;

import java.sql.*;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * ClickHouse Array(String) 类型处理器
 * 支持 List<String> 与 ClickHouse Array(String) 之间的双向类型转换
 */
@MappedJdbcTypes(JdbcType.ARRAY)
@MappedTypes(List.class)
public class ClickHouseArrayTypeHandler extends BaseTypeHandler<List<String>> {

    @Override
    public void setNonNullParameter(PreparedStatement ps, int i, List<String> parameter, JdbcType jdbcType) throws SQLException {
        Array array = ps.getConnection().createArrayOf("String", parameter.toArray());
        ps.setArray(i, array);
    }

    @Override
    public List<String> getNullableResult(ResultSet rs, String columnName) throws SQLException {
        return extractList(rs.getArray(columnName));
    }

    @Override
    public List<String> getNullableResult(ResultSet rs, int columnIndex) throws SQLException {
        return extractList(rs.getArray(columnIndex));
    }

    @Override
    public List<String> getNullableResult(CallableStatement cs, int columnIndex) throws SQLException {
        return extractList(cs.getArray(columnIndex));
    }

    private List<String> extractList(Array array) throws SQLException {
        if (array == null) {
            return new ArrayList<>();
        }
        try {
            Object obj = array.getArray();
            if (obj instanceof String[] strArr) {
                return new ArrayList<>(Arrays.asList(strArr));
            } else if (obj instanceof Object[] objArr) {
                List<String> list = new ArrayList<>(objArr.length);
                for (Object o : objArr) {
                    list.add(String.valueOf(o));
                }
                return list;
            }
            return new ArrayList<>();
        } finally {
            // 读取完成后释放底层资源
            array.free();
        }
    }
}
