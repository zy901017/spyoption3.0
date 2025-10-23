import axios from 'axios';

export default async function handler(req, res) {
  try {
    const response = await axios.get(
      'https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?interval=1d&range=1d'
    );
    
    const result = response.data.chart.result[0];
    const price = result.meta.regularMarketPrice;
    
    res.status(200).json({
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
};

