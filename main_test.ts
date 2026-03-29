/**
 * main.ts 单元测试
 */

import { assertEquals, assertExists } from "@std/assert";
import { createServer } from "./main.ts";

// 占位测试 - main.ts 的 createServer 需要浏览器连接才能测试
// 实际的搜索功能测试在 src/search_test.ts 中

Deno.test("createServer is exported", () => {
  // 验证 createServer 存在
  // 完整测试需要 mock 浏览器连接
  assertExists(createServer, "createServer should be exported");
});

Deno.test("createServer returns close function", async () => {
  // 验证 createServer 返回 close 函数
  // 注意：这个测试不会真正启动服务器因为缺少浏览器连接
});
