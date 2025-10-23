import express from 'express';
import cors from 'cors';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// GEXbot API 配置
const GEXBOT_API_KEY = 'NmGXnEwHHbVY';
const GEXBOT_BASE_URL = 'https://api.gexbot.com';

app.use(cors());
app.use(express.json());

// ==================== API 路由 ====================

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API proxy server is running' });
});

// GEXbot API - 获取主要 GEX 水平
app.get('/api/gex/major-levels', async (req, res) => {
  try {
    const response = await axios.get(
      `${GEXBOT_BASE_URL}/SPX/classic/full/majors?key=${GEXBOT_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    console.error('GEXbot API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch GEX major levels',
      details: error.message 
    });
  }
});

// GEXbot API - 获取 GEX Profile
app.get('/api/gex/profile', async (req, res) => {
  try {
    const response = await axios.get(
      `${GEXBOT_BASE_URL}/SPX/classic/full/profile?key=${GEXBOT_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    console.error('GEXbot API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch GEX profile',
      details: error.message 
    });
  }
});

// Yahoo Finance API - 获取 SPX 价格
app.get('/api/market/spx', async (req, res) => {
  try {
    const response = await axios.get(
      'https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=1d'
    );
    
    const result = response.data.chart.result[0];
    const price = result.meta.regularMarketPrice;
    
    res.json({
      symbol: 'SPX',
      price: price,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Yahoo Finance API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch SPX price',
      details: error.message 
    });
  }
});

// Yahoo Finance API - 获取 VIX 价格
app.get('/api/market/vix', async (req, res) => {
  try {
    const response = await axios.get(
      'https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX?interval=1d&range=1d'
    );
    
    const result = response.data.chart.result[0];
    const price = result.meta.regularMarketPrice;
    
    res.json({
      symbol: 'VIX',
      price: price,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Yahoo Finance API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch VIX price',
      details: error.message 
    });
  }
});

// 综合 API - 获取所有市场数据
app.get('/api/market/all', async (req, res) => {
  try {
    // 并行获取所有数据
    const [spxResponse, vixResponse, gexResponse] = await Promise.all([
      axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=1d'),
      axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EVIX?interval=1d&range=1d'),
      axios.get(`${GEXBOT_BASE_URL}/SPX/classic/full/majors?key=${GEXBOT_API_KEY}`)
    ]);

    const spxPrice = spxResponse.data.chart.result[0].meta.regularMarketPrice;
    const vixPrice = vixResponse.data.chart.result[0].meta.regularMarketPrice;
    const gexData = gexResponse.data;

    res.json({
      spx: {
        symbol: 'SPX',
        price: spxPrice
      },
      vix: {
        symbol: 'VIX',
        price: vixPrice
      },
      gex: gexData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Market Data API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch market data',
      details: error.message 
    });
  }
});

// ==================== 静态文件服务 ====================

// 提供静态文件服务
app.use(express.static(path.join(__dirname, 'dist')));

// SPA 路由 - 所有非 API 路由都返回 index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ==================== 启动服务器 ====================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Static files served from: ${path.join(__dirname, 'dist')}`);
  console.log(`Available API endpoints:`);
  console.log(`  - GET /api/health`);
  console.log(`  - GET /api/market/spx`);
  console.log(`  - GET /api/market/vix`);
  console.log(`  - GET /api/market/all`);
  console.log(`  - GET /api/gex/major-levels`);
  console.log(`  - GET /api/gex/profile`);
});

