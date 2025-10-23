/**
 * Alpha Vantage 数据源
 * 免费实时数据，5 请求/分钟限制
 * API Key: demo (需要用户替换为自己的 key)
 */

import axios from 'axios';

const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';
const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';

/**
 * 获取 SPX 价格
 */
export async function fetchSPXFromAlphaVantage() {
  try {
    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: 'SPX',
        apikey: ALPHA_VANTAGE_API_KEY
      },
      timeout: 5000
    });

    const quote = response.data['Global Quote'];
    
    if (!quote || !quote['05. price']) {
      throw new Error('Invalid response from Alpha Vantage');
    }

    return {
      symbol: 'SPX',
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: quote['10. change percent'],
      timestamp: new Date().toISOString(),
      source: 'alphavantage',
      latency: 0 // 实时数据
    };
  } catch (error) {
    console.error('Alpha Vantage SPX fetch error:', error.message);
    throw error;
  }
}

/**
 * 获取 VIX 价格
 */
export async function fetchVIXFromAlphaVantage() {
  try {
    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: 'VIX',
        apikey: ALPHA_VANTAGE_API_KEY
      },
      timeout: 5000
    });

    const quote = response.data['Global Quote'];
    
    if (!quote || !quote['05. price']) {
      throw new Error('Invalid response from Alpha Vantage');
    }

    return {
      symbol: 'VIX',
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: quote['10. change percent'],
      timestamp: new Date().toISOString(),
      source: 'alphavantage',
      latency: 0
    };
  } catch (error) {
    console.error('Alpha Vantage VIX fetch error:', error.message);
    throw error;
  }
}

/**
 * 批量获取 SPX 和 VIX
 */
export async function fetchMarketDataFromAlphaVantage() {
  try {
    const [spxData, vixData] = await Promise.all([
      fetchSPXFromAlphaVantage(),
      fetchVIXFromAlphaVantage()
    ]);

    return {
      spx: spxData,
      vix: vixData,
      source: 'alphavantage',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Alpha Vantage market data fetch error:', error.message);
    throw error;
  }
}

