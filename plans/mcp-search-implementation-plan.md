# MCP 搜索服务器实现计划

## 需求概述

| 项目               | 内容                                 |
| ------------------ | ------------------------------------ |
| **运行时**         | Deno                                 |
| **浏览器引擎**     | Playwright + @lightpanda/browser     |
| **分支**           | deno+playwright（不涉及主分支）      |
| **测试框架**       | deno test                            |
| **支持的搜索引擎** | Bing, Baidu, Google, DuckDuckGo      |
| **工具设计**       | 统一工具 `search_web(query, engine)` |

## 技术栈

```mermaid
graph LR
    A[Deno Runtime] --> B[main.ts 入口函数]
    B --> C[Playwright]
    B --> D[@lightpanda/browser]
    C --> E[chromium.connectOverCDP]
    D --> E
    E --> F[浏览器实例]
    F --> G[搜索页面抓取]
```

## 项目结构

```
web-fetch-mcp/
├── src/
│   ├── main.ts              # 入口函数（重写）
│   ├── search/
│   │   ├── mod.ts           # 搜索模块导出
│   │   ├── types.ts         # 搜索相关类型定义
│   │   ├── factory.ts       # 搜索引擎工厂
│   │   ├── base.ts          # 搜索引擎基类
│   │   └── engines/
│   │       ├── bing.ts      # Bing 搜索实现
│   │       ├── baidu.ts     # Baidu 搜索实现
│   │       ├── google.ts    # Google 搜索实现
│   │       └── duckduckgo.ts # DuckDuckGo 搜索实现
│   └── tests/
│       ├── search_test.ts   # 搜索模块单元测试
│       └── browser_test.ts  # 浏览器集成测试
├── plans/
│   └── mcp-search-implementation-plan.md
├── main_test.ts             # 现有测试文件
├── main.ts                  # 现有入口文件（将重写）
└── deno.json
```

## 实现步骤

### 步骤 1: 重构 main.ts 为入口函数

- [ ] 将 main.ts 改造为标准入口函数
- [ ] 保留 lightpanda + playwright CDP 连接
- [ ] 添加 MCP 服务器初始化逻辑
- [ ] 保持开发模式 `deno run --watch main.ts`

### 步骤 2: 创建搜索模块基础结构

- [ ] 创建 `src/search/types.ts` - 定义搜索结果类型
- [ ] 创建 `src/search/base.ts` - 抽象基类 `SearchEngine`
- [ ] 创建 `src/search/factory.ts` - 搜索引擎工厂

### 步骤 3: 实现各个搜索引擎适配器

- [ ] 创建 `src/search/engines/bing.ts`
  - URL: `https://www.bing.com/search?q={query}`
  - Playwright 页面抓取 + cheerio 解析

- [ ] 创建 `src/search/engines/baidu.ts`
  - URL: `https://www.baidu.com/s?wd={query}`
  - 处理中文编码

- [ ] 创建 `src/search/engines/google.ts`
  - URL: `https://www.google.com/search?q={query}`
  - 处理反爬虫机制

- [ ] 创建 `src/search/engines/duckduckgo.ts`
  - URL: `https://duckduckgo.com/html/?q={query}`
  - HTML 版本

### 步骤 4: 编写单元测试

- [ ] 创建 `src/search_test.ts`
  - 使用 `deno test` 框架
  - 测试搜索结果解析
  - 测试各引擎适配器

- [ ] 创建 `src/browser_test.ts`
  - 浏览器连接测试
  - 页面加载测试

### 步骤 5: 集成 MCP 协议

- [ ] 注册 `search_web` 工具到 MCP SDK
- [ ] 处理请求路由
- [ ] 错误处理

## 搜索结果数据格式

```typescript
interface SearchResult {
  title: string; // 搜索结果标题
  url: string; // 结果链接
  snippet: string; // 结果摘要/描述
  engine: string; // 来源搜索引擎
  query: string; // 搜索关键词
}

interface SearchResponse {
  results: SearchResult[];
  total: number; // 结果总数
  engine: string; // 使用的搜索引擎
  query: string; // 搜索关键词
}
```

## MCP 工具定义

```typescript
{
  name: "search_web",
  description: "使用指定搜索引擎搜索网页",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "搜索关键词"
      },
      engine: {
        type: "string",
        enum: ["bing", "baidu", "google", "duckduckgo"],
        default: "bing",
        description: "搜索引擎"
      },
      limit: {
        type: "number",
        default: 10,
        description: "返回结果数量限制"
      }
    },
    required: ["query"]
  }
}
```

## 入口函数设计

```typescript
// main.ts
import { serve } from "@modelcontextprotocol/sdk/server.ts";
import { lightpanda } from "@lightpanda/browser";
import { chromium } from "playwright-core";

interface ServerConfig {
  host: string;
  port: number;
  lightpandaPort: number;
}

export async function createServer(config: ServerConfig) {
  // 1. 启动 lightpanda
  const lpdOpts = { host: "127.0.0.1", port: config.lightpandaPort };
  const proc = await lightpanda.serve(lpdOpts);

  // 2. 连接 playwright
  const endpointURL = `ws://${lpdOpts.host}:${lpdOpts.port}`;
  const browser = await chromium.connectOverCDP(endpointURL);

  // 3. 创建 MCP 服务器
  const server = serve({
    name: "web-search-mcp",
    version: "1.0.0",
  });

  // 4. 注册工具
  server.tool("search_web", searchWebHandler(browser));

  return server;
}

// 入口
if (import.meta.main) {
  const server = await createServer({
    host: "127.0.0.1",
    port: 3100,
    lightpandaPort: 9222,
  });
  await server.start();
}
```

## 单元测试示例

```typescript
// src/search_test.ts
import { assertEquals } from "@std/assert";
import { SearchFactory } from "./search/factory.ts";
import { BingAdapter } from "./search/engines/bing.ts";

Deno.test("SearchFactory creates correct adapter", () => {
  const adapter = SearchFactory.create("bing");
  assertEquals(adapter instanceof BingAdapter, true);
});

Deno.test("SearchFactory throws on unknown engine", () => {
  assertThrows(() => SearchFactory.create("unknown"));
});
```

## 依赖项（deno.json）

```json
{
  "imports": {
    "@modelcontextprotocol/sdk": "npm:@modelcontextprotocol/sdk@^1.28.0",
    "@lightpanda/browser": "npm:@lightpanda/browser@^1.2.0",
    "@std/assert": "jsr:@std/assert@1",
    "cheerio": "npm:cheerio@^1.2.0",
    "playwright": "npm:playwright@^1.58.2",
    "playwright-core": "npm:playwright-core@^1.58.2"
  }
}
```

## 验证检查清单

- [ ] `deno run --watch main.ts` 正常启动
- [ ] `deno test` 所有测试通过
- [ ] Playwright + lightpanda CDP 连接正常
- [ ] 各搜索引擎抓取功能正常
- [ ] MCP 协议兼容
