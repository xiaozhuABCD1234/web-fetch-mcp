/**
 * 搜索引擎工厂
 */

import type { SearchEngineType } from "./types.ts";
import type { SearchEngine } from "./base.ts";
import { BingAdapter } from "./engines/bing.ts";
import { BaiduAdapter } from "./engines/baidu.ts";
import { GoogleAdapter } from "./engines/google.ts";
import { DuckDuckGoAdapter } from "./engines/duckduckgo.ts";

const engines: Record<SearchEngineType, () => SearchEngine> = {
  bing: () => new BingAdapter(),
  baidu: () => new BaiduAdapter(),
  google: () => new GoogleAdapter(),
  duckduckgo: () => new DuckDuckGoAdapter(),
};

export class SearchFactory {
  /**
   * 创建指定类型的搜索引擎适配器
   */
  static create(type: SearchEngineType): SearchEngine {
    const creator = engines[type];
    if (!creator) {
      throw new Error(`Unknown search engine: ${type}`);
    }
    return creator();
  }

  /**
   * 获取所有支持的搜索引擎类型
   */
  static supportedEngines(): SearchEngineType[] {
    return Object.keys(engines) as SearchEngineType[];
  }
}
