import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // "compilerOptions": {
    //   "target": "es2017",
    //   "lib": ["dom", "dom.iterable", "esnext"],
    //   "allowJs": true,
    //   "skipLibCheck": true,
    //   "strict": false,
    //   "forceConsistentCasingInFileNames": true,
    //   "noEmit": true,
    //   "esModuleInterop": true,
    //   "module": "esnext",
    //   "moduleResolution": "Bundler",
    //   "resolveJsonModule": true,
    //   "isolatedModules": true,
    //   "jsx": "preserve",
    //   "baseUrl": ".",
    //   "paths": {
    //     "@/*": ["./*"]
    //   }
    // },
    // "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
    // "exclude": ["node_modules"]
    async headers() {
        return [
          {
            source: "/(.*)",
            headers: [
              {
                key: "Cross-Origin-Opener-Policy",
                value: "same-origin-allow-popups",
              },
            ],
          },
        ];
      },
    };
 module.exports = nextConfig;