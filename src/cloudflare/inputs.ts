export const CLOUDFLARE_ZONE_IDS = {
  "0pengu.in": "d79ffa9b8dfde34bc55c84cb79e90f62",
  "instalock.app": "cc120448789791d170db0f2fe5365088",
  "midhat.io": "1f9e898de0cae012238679c0fc966064",
  "tahmid.io": "e2d9b46987de8bea2445a64cbab5c940",
  "videre.tv": "ac1c22d2220ecc2525e33cc2e4a3e05c",
} as const;

export type CloudflareZoneName = keyof typeof CLOUDFLARE_ZONE_IDS;
