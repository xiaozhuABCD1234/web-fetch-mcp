/**
 * Baidu 搜索引擎适配器
 */

import * as cheerio from "cheerio";
import type { PageParseResult } from "../types.ts";
import { SearchEngine } from "../base.ts";

export class BaiduAdapter extends SearchEngine {
  readonly engine = "baidu" as const;
  readonly baseUrl = "https://www.baidu.com";

  protected readonly titleSelector = "h3 a";
  protected readonly urlSelector = "h3 a";
  protected readonly snippetSelector = ".c-abstract";

  buildSearchUrl(query: string): string {
    const encoded = encodeURIComponent(query);
    return `${this.baseUrl}/s?wd=${encoded}`;
  }

  parsePage(html: string): PageParseResult {
    const $ = cheerio.load(html);
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    // 提取所有搜索结果项
    $("div.result").each((_, el) => {
      const titleEl = $(el).find("h3 a");
      const title = titleEl.text().trim();
      const url = titleEl.attr("href") || "";
      const snippetEl = $(el).find(".c-abstract");
      const snippet = snippetEl.text().trim();

      if (title && url) {
        results.push({ title, url, snippet });
      }
    });

    return { results };
  }
}
