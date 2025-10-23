import axios from 'axios';

const GEXBOT_API_KEY = 'NmGXnEwHHbVY';
const GEXBOT_BASE_URL = 'https://api.gexbot.com';

export default async function handler(req, res) {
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

    res.status(200).json({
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
    console.error('Error fetching market data:', error.message);
    res.status(500).json({ error: 'Failed to fetch market data', details: error.message });
  }
}

