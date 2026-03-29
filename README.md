# web-fetch-mcp

一个 Model Context Protocol (MCP) 服务器，为 AI 助手提供网页搜索功能。

## 功能特性

- **多搜索引擎支持**：Bing、Baidu、Google、DuckDuckGo
- **统一工具接口**：通过 `search_web` 工具搜索所有支持的搜索引擎
- **轻量级浏览器**：使用 Lightpanda + Playwright 进行页面抓取

## 工具列表

| 工具         | 描述                     |
| ------------ | ------------------------ |
| `search_web` | 使用指定搜索引擎搜索网页 |

### search_web 参数

| 参数     | 类型   | 默认值 | 描述             |
| -------- | ------ | ------ | ---------------- |
| `query`  | string | 必需   | 搜索关键词       |
| `engine` | string | `bing` | 搜索引擎         |
| `limit`  | number | `10`   | 返回结果数量限制 |

### 支持的搜索引擎

- `bing` - Microsoft Bing
- `baidu` - 百度搜索
- `google` - Google 搜索
- `duckduckgo` - DuckDuckGo 搜索

## 安装

### 使用 Deno（推荐）

```bash
# 克隆仓库
git clone https://github.com/xiaozhuabcd1234/web-fetch-mcp.git
cd web-fetch-mcp

# 运行开发模式
deno task dev

# 运行测试
deno test

# 运行主程序
deno run --allow-net --allow-env main.ts
```

## 使用方法

### 启动服务器

```bash
deno run --allow-net --allow-env main.ts
```

服务器将在 `http://127.0.0.1:3100` 启动。

### Claude Desktop 集成

添加到 `claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "web-search": {
      "command": "deno",
      "args": ["run", "--allow-net", "--allow-env", "main.ts"],
      "cwd": "/path/to/web-fetch-mcp"
    }
  }
}
```

## 项目结构

```
web-fetch-mcp/
├── src/
│   ├── search/
│   │   ├── mod.ts           # 搜索模块导出
│   │   ├── types.ts         # 类型定义
│   │   ├── factory.ts       # 搜索引擎工厂
│   │   ├── base.ts          # 搜索引擎基类
│   │   └── engines/
│   │       ├── bing.ts      # Bing 适配器
│   │       ├── baidu.ts     # Baidu 适配器
│   │       ├── google.ts    # Google 适配器
│   │       └── duckduckgo.ts # DuckDuckGo 适配器
├── main.ts                   # MCP 服务器入口
├── main_test.ts             # 入口模块测试
├── src/search_test.ts       # 搜索模块测试
├── deno.json                 # Deno 配置
└── plans/
    └── mcp-search-implementation-plan.md
```

## 技术架构

```mermaid
graph LR
    A[Deno Runtime] --> B[main.ts]
    B --> C[Playwright]
    B --> D[@lightpanda/browser]
    C --> E[chromium.connectOverCDP]
    D --> E
    E --> F[浏览器实例]
    F --> G[搜索页面抓取]
```

### 核心模块

- **search/base.ts**：抽象基类 `SearchEngine`，定义搜索引擎接口
- **search/factory.ts**：工厂模式创建搜索引擎适配器
- **search/engines/\*.ts**：各搜索引擎具体实现

## 环境要求

- [Deno](https://deno.land/) 2.0+
- Chromium/Chrome 浏览器（通过 Lightpanda 管理）

## 依赖

- `@lightpanda/browser` - 轻量级浏览器管理
- `playwright-core` - Playwright 核心库
- `cheerio` - HTML 解析
- `@modelcontextprotocol/sdk` - MCP 协议支持

## 开源协议

GPL-3.0-only - 详见 [LICENSE](LICENSE) 文件。
