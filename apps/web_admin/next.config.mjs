/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: {
    useTypeScriptCli: false,
  },
  output: 'standalone',
};

export default nextConfig;
