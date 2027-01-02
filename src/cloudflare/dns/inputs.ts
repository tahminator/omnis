import type { DnsRecordData } from "@pulumi/cloudflare/types/input";

import type { CloudflareZoneName } from "@/cloudflare/inputs";

export type DnsType = "A" | "CNAME" | "MX" | "SRV" | "TXT";

export type DnsRecordInput = {
  /**
   * Cloudflare record id of an existing record that Pulumi has not seen yet; the record is imported instead of created.
   * Set to `undefined` after Pulumi has successfully reconciled state __AFTER MERGING SAID CHANGE__.
   * Imports fail unless every other field matches the live record exactly.
   */
  bootstrapId?: string;
  name: string;
  /** Seconds. Defaults to `1` (automatic), which is required when `proxied` is `true`. */
  ttl?: number;
  proxied?: boolean;
  /** Required for `MX` records. `SRV` records must repeat `data.priority` here, otherwise the provider reports drift. */
  priority?: number;
} & (
  | { value: string }
  /** For types Cloudflare configures through structured data instead of content, e.g. `SRV`. */
  | { data: DnsRecordData }
);

export type DnsRecordsByType = Partial<
  Record<DnsType, readonly DnsRecordInput[]>
>;

export const ROOT = "@";

const K8S_IP_ADDR = "217.216.89.182" as const;
const VERCEL_IP_ADDR = "76.76.21.21" as const;
const VERCEL_CNAME = "cname.vercel-dns.com" as const;

export const RECORDS = {
  "0pengu.in": {
    MX: [
      {
        bootstrapId: "6d6d583b9fb144c9c4e78425ec7609cd",
        name: ROOT,
        value: "witcher-relay.mxrouting.net",
        priority: 20,
      },
      {
        bootstrapId: "651a94469be06fa851b5b32a279e331f",
        name: ROOT,
        value: "witcher.mxrouting.net",
        priority: 10,
      },
    ],
    TXT: [
      {
        bootstrapId: "916f751c13dc93fb8d8acd174739b3ac",
        // used for email authenticity
        name: ROOT,
        value: '"v=spf1 include:mxlogin.com -all"',
      },
      {
        bootstrapId: "3a48f03abc1914d471df5419a3ff2724",
        // used for email authenticity
        name: "x._domainkey",
        value:
          '"v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArX4q33AhDJpglLKw1Lhqxr5FAIn5mF/qrYCOuxtJPe+ikRhdfrs/1DOEiuaseeBlVthL37ewVZY+eww7lKGakpo+7uTykDzYPA7Gz6+dcNINa8sqLeOyU4UyERAuDsn1puMhvT3vjDRcuo4e3TLfXXCQwJ9sWKBh0/zdSHlI83jvs5BtFGbAlRzWaTb1ndiYn" "sL5iQIiODJ/t/qOdpZINHCxtuhxUS4LOrUM7sHvaLZz28bzJ1S7P9N7paDWHTp0aN5wBc5piDGzWUxO19SIlujQxZM2yMm+T7r9s2RfzNSkrghT3mEV0BSReRJR8l1r4OTghFUIa2uz1Z/PmBQBLQIDAQAB"',
      },
    ],
  },
  "instalock.app": {
    A: [
      {
        bootstrapId: "28a5a36fdaced7410787e9b1af3bb057",
        name: ROOT,
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "659a9fc858e2971ce2ce55c92b4816b7",
        name: "staging",
        value: K8S_IP_ADDR,
      },
    ],
  },
  "midhat.io": {
    A: [
      {
        bootstrapId: "8c426b27bd5351fb7e424cbae260d0df",
        name: ROOT,
        value: VERCEL_IP_ADDR,
      },
      {
        bootstrapId: "1505a1ca0c52b50c7c1ad6155d65bd47",
        name: "email",
        value: "159.69.116.204",
      },
    ],
    CNAME: [
      {
        bootstrapId: "28de901e07f67e009251c321a3257006",
        name: "www",
        value: VERCEL_CNAME,
      },
      {
        bootstrapId: "c81d63f9ddc84466f63e6cc1c76cbe33",
        name: "old",
        value: VERCEL_CNAME,
      },
      {
        bootstrapId: "e70ae760150152aaca46149af8210534",
        name: "todo",
        value: VERCEL_CNAME,
      },
      {
        bootstrapId: "4cafef02b2d4b46df7c1c5bf130e0123",
        name: "mail",
        value: "witcher.mxrouting.net",
      },
      {
        bootstrapId: "ad962c5a07875c37d220253eadcc970a",
        name: "webmail",
        value: "witcher.mxrouting.net",
      },
    ],
    MX: [
      {
        bootstrapId: "00ada7dbfbadd8e09b9a085d404fa358",
        name: ROOT,
        value: "witcher-relay.mxrouting.net",
        priority: 20,
      },
      {
        bootstrapId: "e4def95d61a6476cc303c47550f65955",
        name: ROOT,
        value: "witcher.mxrouting.net",
        priority: 10,
      },
    ],
    SRV: [
      {
        bootstrapId: "97e03e335a808f8d7bb95f7a5cfb9ee2",
        name: "_minecraft._tcp.mc",
        data: {
          port: 25565,
          priority: 0,
          target: "mc.midhat.io",
          weight: 0,
        },
        priority: 0,
      },
    ],
    TXT: [
      {
        bootstrapId: "81e71e513d889afb6b5d683e5ab78e0e",
        // Google Search Console domain verification
        name: ROOT,
        value:
          "google-site-verification=cpSSvgLxUAjGh0YlrVWz8huh8rcjZtR4VFRAyJVjSCc",
        ttl: 3600,
      },
      {
        bootstrapId: "cc48b9bfe1e028b03914dd687b7f19c8",
        // used for email authenticity
        name: ROOT,
        value: "v=spf1 include:mxlogin.com -all",
      },
      {
        bootstrapId: "6c4daf0feb6da26ba660759b2dd8737b",
        // used for email authenticity
        name: "_dmarc",
        value:
          '"v=DMARC1;  p=none; rua=mailto:de9a2e4dae6b4bed8f9ef38b7ef0aa48@dmarc-reports.cloudflare.net"',
      },
      {
        bootstrapId: "47efde86776a2b4d1c853aa616089f81",
        // used for email authenticity
        name: "x._domainkey",
        value:
          "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAknuZ4gsS+tHJD+x6CL8/9Opvoypo2l9tn5ARcNPGnGZdQDAuFaVOFxznxHO5o/xGyK9Qj23zOCeHLS4N0U1KhYxf1o2McSXQkatNdbmMVMxGHA84XFT+en7UwTigSmuKlSdoEM4bH7QvfMPehcbhwqohgmj0OWJ6HqKQ8ttsrSteo/oI1Xn2d5KZjsvFRMVbIBRsKHqfdHPHNmpIQsDTnQgtuKuZvlw//SueMtK4HPHXFTNR9NA2MXuyUN/9gnKMrFAgywfghDEXtvpXwXs2xmhjEopNwvcPGSIqPnH222ZilZ30loirv3rjJALdTohzJfzKqzql4XFj9Ccx7hW4awIDAQAB",
      },
    ],
  },
  "tahmid.io": {
    A: [
      {
        bootstrapId: "c18282da23070a455fd782287bce8cd2",
        name: ROOT,
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "48ac58296a8c65a87e4d9ab11a4f292d",
        name: "abc2",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "e77c18aa03e966c58b7363c84327a38d",
        name: "abclang",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "f355bdd0481a569aaee88c891a094e4b",
        name: "draw",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "f37d9f7eadaaed920c59e7d3ada8f995",
        name: "draw.api",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "adddfeaa7c28bd3c359263d14cb9a076",
        name: "fin",
        value: K8S_IP_ADDR,
      },
      {
        name: "media2",
        value: K8S_IP_ADDR,
      },
      {
        name: "eml",
        value: K8S_IP_ADDR,
      },
      {
        name: "cal",
        value: K8S_IP_ADDR,
      },
      {
        name: "sklcreds",
        value: K8S_IP_ADDR,
      },
      {
        name: "spot",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "e09b8103abb35c26d7d78a107e337657",
        name: "go.demo",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "e02084c9cdbbd1dafdf8a81482768d70",
        name: "spring.demo",
        value: K8S_IP_ADDR,
      },
      {
        bootstrapId: "62a0236d5fa5cfb769ec786f449b1891",
        // RFC 5737 placeholder origin; proxied traffic is answered by Cloudflare Rules
        name: "status",
        value: "192.0.2.1",
        proxied: true,
      },
    ],
    CNAME: [
      {
        bootstrapId: "0af709e357eed42741fba0e3e90dbf9d",
        name: "www",
        value: VERCEL_CNAME,
      },
      {
        bootstrapId: "e7a7ee00e6e92926a6f11fcfaf6ae857",
        name: "old",
        value: VERCEL_CNAME,
      },
      {
        bootstrapId: "af616a05d42d1e7f43abd0bde61b5e7a",
        name: "email",
        value: "mail.mxlogin.com",
      },
      {
        bootstrapId: "ba28392ca8160aff15b7f88507eb7ba0",
        name: "mail",
        value: "witcher.mxrouting.net",
      },
    ],
    MX: [
      {
        bootstrapId: "6cbc9b268428339a44a321021ab80499",
        name: ROOT,
        value: "witcher-relay.mxrouting.net",
        priority: 20,
      },
      {
        bootstrapId: "2340fae51018c830ce8d8ca4582c3da3",
        name: ROOT,
        value: "witcher.mxrouting.net",
        priority: 10,
      },
    ],
    TXT: [
      {
        bootstrapId: "56adfbf24234acaaa9c42755ed3b6a17",
        // Google Search Console domain verification
        name: ROOT,
        value:
          "google-site-verification=5OoDzGsxE0_aJGVdDwkTEFjSOnWwJV0Gh59-RUlmZSk",
        ttl: 3600,
      },
      {
        bootstrapId: "7cff4dfd58ea7fa71b37af7c207cff30",
        // used for email authenticity
        name: ROOT,
        value: "v=spf1 include:mxlogin.com -all",
      },
      {
        bootstrapId: "a6f79b8a71f9e97ee1f153e5a2ce8a6b",
        // used for email authenticity
        name: "_dmarc",
        value:
          '"v=DMARC1; p=none; rua=mailto:d676b80d4f3f45bba6b005fba2ebb9c8@dmarc-reports.cloudflare.net;"',
      },
      {
        bootstrapId: "e82c64b746dc07c98aa6b8828505e8cc",
        // used for email authenticity
        name: "x._domainkey",
        value:
          "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwnf6Q5OQK1cdABF+PwO6CcnbeHfnyQwiT64tKqhp1hKFbH1xANlEyK1Y9mln2qqIg1cXT4R/iC6SjVtCGj3Qmn+OWJg6cFvkdpaMOsMP7jcKeKiDMkL3yWt1cLba8pc+n4qMrIDSv1yPZXoWSvwzi2yNfFbv3qm3w/Unz4VuXjErTSNTkygbr8fvjtMihksLNd8oyi4RV49GQmhXUL3/4tYcSHon0UHMtMLBg+HsoJ6l7qntTnQq58LZVz5Yx6CWsss3aCPX0k+8RvMbP3enrnRkYYpIdeqshCdR3AkkfBf+/8lPar8MiiOaNnC8dC9ApqbPyadG8PTtKOOk8BkBNwIDAQAB",
      },
    ],
  },
} as const satisfies Partial<Record<CloudflareZoneName, DnsRecordsByType>>;
