const path = require('path');

module.exports = {
  // Override webpack configuration to handle paths with special characters
  resolve: {
    fallback: {
      "path": require.resolve("path-browserify"),
      "os": require.resolve("os-browserify/browser"),
      "crypto": require.resolve("crypto-browserify"),
      "stream": require.resolve("stream-browserify"),
      "buffer": require.resolve("buffer")
    }
  },
  // Use a custom cache directory to avoid path issues
  cache: {
    type: 'filesystem',
    cacheDirectory: path.resolve(__dirname, 'node_modules', '.cache', 'webpack')
  },
  // Override output path
  output: {
    path: path.resolve(__dirname, 'build'),
    publicPath: '/'
  }
};