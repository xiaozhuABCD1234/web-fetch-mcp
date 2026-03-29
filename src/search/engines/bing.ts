/**
 * Bing 搜索引擎适配器
 */

import * as cheerio from "cheerio";
import type { PageParseResult } from "../types.ts";
import { SearchEngine } from "../base.ts";

export class BingAdapter extends SearchEngine {
  readonly engine = "bing" as const;
  readonly baseUrl = "https://www.bing.com";

  protected readonly titleSelector = "h2 a";
  protected readonly urlSelector = "h2 a";
  protected readonly snippetSelector = ".b_paractl";

  buildSearchUrl(query: string): string {
    const encoded = encodeURIComponent(query);
    return `${this.baseUrl}/search?q=${encoded}`;
  }

  parsePage(html: string): PageParseResult {
    const $ = cheerio.load(html);
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    // 提取所有搜索结果项
    $("li.b_algo").each((_, el) => {
      const titleEl = $(el).find("h2 a");
      const title = titleEl.text().trim();
      const url = titleEl.attr("href") || "";
      const snippetEl = $(el).find(".b_paractl");
      const snippet = snippetEl.text().trim();

      if (title && url) {
        results.push({ title, url, snippet });
      }
    });

    return { results };
  }
}
