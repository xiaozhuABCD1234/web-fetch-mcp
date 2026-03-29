/**
 * 搜索引擎基类
 */

import type { Page } from "playwright-core";
import type {
  PageParseResult,
  SearchEngineType,
  SearchResponse,
} from "./types.ts";

export abstract class SearchEngine {
  abstract readonly engine: SearchEngineType;
  abstract readonly baseUrl: string;

  protected abstract readonly titleSelector: string;
  protected abstract readonly urlSelector: string;
  protected abstract readonly snippetSelector: string;

  /**
   * 构建搜索 URL
   */
  abstract buildSearchUrl(query: string): string;

  /**
   * 解析页面内容
   */
  abstract parsePage(html: string): PageParseResult;

  /**
   * 执行搜索
   */
  async search(
    page: Page,
    query: string,
    limit: number = 10,
  ): Promise<SearchResponse> {
    const url = this.buildSearchUrl(query);

    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });

    const html = await page.content();
    const parsed = this.parsePage(html);

    // 直接使用解析后的结果对象，确保 title/url/snippet 正确关联
    const results = parsed.results.slice(0, limit).map((item) => ({
      title: item.title,
      url: item.url,
      snippet: item.snippet,
      engine: this.engine,
      query: query,
    }));

    return {
      results,
      total: results.length,
      engine: this.engine,
      query: query,
    };
  }
}
