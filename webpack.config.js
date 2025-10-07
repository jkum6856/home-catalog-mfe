const { merge } = require("webpack-merge");
const singleSpaDefaults = require("webpack-config-single-spa-react-ts");
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const path = require("path");

module.exports = (webpackConfigEnv, argv) => {
  const defaultConfig = singleSpaDefaults({
    orgName: "syscolabs",
    projectName: "home-catalog",
    webpackConfigEnv,
    argv,
    outputSystemJS: false
  });

  const config = merge(defaultConfig, {
    output: {
      publicPath: "http://localhost:9002/",
      clean: true
    },
    module: {
      rules: [
        {
          test: /\.(png|jpe?g|gif)$/i,
          type: 'asset/resource'
        }
      ]
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'homeCatalog',
        library: { type: 'var', name: 'homeCatalog' },
        filename: 'remoteEntry.js',
        remotes: {
          root: 'root@http://localhost:9001/remoteEntry.js'
        },
        exposes: {
          './syscolabs-home-catalog': './src/syscolabs-home-catalog'
        },
        shared: {
          react: { 
            singleton: true,
            eager: true,
            requiredVersion: '18.2.0'
          },
          'react-dom': { 
            singleton: true,
            eager: true,
            requiredVersion: '18.2.0'
          },
          'single-spa-react': {
            singleton: true,
            eager: true,
            requiredVersion: '^6.0.2'
          },
          '@reduxjs/toolkit': {
            singleton: true,
            eager: true,
            requiredVersion: '^2.9.0'
          },
          'react-redux': {
            singleton: true,
            eager: true,
            requiredVersion: '^9.2.0'
          },
          '@reduxjs/toolkit/query/react': {
            singleton: true,
            eager: true
          }
        }
      })
    ]
  });

  // Disable minification for development
  if (!webpackConfigEnv.production) {
    config.optimization = {
      minimize: false
    };
  }

  return config;
};
