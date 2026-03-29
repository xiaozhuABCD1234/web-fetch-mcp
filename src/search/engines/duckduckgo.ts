/**
 * DuckDuckGo 搜索引擎适配器
 */

import * as cheerio from "cheerio";
import type { PageParseResult } from "../types.ts";
import { SearchEngine } from "../base.ts";

export class DuckDuckGoAdapter extends SearchEngine {
  readonly engine = "duckduckgo" as const;
  readonly baseUrl = "https://duckduckgo.com";

  protected readonly titleSelector = ".result__a";
  protected readonly urlSelector = ".result__a";
  protected readonly snippetSelector = ".result__snippet";

  buildSearchUrl(query: string): string {
    const encoded = encodeURIComponent(query);
    return `${this.baseUrl}/html/?q=${encoded}`;
  }

  parsePage(html: string): PageParseResult {
    const $ = cheerio.load(html);
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    // 提取所有搜索结果项
    $("div.result").each((_, el) => {
      const titleEl = $(el).find("a.result__a");
      const title = titleEl.text().trim();
      const url = titleEl.attr("href") || "";
      const snippetEl = $(el).find("p.result__snippet");
      const snippet = snippetEl.text().trim();

      if (title && url) {
        results.push({ title, url, snippet });
      }
    });

    return { results };
  }
}
