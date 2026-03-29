/**
 * MCP 搜索服务器入口
 *
 * 使用 Deno + Playwright + @lightpanda/browser + @modelcontextprotocol/sdk
 */

import { lightpanda } from "@lightpanda/browser";
import { type Browser, chromium, type Page } from "playwright-core";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "@zod/zod";
import {
  type SearchEngineType,
  SearchFactory,
  type SearchOptions,
} from "./src/search/mod.ts";

interface ServerConfig {
  /** Lightpanda 端口 */
  lightpandaPort: number;
}

let browser: Browser | null = null;

/**
 * 创建 MCP 搜索服务器
 */
export async function createServer(_config: ServerConfig): Promise<{
  close: () => Promise<void>;
}> {
  // 1. 启动 lightpanda
  const lpdOpts = {
    host: "127.0.0.1",
    port: _config.lightpandaPort,
  };
  const proc = await lightpanda.serve(lpdOpts);

  // 2. 连接 playwright
  const endpointURL = `ws://${lpdOpts.host}:${lpdOpts.port}`;
  browser = await chromium.connectOverCDP(endpointURL);

  console.error("MCP Search Server starting...");
  console.error(`Connected to browser via ${endpointURL}`);

  // 3. 创建 MCP 服务器 (stdio)
  const transport = new StdioServerTransport();
  const server = new McpServer({
    name: "web-search-mcp",
    version: "1.0.0",
  });

  // ✅ 新 API：使用 registerTool 注册工具
  // 自动处理 tools/list 和 tools/call，无需手动设置请求处理器
  server.registerTool(
    "search_web",
    {
      title: "Web Search", // 新增：标题
      description: "使用指定搜索引擎搜索网页",
      inputSchema: {
        query: z.string().describe("搜索关键词"),
        engine: z
          .enum(["bing", "baidu", "google", "duckduckgo"])
          .default("bing")
          .describe("搜索引擎"),
        limit: z.number().default(10).describe("返回结果数量限制"),
      },
      // 可选：添加输出模式以获得更好的类型安全
      // outputSchema: z.object({ ... })
    },
    // 处理器函数接收解析后的参数
    async ({ query, engine, limit }) => {
      try {
        const result = await handleSearch({
          query,
          engine: engine as SearchEngineType,
          limit,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
          // 可选：同时返回结构化数据，便于客户端解析
          structuredContent: result,
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${
                error instanceof Error ? error.message : "Unknown error"
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // 4. 启动服务器
  await server.connect(transport);

  return {
    close: async () => {
      if (browser) {
        await browser.close();
        browser = null;
      }
      proc.kill();
    },
  };
}

/**
 * 处理搜索请求
 */
async function handleSearch(options: SearchOptions): Promise<{
  results: Array<{
    title: string;
    url: string;
    snippet: string;
  }>;
  engine: SearchEngineType;
  query: string;
  total: number;
}> {
  // 检查浏览器连接状态
  if (!browser || !browser.isConnected()) {
    throw new Error("Browser not connected");
  }

  const { query, engine = "bing", limit = 10 } = options;
  const adapter = SearchFactory.create(engine);

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // 再次检查连接状态在页面操作前
    if (!browser.isConnected()) {
      throw new Error("Browser connection lost during operation");
    }

    const response = await adapter.search(page, query, limit);
    return {
      results: response.results.map((r) => ({
        title: r.title,
        url: r.url,
        snippet: r.snippet,
      })),
      engine: response.engine,
      query: response.query,
      total: response.total,
    };
  } finally {
    await context.close();
  }
}

// 入口点
if (import.meta.main) {
  const config: ServerConfig = {
    lightpandaPort: 9222,
  };

  console.error("Starting MCP Search Server...");
  console.error(`Configuration: ${JSON.stringify(config)}`);

  const server = await createServer(config);

  // 处理信号
  Deno.addSignalListener("SIGINT", async () => {
    console.error("\nShutting down...");
    await server.close();
    Deno.exit(0);
  });

  Deno.addSignalListener("SIGTERM", async () => {
    console.error("\nShutting down...");
    await server.close();
    Deno.exit(0);
  });
}
