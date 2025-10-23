/**
 * Yahoo Finance 数据源（备份）
 * 免费但有 15-20 分钟延迟
 * 作为其他数据源失败时的兜底方案
 */

import axios from 'axios';

const YAHOO_FINANCE_BASE_URL = 'https://query1.finance.yahoo.com/v8/finance/chart';

/**
 * 获取 SPX 价格
 */
export async function fetchSPXFromYahoo() {
  try {
    const response = await axios.get(`${YAHOO_FINANCE_BASE_URL}/%5EGSPC`, {
      params: {
        interval: '1d',
        range: '1d'
      },
      timeout: 5000
    });

    const result = response.data.chart.result[0];
    const meta = result.meta;
    
    if (!meta || meta.regularMarketPrice === undefined) {
      throw new Error('Invalid response from Yahoo Finance');
    }

    return {
      symbol: 'SPX',
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose * 100).toFixed(2) + '%',
      high: meta.regularMarketDayHigh,
      low: meta.regularMarketDayLow,
      open: meta.regularMarketOpen,
      previousClose: meta.previousClose,
      timestamp: new Date(meta.regularMarketTime * 1000).toISOString(),
      source: 'yahoo',
      latency: 15 // 15-20 分钟延迟
    };
  } catch (error) {
    console.error('Yahoo Finance SPX fetch error:', error.message);
    throw error;
  }
}

/**
 * 获取 VIX 价格
 */
export async function fetchVIXFromYahoo() {
  try {
    const response = await axios.get(`${YAHOO_FINANCE_BASE_URL}/%5EVIX`, {
      params: {
        interval: '1d',
        range: '1d'
      },
      timeout: 5000
    });

    const result = response.data.chart.result[0];
    const meta = result.meta;
    
    if (!meta || meta.regularMarketPrice === undefined) {
      throw new Error('Invalid response from Yahoo Finance');
    }

    return {
      symbol: 'VIX',
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose * 100).toFixed(2) + '%',
      high: meta.regularMarketDayHigh,
      low: meta.regularMarketDayLow,
      open: meta.regularMarketOpen,
      previousClose: meta.previousClose,
      timestamp: new Date(meta.regularMarketTime * 1000).toISOString(),
      source: 'yahoo',
      latency: 15
    };
  } catch (error) {
    console.error('Yahoo Finance VIX fetch error:', error.message);
    throw error;
  }
}

/**
 * 批量获取 SPX 和 VIX
 */
export async function fetchMarketDataFromYahoo() {
  try {
    const [spxData, vixData] = await Promise.all([
      fetchSPXFromYahoo(),
      fetchVIXFromYahoo()
    ]);

    return {
      spx: spxData,
      vix: vixData,
      source: 'yahoo',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Yahoo Finance market data fetch error:', error.message);
    throw error;
  }
}

