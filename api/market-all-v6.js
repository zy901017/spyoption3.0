/**
 * V6.0 市场数据 API
 * 集成多数据源（Alpha Vantage, Finnhub, Yahoo Finance）
 * 自动切换，确保数据可靠性
 */

import axios from 'axios';
import { fetchMarketDataWithFallback } from './market-data-aggregator.js';

const GEXBOT_API_KEY = 'NmGXnEwHHbVY';
const GEXBOT_BASE_URL = 'https://api.gexbot.com';

export default async function handler(req, res) {
  try {
    // 并行获取市场数据和 GEX 数据
    const [marketData, gexResponse] = await Promise.all([
      fetchMarketDataWithFallback(),  // 使用多数据源聚合器
      axios.get(`${GEXBOT_BASE_URL}/SPX/classic/full/majors?key=${GEXBOT_API_KEY}`)
    ]);

    const gexData = gexResponse.data;

    // 返回完整数据
    res.status(200).json({
      spx: marketData.spx,
      vix: marketData.vix,
      gex: gexData,
      dataSource: marketData.dataSource,  // 包含数据源信息
      timestamp: new Date().toISOString(),
      success: true
    });
    
  } catch (error) {
    console.error('Market Data API Error:', error.message);
    
    res.status(500).json({
      error: 'Failed to fetch market data',
      details: error.message,
      timestamp: new Date().toISOString(),
      success: false
    });
  }
}

