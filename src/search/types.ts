/**
 * 搜索模块类型定义
 */

export type SearchEngineType = "bing" | "baidu" | "google" | "duckduckgo";

export interface SearchResult {
  /** 搜索结果标题 */
  title: string;
  /** 结果链接 */
  url: string;
  /** 结果摘要/描述 */
  snippet: string;
  /** 来源搜索引擎 */
  engine: SearchEngineType;
  /** 搜索关键词 */
  query: string;
}

export interface SearchResponse {
  /** 搜索结果列表 */
  results: SearchResult[];
  /** 结果总数 */
  total: number;
  /** 使用的搜索引擎 */
  engine: SearchEngineType;
  /** 搜索关键词 */
  query: string;
}

export interface SearchOptions {
  /** 搜索关键词 */
  query: string;
  /** 搜索引擎类型 */
  engine?: SearchEngineType;
  /** 返回结果数量限制 */
  limit?: number;
}

export interface ParsedSearchResult {
  /** 搜索结果标题 */
  title: string;
  /** 结果链接 */
  url: string;
  /** 结果摘要 */
  snippet: string;
}

export interface PageParseResult {
  results: ParsedSearchResult[];
}
