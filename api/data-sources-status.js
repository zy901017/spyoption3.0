/**
 * 数据源状态检查 API
 * 检查所有数据源的可用性和响应时间
 */

import { checkAllDataSources, getAvailableDataSources } from './market-data-aggregator.js';

export default async function handler(req, res) {
  try {
    // 获取所有数据源的状态
    const sourcesStatus = await checkAllDataSources();
    
    // 获取数据源列表
    const availableSources = getAvailableDataSources();
    
    res.status(200).json({
      sources: sourcesStatus,
      available: availableSources,
      timestamp: new Date().toISOString(),
      success: true
    });
    
  } catch (error) {
    console.error('Data Sources Status API Error:', error.message);
    
    res.status(500).json({
      error: 'Failed to check data sources status',
      details: error.message,
      timestamp: new Date().toISOString(),
      success: false
    });
  }
}

