/**
 * 搜索模块单元测试
 */

import { assertEquals, assertThrows } from "@std/assert";
import { SearchFactory } from "./search/factory.ts";
import { BingAdapter } from "./search/engines/bing.ts";
import { BaiduAdapter } from "./search/engines/baidu.ts";
import { GoogleAdapter } from "./search/engines/google.ts";
import { DuckDuckGoAdapter } from "./search/engines/duckduckgo.ts";

Deno.test("SearchFactory creates BingAdapter", () => {
  const adapter = SearchFactory.create("bing");
  assertEquals(adapter instanceof BingAdapter, true);
  assertEquals(adapter.engine, "bing");
});

Deno.test("SearchFactory creates BaiduAdapter", () => {
  const adapter = SearchFactory.create("baidu");
  assertEquals(adapter instanceof BaiduAdapter, true);
  assertEquals(adapter.engine, "baidu");
});

Deno.test("SearchFactory creates GoogleAdapter", () => {
  const adapter = SearchFactory.create("google");
  assertEquals(adapter instanceof GoogleAdapter, true);
  assertEquals(adapter.engine, "google");
});

Deno.test("SearchFactory creates DuckDuckGoAdapter", () => {
  const adapter = SearchFactory.create("duckduckgo");
  assertEquals(adapter instanceof DuckDuckGoAdapter, true);
  assertEquals(adapter.engine, "duckduckgo");
});

Deno.test("SearchFactory throws on unknown engine", () => {
  assertThrows(
    () => SearchFactory.create("unknown" as any),
    Error,
    "Unknown search engine",
  );
});

Deno.test("SearchFactory supportedEngines returns all engines", () => {
  const engines = SearchFactory.supportedEngines();
  assertEquals(engines.includes("bing"), true);
  assertEquals(engines.includes("baidu"), true);
  assertEquals(engines.includes("google"), true);
  assertEquals(engines.includes("duckduckgo"), true);
});

Deno.test("BingAdapter builds correct URL", () => {
  const adapter = new BingAdapter();
  const url = adapter.buildSearchUrl("test query");
  assertEquals(url, "https://www.bing.com/search?q=test%20query");
});

Deno.test("BaiduAdapter builds correct URL", () => {
  const adapter = new BaiduAdapter();
  const url = adapter.buildSearchUrl("测试");
  assertEquals(url, "https://www.baidu.com/s?wd=%E6%B5%8B%E8%AF%95");
});

Deno.test("GoogleAdapter builds correct URL", () => {
  const adapter = new GoogleAdapter();
  const url = adapter.buildSearchUrl("test query");
  assertEquals(url, "https://www.google.com/search?q=test%20query");
});

Deno.test("DuckDuckGoAdapter builds correct URL", () => {
  const adapter = new DuckDuckGoAdapter();
  const url = adapter.buildSearchUrl("test query");
  assertEquals(url, "https://duckduckgo.com/html/?q=test%20query");
});

Deno.test("BingAdapter parses page correctly", () => {
  const adapter = new BingAdapter();
  const html = `
    <html>
      <li class="b_algo">
        <h2><a href="https://example.com">Test Title</a></h2>
        <p class="b_paractl">Test snippet</p>
      </li>
    </html>
  `;
  const result = adapter.parsePage(html);
  assertEquals(result.results.length, 1);
  assertEquals(result.results[0].title, "Test Title");
  assertEquals(result.results[0].url, "https://example.com");
  assertEquals(result.results[0].snippet, "Test snippet");
});

Deno.test("DuckDuckGoAdapter parses page correctly", () => {
  const adapter = new DuckDuckGoAdapter();
  const html = `
    <html>
      <div class="result">
        <a class="result__a" href="https://test.com">DDG Title</a>
        <p class="result__snippet">DDG snippet</p>
      </div>
    </html>
  `;
  const result = adapter.parsePage(html);
  assertEquals(result.results.length, 1);
  assertEquals(result.results[0].title, "DDG Title");
  assertEquals(result.results[0].url, "https://test.com");
  assertEquals(result.results[0].snippet, "DDG snippet");
});
