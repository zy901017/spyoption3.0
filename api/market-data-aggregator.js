/**
 * 多数据源聚合器
 * 自动切换数据源，确保数据可靠性
 * 优先级：Alpha Vantage → Finnhub → Yahoo Finance
 */

import { fetchMarketDataFromAlphaVantage } from './market-data-alphavantage.js';
import { fetchMarketDataFromFinnhub } from './market-data-finnhub.js';
import { fetchMarketDataFromYahoo } from './market-data-yahoo.js';

/**
 * 数据源配置
 */
const DATA_SOURCES = [
  {
    name: 'alphavantage',
    displayName: 'Alpha Vantage',
    fetchFunction: fetchMarketDataFromAlphaVantage,
    priority: 1,
    latency: 0,
    description: '实时数据，5 请求/分钟'
  },
  {
    name: 'finnhub',
    displayName: 'Finnhub',
    fetchFunction: fetchMarketDataFromFinnhub,
    priority: 2,
    latency: 0,
    description: '实时数据，60 请求/分钟'
  },
  {
    name: 'yahoo',
    displayName: 'Yahoo Finance',
    fetchFunction: fetchMarketDataFromYahoo,
    priority: 3,
    latency: 15,
    description: '延迟 15-20 分钟'
  }
];

/**
 * 获取市场数据（自动切换数据源）
 */
export async function fetchMarketDataWithFallback() {
  const errors = [];
  
  // 按优先级尝试每个数据源
  for (const source of DATA_SOURCES) {
    try {
      console.log(`Attempting to fetch data from ${source.displayName}...`);
      
      const data = await source.fetchFunction();
      
      // 验证数据有效性
      if (!data.spx || !data.vix || !data.spx.price || !data.vix.price) {
        throw new Error('Invalid data structure');
      }
      
      console.log(`Successfully fetched data from ${source.displayName}`);
      
      return {
        ...data,
        dataSource: {
          name: source.name,
          displayName: source.displayName,
          latency: source.latency,
          description: source.description,
          priority: source.priority
        },
        success: true
      };
      
    } catch (error) {
      console.error(`${source.displayName} failed:`, error.message);
      errors.push({
        source: source.displayName,
        error: error.message
      });
      
      // 继续尝试下一个数据源
      continue;
    }
  }
  
  // 所有数据源都失败
  throw new Error(`All data sources failed: ${JSON.stringify(errors)}`);
}

/**
 * 获取特定数据源的数据
 */
export async function fetchMarketDataFromSource(sourceName) {
  const source = DATA_SOURCES.find(s => s.name === sourceName);
  
  if (!source) {
    throw new Error(`Unknown data source: ${sourceName}`);
  }
  
  try {
    const data = await source.fetchFunction();
    
    return {
      ...data,
      dataSource: {
        name: source.name,
        displayName: source.displayName,
        latency: source.latency,
        description: source.description,
        priority: source.priority
      },
      success: true
    };
  } catch (error) {
    throw new Error(`${source.displayName} failed: ${error.message}`);
  }
}

/**
 * 获取所有数据源的状态
 */
export async function checkAllDataSources() {
  const results = [];
  
  for (const source of DATA_SOURCES) {
    try {
      const startTime = Date.now();
      await source.fetchFunction();
      const responseTime = Date.now() - startTime;
      
      results.push({
        name: source.name,
        displayName: source.displayName,
        status: 'online',
        responseTime: `${responseTime}ms`,
        latency: source.latency,
        description: source.description
      });
    } catch (error) {
      results.push({
        name: source.name,
        displayName: source.displayName,
        status: 'offline',
        error: error.message,
        latency: source.latency,
        description: source.description
      });
    }
  }
  
  return results;
}

/**
 * 导出数据源列表
 */
export function getAvailableDataSources() {
  return DATA_SOURCES.map(source => ({
    name: source.name,
    displayName: source.displayName,
    priority: source.priority,
    latency: source.latency,
    description: source.description
  }));
}

