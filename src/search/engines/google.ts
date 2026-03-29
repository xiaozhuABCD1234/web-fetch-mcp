/**
 * Google 搜索引擎适配器
 */

import * as cheerio from "cheerio";
import type { PageParseResult } from "../types.ts";
import { SearchEngine } from "../base.ts";

export class GoogleAdapter extends SearchEngine {
  readonly engine = "google" as const;
  readonly baseUrl = "https://www.google.com";

  protected readonly titleSelector = "div.yuRUbf a h3";
  protected readonly urlSelector = "div.yuRUbf a";
  protected readonly snippetSelector = "div.IsZvec";

  buildSearchUrl(query: string): string {
    const encoded = encodeURIComponent(query);
    return `${this.baseUrl}/search?q=${encoded}`;
  }

  parsePage(html: string): PageParseResult {
    const $ = cheerio.load(html);
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    // 提取所有搜索结果项
    $("div.g").each((_, el) => {
      const titleEl = $(el).find("div.yuRUbf a h3");
      const title = titleEl.text().trim();
      const urlEl = $(el).find("div.yuRUbf a");
      const url = urlEl.attr("href") || "";
      const snippetEl = $(el).find("div.IsZvec");
      const snippet = snippetEl.text().trim();

      if (title && url) {
        results.push({ title, url, snippet });
      }
    });

    return { results };
  }
}
