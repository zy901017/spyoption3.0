import axios from 'axios';

const GEXBOT_API_KEY = 'NmGXnEwHHbVY';
const GEXBOT_BASE_URL = 'https://api.gexbot.com';

export default async function handler(req, res) {
  try {
    const response = await axios.get(
      `${GEXBOT_BASE_URL}/SPX/classic/full/majors?key=${GEXBOT_API_KEY}`
    );
    res.status(200).json(response.data);
  } catch (error) {
    console.error('GEXbot API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch GEX major levels',
      details: error.message 
    });
  }
};

