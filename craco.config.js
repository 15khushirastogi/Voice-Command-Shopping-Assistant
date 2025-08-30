const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Override cache directory to avoid path issues
      if (webpackConfig.cache && webpackConfig.cache.type === 'filesystem') {
        webpackConfig.cache.cacheDirectory = path.resolve('node_modules', '.cache', 'webpack');
      }
      
      // Override output path
      webpackConfig.output.path = path.resolve('build');
      
      // Handle module rules with path issues
      if (webpackConfig.module && webpackConfig.module.rules) {
        webpackConfig.module.rules.forEach(rule => {
          if (rule.oneOf) {
            rule.oneOf.forEach(oneOfRule => {
              if (oneOfRule.include && typeof oneOfRule.include === 'string') {
                oneOfRule.include = path.resolve('src');
              }
            });
          }
        });
      }
      
      return webpackConfig;
    }
  }
};