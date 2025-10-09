const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api/sam-gov',
    createProxyMiddleware({
      target: 'https://api.sam.gov',
      changeOrigin: true,
      pathRewrite: {
        '^/api/sam-gov': '/opportunities/v2/search',
      },
      onProxyReq: (proxyReq, req, res) => {
        console.log('Proxy request:', req.url);
        console.log('API Key:', process.env.REACT_APP_SAM_GOV_API_KEY ? 'Present' : 'Missing');
        
        // Parse the original URL to get query parameters
        const originalUrl = new URL(req.url, 'http://localhost');
        const searchParams = originalUrl.searchParams;
        
        // Add API key to query parameters
        searchParams.set('api_key', process.env.REACT_APP_SAM_GOV_API_KEY);
        
        // Reconstruct the path with all parameters
        const newPath = '/opportunities/v2/search?' + searchParams.toString();
        proxyReq.path = newPath;
        
        console.log('Final proxy path:', newPath);
        
        // Set headers - SAM.gov uses X-Api-Key header
        proxyReq.setHeader('X-Api-Key', process.env.REACT_APP_SAM_GOV_API_KEY);
        proxyReq.setHeader('Accept', 'application/json');
        proxyReq.setHeader('User-Agent', 'ProcurementTracker/1.0');
      },
      onProxyRes: (proxyRes, req, res) => {
        console.log('Proxy response status:', proxyRes.statusCode);
        if (proxyRes.statusCode === 401) {
          console.log('401 Unauthorized - API key may be invalid');
        }
      },
      logLevel: 'debug'
    })
  );
};
