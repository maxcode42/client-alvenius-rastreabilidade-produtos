/** @type {import("next").NextConfig} */
const { version } = require("./package.json");

const nextConfig = {
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: `v${version}`,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.(wav|mp3|ogg)$/i,
      type: "asset/resource",
    });

    return config;
  },
};

module.exports = nextConfig;
