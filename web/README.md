# ClickHouse 实时日志与高阶 OLAP 分析大盘前端 (Web)

本项目是基于 **React 19 + TypeScript + Vite 8 + Tailwind CSS v4** 构建的企业级 ClickHouse 实时日志与高阶 OLAP 数据可视化分析大盘。

---

## 架构与网络拓扑

```mermaid
graph LR
    subgraph Browser ["🖥️ 用户浏览器"]
        UI["React 19 前端大盘<br/>(http://localhost:5173 或 8080)"]
    end

    subgraph Backend ["☕ Spring Boot 3 后端服务 (:8080)"]
        Controller["ClickHouseLogController<br/>(/api/logs/*)"]
        Service["DataGeneratorService / Mapper"]
    end

    subgraph Database ["🚀 ClickHouse 数据库集群"]
        CH["ClickHouse Server<br/>(192.168.100.10:8123)"]
        Tables[("app_log.access_log<br/>app_log.mv_service_hourly_stats")]
    end

    UI -- "1. HTTP / REST API" --> Controller
    Controller --> Service
    Service -- "2. JDBC (HikariCP / LZ4)" --> CH
    CH --> Tables
```

- **开发调试模式**：前端在 `http://localhost:5173` 运行，通过 Vite 反向代理将 `/api/*` 请求转发至 Spring Boot 后端 `http://localhost:8080`。
- **生产集成模式**：前端执行 `npm run build` 生成的静态资源已内置集成至后端的 `src/main/resources/static/` 目录中，启动 Spring Boot 后直接访问 `http://localhost:8080/` 即可全功能运行。
- **ClickHouse 目标地址**：后端数据源连接至 `192.168.100.10:8123`（数据库 `app_log`）。

---

## 技术栈选型

| 领域 | 选型与版本 | 说明 |
| :--- | :--- | :--- |
| **构建工具** | **Vite 8** | 毫秒级极速冷启动与 HMR 热更新 |
| **前端框架** | **React 19** | 最新并发特性与轻量化状态流 |
| **语言规范** | **TypeScript 5.x** | 全链路强类型约束与接口契约校验 |
| **样式引擎** | **Tailwind CSS v4** | 现代化深色主题、流畅微动效与响应式布局 |
| **图表组件** | **Recharts** | 高性能 SVG 数据可视化（面积图、折线图、柱状图） |
| **图标库** | **Lucide React** | 现代化专业工程图标套件 |

---

## 核心功能模块

### 1. 📊 实时物化视图与服务质量大盘 (`DashboardTab`)
- 实时展示微服务访问总量、成功率、错误率、平均耗时与最大耗时。
- 直观对比 ClickHouse `AggregatingMergeTree` 物化视图预聚合引擎与原始明细扫描性能。

### 2. 📈 时序分桶与滑动窗口分析 (`TimeSeriesTab`)
- 基于 ClickHouse `toStartOfHour` 算子实现 24 小时动态时序流量（QPS 与 5xx 错误分布）多维度堆叠面积图。
- 基于 `OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` 实现 3 小时滑动平均平滑分析。

### 3. 🎯 核心高阶 OLAP 算子全景 (`OlapTab`)
- **耗时分位数 (SLA)**：P50 / P90 / P95 / P99 / P99.9 延迟分位数统计 (`quantiles(0.5, 0.9, 0.95, 0.99, 0.999)`)。
- **Top-K 热点统计**：基于 Space-Saving 算法的高频请求 URI 与活跃 IP 统计 (`topK(10)`)。
- **基数去重估算对比**：HyperLogLog 算法（`uniq` / `uniqCombined64`）与精确去重（`uniqExact`）在亿级数据下的耗时与精度评测。
- **最值关联属性分析**：利用 `argMax` / `argMin` 算子瞬间锁定最大耗时对应的日志 ID、接口 URI 与发生时间。
- **用户访问行为轨迹**：基于 `groupArray` 与 `groupUniqArray` 数组聚合提取高频访问路径。

### 4. 🔍 JSON 字段与标签数组分析 (`JsonTab`)
- **JSON 属性提取**：提取 `extra_json` 中的设备类型、OS 版本与城市信息。
- **多维交叉统计**：城市画像 x VIP 等级的访问质量与平均耗时交叉报表。
- **标签扁平化展开**：基于 `ARRAY JOIN tags` 分析业务标签热度分布。

### 5. ⚡ 日志明细检索与 EXPLAIN 执行计划分析器 (`LogsTab`)
- 支持微服务、状态码等多维条件组合过滤分页查询。
- 一键触发 ClickHouse `EXPLAIN indexes = 1` 索引修剪分析，可视化展示主键过滤（Primary Index Parts / Marks Pruned）效果。
- 内置 JSON 结构体抽屉与格式化查看。

### 6. 🚀 假数据生成与交互工具 (`GenerateModal`)
- 提供模态弹窗，支持自定义总条数（默认 20 万条）与批次大小（默认 1 万/批）。
- 实时展示 JDBC 流式写入进度、总耗时与吞吐量（行/秒）。
- 支持一键清空表与一键刷新最新数据。

---

## 快速上手

### 1. 安装依赖
```bash
cd web
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```
启动后访问：👉 **`http://localhost:5173`**

> **提示**：开发环境下，Vite 自动将 `/api/*` 请求代理转发到本地 Spring Boot 后端 `http://localhost:8080`。确保后端已正常启动并连接到 ClickHouse (`192.168.100.10:8123`)。

### 3. 构建生产资源包
```bash
npm run build
```
打包产物将输出至 `dist/` 目录。如需更新 Spring Boot 内置静态资源，可将打包产物同步至 `src/main/resources/static/`。

---

## 目录结构

```text
web/
├── public/
│   ├── favicon.svg             # 网站图标
│   └── icons.svg               # SVG 图标精灵
├── src/
│   ├── api/
│   │   └── client.ts           # 统一 REST API 客户端 (封装全套 15 类 OLAP 接口)
│   ├── assets/                 # 静态图片资源
│   ├── components/
│   │   ├── Navbar.tsx          # 顶部导航栏 (含总行数指标、假数据生成与刷新按钮)
│   │   ├── KpiCards.tsx        # 核心 KPI 汇总卡片
│   │   ├── GenerateModal.tsx   # 20 万假数据生成模态弹窗
│   │   └── tabs/
│   │       ├── DashboardTab.tsx    # 实时大盘与物化视图
│   │       ├── TimeSeriesTab.tsx   # 24h 时序分桶与滑动平均
│   │       ├── OlapTab.tsx         # 高阶 OLAP (分位数/Top-K/基数估算/轨迹/argMax)
│   │       ├── JsonTab.tsx         # JSON 结构体解析与 ARRAY JOIN 标签分析
│   │       └── LogsTab.tsx         # 日志明细检索与 EXPLAIN 索引分析
│   ├── types/
│   │   └── api.ts              # 后端 DTO 与 VO TypeScript 类型契约
│   ├── App.tsx                 # 根组件 (Tab 切换与状态中枢)
│   ├── index.css               # 全局样式与 Tailwind CSS v4 变量导入
│   └── main.tsx                # React 入口挂载文件
├── .gitignore                  # 前端专用 Git 忽略配置
├── package.json                # 项目依赖与 Scripts
├── tsconfig.json               # TypeScript 基础配置
└── vite.config.ts              # Vite 构建与反向代理配置
```

---

## 网络与反向代理自定义

如后端 Spring Boot 服务运行在不同端口或远程服务器，可直接修改 [`vite.config.ts`](file:///c:/Users/wang/IdeaProjects/springboot-clickhouse/web/vite.config.ts) 中的 proxy 规则：

```typescript
// web/vite.config.ts
export default defineConfig({
  // ...
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 修改为你的 Spring Boot 后端地址
        changeOrigin: true
      }
    }
  }
});
```
