export const env = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  binanceApiUrl: process.env.BINANCE_API_URL || 'https://api.binance.com/api/v3',
  newsApiUrl: process.env.NEWS_API_URL || 'https://newsapi.org/v2/top-headlines',
  newsApiKey: process.env.NEWS_API_KEY || '',
};
