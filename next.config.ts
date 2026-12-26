import type { NextConfig } from "next";
const nextConfig: NextConfig = {
 images:{remotePatterns:[{protocol:"https",hostname:"res.cloudinary.com",pathname:"/**"},{protocol:"https",hostname:"i.ibb.co",pathname:"/**"}]},
 experimental:{serverActions:{bodySizeLimit:"4mb"}}
};
export default nextConfig;
