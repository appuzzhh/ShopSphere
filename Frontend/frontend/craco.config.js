module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve = webpackConfig.resolve || {};
      webpackConfig.resolve.fallback = Object.assign({}, webpackConfig.resolve.fallback || {}, {
        path: require.resolve('path-browserify')
      });
      // Exclude problematic source-map references from @jridgewell packages
      const addExcludeForSourceMapLoader = (rule) => {
        if (!rule || typeof rule !== 'object') return;
        // Check loader name
        const checkLoader = (r) => {
          if (!r) return false;
          if (typeof r === 'string') return r.includes('source-map-loader');
          if (r.loader && typeof r.loader === 'string') return r.loader.includes('source-map-loader');
          return false;
        };

        if (checkLoader(rule)) {
          const excl = rule.exclude;
          if (!excl) {
            rule.exclude = [/node_modules\\@jridgewell/];
          } else if (Array.isArray(excl)) {
            rule.exclude = excl.concat([/node_modules\\@jridgewell/]);
          } else {
            rule.exclude = [excl, /node_modules\\@jridgewell/];
          }
        }

        // Recurse into nested rule collections
        if (Array.isArray(rule.use)) rule.use.forEach(addExcludeForSourceMapLoader);
        if (Array.isArray(rule.oneOf)) rule.oneOf.forEach(addExcludeForSourceMapLoader);
        if (Array.isArray(rule.rules)) rule.rules.forEach(addExcludeForSourceMapLoader);
        if (rule.loader && typeof rule.loader === 'object') addExcludeForSourceMapLoader(rule.loader);
      };

      const rules = webpackConfig.module && webpackConfig.module.rules;
      if (Array.isArray(rules)) rules.forEach(addExcludeForSourceMapLoader);
      return webpackConfig;
    }
  }
};
