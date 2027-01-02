/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Link",
            value: '<https://examguard.pro/sitemap.xml>; rel="sitemap", <https://examguard.pro/llms.txt>; rel="alternate"; type="text/plain"',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
