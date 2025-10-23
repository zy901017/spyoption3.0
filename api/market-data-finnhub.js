/**
 * Finnhub 数据源
 * 免费实时数据，60 请求/分钟限制
 * API Key: 需要用户注册获取（免费）
 */

import axios from 'axios';

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || '';
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

/**
 * 获取 SPX 价格
 */
export async function fetchSPXFromFinnhub() {
  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: {
        symbol: 'SPX',
        token: FINNHUB_API_KEY
      },
      timeout: 5000
    });

    const data = response.data;
    
    if (!data || data.c === undefined) {
      throw new Error('Invalid response from Finnhub');
    }

    return {
      symbol: 'SPX',
      price: data.c,  // current price
      change: data.d,  // change
      changePercent: data.dp,  // percent change
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: new Date(data.t * 1000).toISOString(),
      source: 'finnhub',
      latency: 0 // 实时数据
    };
  } catch (error) {
    console.error('Finnhub SPX fetch error:', error.message);
    throw error;
  }
}

/**
 * 获取 VIX 价格
 */
export async function fetchVIXFromFinnhub() {
  try {
    const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: {
        symbol: 'VIX',
        token: FINNHUB_API_KEY
      },
      timeout: 5000
    });

    const data = response.data;
    
    if (!data || data.c === undefined) {
      throw new Error('Invalid response from Finnhub');
    }

    return {
      symbol: 'VIX',
      price: data.c,
      change: data.d,
      changePercent: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: new Date(data.t * 1000).toISOString(),
      source: 'finnhub',
      latency: 0
    };
  } catch (error) {
    console.error('Finnhub VIX fetch error:', error.message);
    throw error;
  }
}

/**
 * 批量获取 SPX 和 VIX
 */
export async function fetchMarketDataFromFinnhub() {
  try {
    const [spxData, vixData] = await Promise.all([
      fetchSPXFromFinnhub(),
      fetchVIXFromFinnhub()
    ]);

    return {
      spx: spxData,
      vix: vixData,
      source: 'finnhub',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Finnhub market data fetch error:', error.message);
    throw error;
  }
}

