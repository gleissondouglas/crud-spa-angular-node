const target = process.env.BACKEND_URL || (process.env.IS_DOCKER ? 'http://backend:3000' : 'http://127.0.0.1:3000');

module.exports = {
  '/api': {
    target: target,
    secure: false,
    changeOrigin: true,
  },
};
