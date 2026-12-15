const main = (config) => {

  // ================================================================
  // FlClash / Mihomo Perfect-Rules 全量替换版·保留机场DNS v1.3 (2026-12-15)
  // v1.3: 国内常用直连白名单 (字节/腾讯/阿里/百度/网易/B站/京东/拼多多/
  //   美团/快手/华为小米/12306/gov.cn/主要银行等) 排广告拦截前强制直连,
  //   修 snssdk/ttwebview 等国内域名不在 geosite cn 名单漏到兜底代理。
  // v1.2: 「一键代理」改名「兜底代理」, 默认成员改为新增的「自动兜底代理」
  //   (fallback 故障切换: 按香港→台湾→日本→新加坡…顺序用第一个健康的
  //   地区组, 挂了自动切下一个; 也可在兜底代理组里手动固定某个地区)。
  // v1.1: jsdelivr 等 CDN 白名单排广告拦截前 (修电视 TizenTube 脚本加载失败);
  //   规则集下载走兜底代理; find-process-mode 改 strict 省电;
  //   地区组测速间隔 600s/容差 150ms, 看视频少中途换节点。仓库只留此一个脚本。
  // 基于 FlClash.js v2.9, 区别只有三处:
  //   1. 分流分组/规则全部换成咱的, 但 DNS 保留机场自带的 (节点全是
  //      域名、靠机场私有 DoH 解析的订阅, 换 DNS 会全节点连不上);
  //      fake-ip-filter 取两边并集。
  //   2. Muse 组默认优先日本节点 (全量版默认美国)。
  //   3. 流量/到期/官网这类信息伪节点不进任何分组。
  // 适用: 机场自带分流不好用、想整套换成咱的, 又不能动其 DNS 的订阅。
  // 不要与 FlClash.js / FlClash-merge-muse.js 同时挂同一条订阅, 三选一。
  //
  // ---- 以下为 FlClash.js v2.9 原版说明 ----
  // v2.9: fake-ip-filter also covers the plugins' stream/cover CDN domains
  // (hersav.me + the rotating vc* CDN pool). v2.7/v2.8 only whitelisted the
  // site domains, so lists loaded with VPN on but playback was still blocked.
  // v2.8: fake-ip-filter also covers rou66.net / hsex02.net / huangguo04.net
  // (the other iDuanJu plugins for 肉视频 / 好色TV / 黄果国产, same reason as v2.7).
  // v2.7: 321av.art / 321av.fans added to fake-ip-filter - iDuanJu's plugin
  // guard blocks domains resolving to private IPs, and the fake-ip range
  // (172.19.0.0/16) is private, so JS plugins were all rejected with VPN on.
  // v2.6: Disney icon switched to Disney.png (no "+" in URL - some Android image loaders turn "+" into a space and 404).
  // v2.5: Ads group card moved before Muse in the group list (display order only, rules unchanged).
  // v2.4: Disney+ dedicated icon.
  // v2.3: dedicated icons for Muse (robot), Crypto, Ads (reject),
  // Other regions (globe), and real flags for DE/GB/FR/AU via flagcdn.
  // v2.2 hotfix: DNS/TUN bootstrap settings restored to v1 verified values
  // (proxy-server-nameserver back to domestic DoH, respect-rules removed,
  // auto-detect-interface back to false) - v2.1 foreign DoH broke node
  // domain resolution before proxy connect, causing all delay tests to fail.
  // v2.0 changes: Muse/Meta AI group, Ads REJECT, Disney+, Steam download direct,
  // Crypto group, region-detection fixes (GB/UK boundary, DE/FR/AU), DNS respect-rules,
  // Telegram GEOIP, AI/Muse groups prefer US nodes. See README section v2.0.
  //
  // Architecture:
  //
  //   Airport Subscription
  //          ↓
  //   Preserve Airport Basic Groups
  //          ↓
  //   Dynamic Region Groups
  //          ↓
  //   Perfect-Rules Service Groups
  //          ↓
  //   Remote Rule Providers
  //
  // ================================================================


  // ================================================================
  // 1. Basic configuration
  // ================================================================

  config["mixed-port"] = 7890;

  config["mode"] = "rule";

  config["unified-delay"] = true;

  config["tcp-concurrent"] = true;

  config["log-level"] = "warning";

  // Disable IPv6 to prevent IPv4 / IPv6 exit mismatch.
  config["ipv6"] = false;

  config["allow-lan"] = false;

  config["find-process-mode"] = "strict";

  config["keep-alive-interval"] = 30;

  config["keep-alive-idle"] = 30;

  config["disable-keep-alive"] = false;


  // ================================================================
  // 2. Profile
  // ================================================================

  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };


  // ================================================================
  // 3. DNS
  // ================================================================

  // 保留机场 DNS: 先存下订阅自带的, 下面咱的 DNS 写完后再决定用谁的。
  const originalDns =
    config["dns"] && typeof config["dns"] === "object"
      ? JSON.parse(JSON.stringify(config["dns"]))
      : null;

  config["dns"] = {

    "enable": true,

    "listen": "0.0.0.0:53",

    "prefer-h3": false,

    "ipv6": false,

    "enhanced-mode": "fake-ip",

    "fake-ip-range": "172.19.0.1/16",

    "fake-ip-filter": [
      "+.lan",
      "+.local",
      "+.localhost",
      "+.home.arpa",

      "+.321av.art",
      "+.321av.fans",
      "+.rou66.net",
      "+.rou666.net",
      "+.hsex02.net",
      "+.huangguo04.net",

      "+.hersav.me",
      "+.vcwinford.cc",
      "+.vcecwind.top",
      "+.vclaapp.sbs",
      "+.vcsheaye.cc",
      "+.vcmathe.com",
      "+.vcjudch73.com",
      "+.vcfr393.mom",
      "+.vcwaloom.sbs",
      "+.vcheetah.mom",
      "+.vcislqhao.sbs",

      "time.*.com",
      "time.*.gov",
      "pool.ntp.org",

      "+.push.apple.com",

      "mesu.apple.com",
      "swscan.apple.com",

      "captive.apple.com",

      "connectivitycheck.gstatic.com",

      "connectivitycheck.android.com",

      "www.msftconnecttest.com",

      "www.msftncsi.com",

      "stun.*",
      "+.stun.*",
      "localhost.ptlogin2.qq.com"
    ],

    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],

    "nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],

    "nameserver-policy": {

      "geosite:cn": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],

      "geosite:private": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ],

      "geolocation-!cn": [
        "https://cloudflare-dns.com/dns-query",
        "https://dns.google/dns-query"
      ]

    },

    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],

    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],

    "fallback": [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query"
    ],

    "fallback-filter": {

      "geoip": true,

      "geoip-code": "CN",

      "geosite": [
        "gfw"
      ],

      "domain": [
        "+.google.com",
        "+.googleapis.com",
        "+.googlevideo.com",
        "+.youtube.com",
        "+.github.com",
        "+.openai.com",
        "+.chatgpt.com",
        "+.anthropic.com",
        "+.claude.ai",
        "+.muse.ai",
        "+.meta.ai",
        "+.meta.com",
        "+.llama.com"
      ]

    }

  };


  // 机场自带 proxy-server-nameserver (节点域名靠它解析) 时, DNS 整段
  // 用机场的, 只把 fake-ip-filter 合并成两边并集; 机场没带定制 DNS
  // 时, 用上面咱的 DNS。
  if (
    originalDns &&
    Array.isArray(originalDns["proxy-server-nameserver"]) &&
    originalDns["proxy-server-nameserver"].length
  ) {
    const ourFilter = Array.isArray(config["dns"]["fake-ip-filter"])
      ? config["dns"]["fake-ip-filter"]
      : [];
    const theirFilter = Array.isArray(originalDns["fake-ip-filter"])
      ? originalDns["fake-ip-filter"]
      : [];
    config["dns"] = originalDns;
    config["dns"]["fake-ip-filter"] = [...new Set([...theirFilter, ...ourFilter])];
  }


  // ================================================================
  // 4. TUN
  // ================================================================

  config["tun"] = {

    "enable": true,

    "device": "FlClash",

    "stack": "gvisor",

    "dns-hijack": [
      "0.0.0.0:53"
    ],

    "auto-route": true,

    "auto-detect-interface": false,

    "strict-route": true,

    "mtu": 1280,

    "inet4-address": [
      "172.19.0.1/30"
    ],

    "auto-redirect": false,

    "disable-icmp-forwarding": true

  };


  // ================================================================
  // 5. Sniffer
  // ================================================================

  config["sniffer"] = {

    "enable": true,

    "parse-pure-ip": true,

    "force-dns-mapping": true,

    "override-destination": true,

    "sniff": {

      "HTTP": {
        "ports": [
          80,
          "8080-8880"
        ]
      },

      "TLS": {
        "ports": [
          443,
          8443
        ]
      },

      "QUIC": {
        "ports": [
          443,
          8443
        ]
      }

    },

    "skip-domain": [
      "+.push.apple.com",
      "+.mijia.cloud"
    ]

  };


  // ================================================================
  // 6. NTP
  // ================================================================

  config["ntp"] = {

    "enable": true,

    "write-to-system": false,

    "server": "time.apple.com",

    "port": 123,

    "interval": 30

  };


  // ================================================================
  // 7. Original airport proxies
  // ================================================================

  const originalProxies = Array.isArray(config["proxies"])
    ? config["proxies"]
    : [];

  const proxyNames = [];

  originalProxies.forEach((proxy) => {

    if (!proxy || !proxy.name) {
      return;
    }

    // 信息伪节点 (剩余流量/套餐到期/官网/邮箱/节点异常等) 不进分组
    if (/剩余流量|套餐到期|官网|邮箱|节点异常|流量重置|到期时间|更新订阅/.test(proxy.name)) {
      return;
    }

    proxyNames.push(proxy.name);

  });


  // ================================================================
  // 8. Original airport proxy groups
  // ================================================================

  const originalGroups = Array.isArray(config["proxy-groups"])
    ? config["proxy-groups"]
    : [];


  // ================================================================
  // 9. Perfect-Rules icon CDN
  // ================================================================

  const iconBaseURL =
    "https://cdn.jsdelivr.net/gh/qeadzcp/Perfect-Rules@main/Clash/icons/";


  const groupIcons = {

    "兜底代理": "Proxy.png",

    "国内直连": "China.png",

    "AI": "AI.png",

    "YouTube": "YouTube.png",

    "Google": "Google.png",

    "GitHub": "GitHub.png",

    "网络检测": "Network-test.png",

    "Muse": "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Bot.png",

    "Disney+": "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Disney.png",

    "广告拦截": "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Reject.png",

    "Steam下载": "China.png",

    "加密货币": "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Cryptocurrency.png",

    "Netflix": "Netflix.png",

    "Spotify": "Spotify.png",

    "Steam": "Steam.png",

    "Telegram": "Telegram.png",

    "TikTok": "TikTok.png",

    "Apple": "Apple.png",

    "Microsoft": "Microsoft.png",

    "香港": "Hong_Kong.png",

    "台湾": "Taiwan.png",

    "日本": "Japan.png",

    "新加坡": "Singapore.png",

    "韩国": "Korea.png",

    "美国": "United_States.png",

    "加拿大": "Other.png",

    "英国": "https://flagcdn.com/w320/gb.png",

    "德国": "https://flagcdn.com/w320/de.png",

    "法国": "https://flagcdn.com/w320/fr.png",

    "澳大利亚": "https://flagcdn.com/w320/au.png",

    "其他地区": "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Global.png"

  };


  function getGroupIcon(name) {

    if (!groupIcons[name]) {
      return undefined;
    }

    const icon = groupIcons[name];

    if (icon.indexOf("http") === 0) {
      return icon;
    }

    return iconBaseURL + icon;

  }


  // ================================================================
  // 10. Managed groups
  // ================================================================

  const managedGroups = {

    "兜底代理": true,

    "自动兜底代理": true,

    "国内直连": true,

    "AI": true,

    "YouTube": true,

    "Google": true,

    "GitHub": true,

    "网络检测": true,

    "Muse": true,

    "Disney+": true,

    "广告拦截": true,

    "Steam下载": true,

    "加密货币": true,

    "Netflix": true,

    "Spotify": true,

    "Steam": true,

    "Telegram": true,

    "TikTok": true,

    "Apple": true,

    "Microsoft": true,

    "香港": true,

    "台湾": true,

    "日本": true,

    "新加坡": true,

    "韩国": true,

    "美国": true,

    "加拿大": true,

    "英国": true,

    "德国": true,

    "法国": true,

    "澳大利亚": true,

    "其他地区": true

  };


  // ================================================================
  // 11. Built-in targets
  // ================================================================

  const builtinTargets = {

    "DIRECT": true,

    "REJECT": true,

    "REJECT-DROP": true,

    "PASS": true,

    "COMPATIBLE": true,

    "GLOBAL": true

  };


  // ================================================================
  // 12. Business group detection
  // ================================================================

  function isBusinessGroupName(name) {

    if (!name) {
      return false;
    }

    const text = String(name);

    const patterns = [

      /ai/i,
      /openai/i,
      /chatgpt/i,
      /claude/i,
      /gemini/i,

      /netflix/i,
      /muse/i,
      /disney/i,
      /disney\+/i,

      /youtube/i,
      /google/i,
      /github/i,

      /spotify/i,
      /steam/i,
      /tiktok/i,
      /telegram/i,

      /twitter/i,
      /x\.com/i,
      /facebook/i,
      /instagram/i,

      /流媒体/i,
      /媒体/i,
      /影音/i,
      /视频/i,

      /游戏/i,
      /游戏专用/i,

      /机场专用/i,
      /节点分流/i

    ];

    for (let i = 0; i < patterns.length; i++) {

      if (patterns[i].test(text)) {
        return true;
      }

    }

    return false;

  }


  // ================================================================
  // 13. Auto-select detection
  // ================================================================

  function isAutoSelectGroup(name) {

    if (!name) {
      return false;
    }

    return (

      /自动选择/i.test(name) ||

      /auto[\s_-]*select/i.test(name) ||

      /auto[\s_-]*test/i.test(name) ||

      /测速/i.test(name)

    );

  }


  // ================================================================
  // 14. Failover detection
  // ================================================================

  function isFailoverGroup(name) {

    if (!name) {
      return false;
    }

    return (

      /故障转移/i.test(name) ||

      /failover/i.test(name) ||

      /fallback/i.test(name)

    );

  }


  // ================================================================
  // 15. All-node detection
  // ================================================================

  function isAllNodeName(name) {

    if (!name) {
      return false;
    }

    return (

      /全部节点/i.test(name) ||

      /所有节点/i.test(name) ||

      /全部/i.test(name) ||

      /all[\s_-]*nodes?/i.test(name) ||

      /all[\s_-]*proxies?/i.test(name)

    );

  }


  function getProxyComposition(group) {

    const result = {

      total: 0,

      actualNodes: 0,

      groups: 0,

      builtin: 0,

      unknown: 0

    };


    if (
      !group ||
      !Array.isArray(group.proxies)
    ) {

      return result;

    }


    result.total = group.proxies.length;


    group.proxies.forEach((item) => {

      if (!item) {
        return;
      }


      // Actual proxy node

      if (proxyNames.indexOf(item) !== -1) {

        result.actualNodes++;

        return;

      }


      // Built-in target

      if (builtinTargets[item]) {

        result.builtin++;

        return;

      }


      // Another proxy group

      const referencedGroup = originalGroups.some((g) => {

        return (

          g &&
          g.name === item

        );

      });


      if (referencedGroup) {

        result.groups++;

        return;

      }


      result.unknown++;

    });


    return result;

  }


  function isAllNodesGroup(group) {

    if (!group || !group.name) {
      return false;
    }

    const name = String(group.name);


    // Explicit all-node name

    if (isAllNodeName(name)) {
      return true;
    }


    // Business groups are never treated as all-node groups

    if (isBusinessGroupName(name)) {
      return false;
    }


    const composition =
      getProxyComposition(group);


    if (composition.total === 0) {
      return false;
    }


    // At least two actual nodes

    if (composition.actualNodes < 2) {
      return false;
    }


    // Actual nodes must represent a meaningful portion

    const ratio =
      composition.actualNodes /
      composition.total;


    if (ratio < 0.3) {
      return false;
    }


    // Groups containing other groups

    if (composition.groups > 0) {

      if (composition.actualNodes >= 5) {
        return true;
      }

      return false;

    }


    return true;

  }


  // ================================================================
  // 16. Preserve airport basic groups
  // ================================================================

  const preservedGroups = [];


  originalGroups.forEach((group) => {

    if (!group || !group.name) {
      return;
    }


    if (managedGroups[group.name]) {
      return;
    }


    const isBasic =

      isAutoSelectGroup(group.name) ||

      isFailoverGroup(group.name) ||

      isAllNodesGroup(group);


    if (!isBasic) {
      return;
    }


    const copied =
      JSON.parse(JSON.stringify(group));


    // Keep airport group visible.

    delete copied["hidden"];


    preservedGroups.push(copied);

  });


  // 全量替换版: 机场的基础组 (🌐 代理 / 🔄 自动选择 等) 也不保留,
  // 分组列表只留咱的, 免得两套混在一起。咱的「兜底代理」就是兜底代理组。
  preservedGroups.length = 0;


  // ================================================================
  // 17. Convert airport Auto-Select groups to URL-Test
  // ================================================================

  preservedGroups.forEach((group) => {

    if (!group || !group.name) {
      return;
    }


    if (!isAutoSelectGroup(group.name)) {
      return;
    }


    group.type = "url-test";

    group.proxies =
      proxyNames.slice();

    group.url =
      "https://www.gstatic.com/generate_204";

    group.interval = 300;

    group.timeout = 5000;

    group.tolerance = 50;

    group.lazy = true;

    group["max-failed-times"] = 3;

    group["expected-status"] = 204;


    delete group["disable-udp"];

    delete group["strategy"];

  });


  // ================================================================
  // 18. Remove managed groups from preserved groups
  // ================================================================

  const finalPreservedGroups = [];


  preservedGroups.forEach((group) => {

    if (

      group &&

      group.name &&

      !managedGroups[group.name]

    ) {

      finalPreservedGroups.push(group);

    }

  });


  // ================================================================
  // 19. Remote Rule Provider base URL
  // ================================================================

  const ruleBaseURL =
    "https://cdn.jsdelivr.net/gh/qeadzcp/Perfect-Rules@main/Clash/rules/";


  // ================================================================
  // 20. Rule Provider factory
  // ================================================================

  function createRuleProvider(filename) {

    return {

      "type": "http",

      "behavior": "classical",

      "format": "yaml",

      "url": ruleBaseURL + filename,

      "path": "./rules/" + filename,

      "interval": 86400,

      "proxy": "兜底代理"

    };

  }


  // ================================================================
  // 21. Remote Rule Providers
  // ================================================================

  config["rule-providers"] = {

    "AI":
      createRuleProvider("ai.yaml"),

    "YouTube":
      createRuleProvider("youtube.yaml"),

    "Google":
      createRuleProvider("google.yaml"),

    "GitHub":
      createRuleProvider("github.yaml"),

    "Netflix":
      createRuleProvider("netflix.yaml"),

    "Spotify":
      createRuleProvider("spotify.yaml"),

    "Steam":
      createRuleProvider("steam.yaml"),

    "Telegram":
      createRuleProvider("telegram.yaml"),

    "TikTok":
      createRuleProvider("tiktok.yaml"),

    "Apple":
      createRuleProvider("apple.yaml"),

    "Microsoft":
      createRuleProvider("microsoft.yaml"),

    "NetworkTest":
      createRuleProvider("network-test.yaml"),

    "Muse":
      createRuleProvider("muse.yaml"),

    "Disney":
      createRuleProvider("disney.yaml"),

    "Ads":
      createRuleProvider("ads.yaml"),

    "SteamDownload":
      createRuleProvider("Steam_Download.yaml"),

    "Crypto":
      createRuleProvider("crypto.yaml")

  };


  // ================================================================
  // 22. Region detection
  // ================================================================

  const regionPatterns = {

    "香港": [

      /香港/i,
      /\bHK\b/i,
      /HKG/i,
      /Hong\s*Kong/i,
      /HongKong/i

    ],


    "台湾": [

      /台湾/i,
      /台灣/i,
      /\bTW\b/i,
      /TPE/i,
      /KHH/i,
      /TSA/i,
      /Taiwan/i,
      /Taipei/i

    ],


    "日本": [

      /日本/i,
      /\bJP\b/i,
      /NRT/i,
      /HND/i,
      /KIX/i,
      /CTS/i,
      /FUK/i,
      /Japan/i,
      /Tokyo/i,
      /Osaka/i

    ],


    "新加坡": [

      /新加坡/i,
      /\bSG\b/i,
      /SIN/i,
      /XSP/i,
      /Singapore/i

    ],


    "韩国": [

      /韩国/i,
      /韓國/i,
      /\bKR\b/i,
      /ICN/i,
      /GMP/i,
      /PUS/i,
      /Korea/i,
      /Seoul/i

    ],


    "美国": [

      /美国/i,
      /\bUS\b/i,
      /\bUSA\b/i,
      /LAX/i,
      /SFO/i,
      /JFK/i,
      /SJC/i,
      /United\s*States/i,
      /America/i,
      /Los\s*Angeles/i,
      /San\s*Jose/i,
      /New\s*York/i

    ],


    "加拿大": [

      /加拿大/i,
      /Canada/i,
      /Toronto/i,
      /Vancouver/i,
      /Montreal/i

    ],


    "英国": [

      /英国/i,
      /\bUK\b/i,
      /\bGB\b/i,
      /United\s*Kingdom/i,
      /Great\s*Britain/i,
      /England/i,
      /London/i,
      /Manchester/i

    ],


    "德国": [

      /德国/i,
      /\bDE\b/i,
      /Germany/i,
      /Deutschland/i,
      /Frankfurt/i,
      /Berlin/i,
      /Munich/i

    ],


    "法国": [

      /法国/i,
      /\bFR\b/i,
      /France/i,
      /Paris/i

    ],


    "澳大利亚": [

      /澳大利亚/i,
      /澳洲/i,
      /\bAU\b/i,
      /Australia/i,
      /Sydney/i,
      /Melbourne/i

    ]

  };


  function detectRegion(proxyName) {

    for (const region in regionPatterns) {

      if (
        !Object.prototype.hasOwnProperty.call(
          regionPatterns,
          region
        )
      ) {
        continue;
      }


      const patterns =
        regionPatterns[region];


      for (let i = 0; i < patterns.length; i++) {

        if (patterns[i].test(proxyName)) {
          return region;
        }

      }

    }


    return "其他地区";

  }


  // ================================================================
  // 23. Build region node lists
  // ================================================================

  const regionNodes = {

    "香港": [],

    "台湾": [],

    "日本": [],

    "新加坡": [],

    "韩国": [],

    "美国": [],

    "加拿大": [],

    "英国": [],

    "德国": [],

    "法国": [],

    "澳大利亚": [],

    "其他地区": []

  };


  originalProxies.forEach((proxy) => {

    if (!proxy || !proxy.name) {
      return;
    }

    // 信息伪节点不进地区组 (「剩余流量：200 GB」里的 GB 还会被误判成英国)
    if (/剩余流量|套餐到期|官网|邮箱|节点异常|流量重置|到期时间|更新订阅/.test(proxy.name)) {
      return;
    }


    const region =
      detectRegion(String(proxy.name));


    regionNodes[region].push(
      proxy.name
    );

  });


  // ================================================================
  // 24. Region order
  // ================================================================

  const regionOrder = [

    "香港",

    "台湾",

    "日本",

    "新加坡",

    "韩国",

    "美国",

    "加拿大",

    "英国",

    "德国",

    "法国",

    "澳大利亚",

    "其他地区"

  ];


  // ================================================================
  // 25. Create region URL-Test groups
  // ================================================================

  const regionGroups = [];


  regionOrder.forEach((region) => {

    const nodes =
      regionNodes[region];


    if (
      !nodes ||
      nodes.length === 0
    ) {
      return;
    }


    const group = {

      "name": region,

      "type": "url-test",

      "proxies": nodes,

      "url":
        "https://www.gstatic.com/generate_204",

      "interval": 600,

      "timeout": 5000,

      "tolerance": 150,

      "lazy": true,

      "max-failed-times": 3,

      "expected-status": 204

    };


    const icon =
      getGroupIcon(region);


    if (icon) {
      group["icon"] = icon;
    }


    regionGroups.push(group);

  });


  const availableRegions =
    regionGroups.map((group) => {

      return group.name;

    });


  // ================================================================
  // 26. Domestic Direct
  // ================================================================

  const domesticDirectGroup = {

    "name": "国内直连",

    "type": "select",

    "proxies": [
      "DIRECT"
    ]

  };


  const domesticIcon =
    getGroupIcon("国内直连");


  if (domesticIcon) {

    domesticDirectGroup["icon"] =
      domesticIcon;

  }


  // ================================================================
  // 27. One-click Proxy
  // ================================================================

  // 自动兜底代理: fallback 故障切换, 按地区顺序用第一个健康的地区组,
  // 挂了自动切下一个。不用全节点测速选最快, 免得出口地区乱跳、
  // IP 频繁变化导致网站掉登录/地区锁。
  const autoFallbackGroup = {

    "name": "自动兜底代理",

    "type": "fallback",

    "proxies": availableRegions.slice(),

    "url": "https://www.gstatic.com/generate_204",

    "interval": 300,

    "timeout": 5000,

    "lazy": true,

    "max-failed-times": 3

  };


  const mainSelector = {

    "name": "兜底代理",

    "type": "select",

    "proxies":
      ["自动兜底代理"]
        .concat(availableRegions)
        .concat([
          "国内直连"
        ])

  };


  const mainIcon =
    getGroupIcon("兜底代理");


  if (mainIcon) {

    mainSelector["icon"] =
      mainIcon;

  }


  // ================================================================
  // 28. Service groups
  // ================================================================

  function createBusinessGroup(name, preferRegions) {

    let orderedRegions = availableRegions.slice();

    if (Array.isArray(preferRegions)) {

      orderedRegions.sort((a, b) => {

        const ia = preferRegions.indexOf(a);
        const ib = preferRegions.indexOf(b);

        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);

      });

    }

    const group = {

      "name": name,

      "type": "select",

      "proxies":
        orderedRegions.concat([
          "国内直连"
        ])

    };


    const icon =
      getGroupIcon(name);


    if (icon) {
      group["icon"] = icon;
    }


    return group;

  }


  const adsGroup = {

    "name": "广告拦截",

    "type": "select",

    "proxies": ["REJECT", "DIRECT", "兜底代理"],

    "icon": getGroupIcon("广告拦截")

  };


  const steamDownloadGroup = {

    "name": "Steam下载",

    "type": "select",

    "proxies": ["国内直连"].concat(availableRegions),

    "icon": getGroupIcon("Steam下载")

  };


  const businessGroups = [

    createBusinessGroup("Muse", ["日本", "美国", "新加坡", "英国", "加拿大"]),

    createBusinessGroup("AI", ["美国", "新加坡", "日本", "英国", "加拿大"]),

    createBusinessGroup("YouTube"),

    createBusinessGroup("Google"),

    createBusinessGroup("GitHub"),

    createBusinessGroup("Netflix"),

    createBusinessGroup("Disney+"),

    createBusinessGroup("加密货币"),

    createBusinessGroup("Spotify"),

    createBusinessGroup("Steam"),

    createBusinessGroup("Telegram"),

    createBusinessGroup("TikTok"),

    createBusinessGroup("Apple"),

    createBusinessGroup("Microsoft"),

    createBusinessGroup("网络检测")

  ];


  // ================================================================
  // 29. Final proxy-group architecture
  //
  //   Airport basic groups
  //          ↓
  //   Perfect-Rules service groups
  //          ↓
  //   Perfect-Rules region groups
  //          ↓
  //   Domestic Direct
  //          ↓
  //   One-click Proxy
  //
  // ================================================================

  config["proxy-groups"] =

    finalPreservedGroups

      .concat([adsGroup])

      .concat(businessGroups)

      .concat([steamDownloadGroup])

      .concat(regionGroups)

      .concat([

        domesticDirectGroup,

        autoFallbackGroup,

        mainSelector

      ]);


  // ================================================================
  // 30. Routing rules
  //
  // Rule Provider order:
  //
  // NetworkTest
  // AI
  // YouTube
  // Google
  // GitHub
  // Netflix
  // Spotify
  // Steam
  // Telegram
  // TikTok
  // Apple
  // Microsoft
  // Private
  // China
  // MATCH
  //
  // YouTube MUST be before Google.
  //
  // ================================================================

  config["rules"] = [

    // --------------------------------------------------------------
    // Private / LAN
    // --------------------------------------------------------------

    "DOMAIN-SUFFIX,lan,DIRECT",

    "DOMAIN-SUFFIX,local,DIRECT",

    "DOMAIN-SUFFIX,localhost,DIRECT",

    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",

    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",

    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",

    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",


    // --------------------------------------------------------------
    // Ads (was in repo but never wired in v1.0)
    // --------------------------------------------------------------

    "DOMAIN-SUFFIX,jsdelivr.net,兜底代理",

    "DOMAIN-SUFFIX,githubusercontent.com,兜底代理",

    "DOMAIN-SUFFIX,gstatic.com,Google",

    "DOMAIN-SUFFIX,googleapis.com,Google",


    // --------------------------------------------------------------
    // 国内常用直连白名单 (v1.3): 不在 geosite cn 名单里的国内服务
    // 强制直连, 免得漏到兜底代理绕道国外 (如 snssdk/ttwebview)
    // --------------------------------------------------------------

    // 字节跳动 (抖音/头条/豆包)
    "DOMAIN-SUFFIX,snssdk.com,国内直连",
    "DOMAIN-SUFFIX,ttwebview.com,国内直连",
    "DOMAIN-SUFFIX,zijieapi.com,国内直连",
    "DOMAIN-SUFFIX,doubao.com,国内直连",
    "DOMAIN-SUFFIX,douyin.com,国内直连",
    "DOMAIN-SUFFIX,toutiao.com,国内直连",
    "DOMAIN-SUFFIX,bytedance.com,国内直连",
    "DOMAIN-SUFFIX,byteimg.com,国内直连",
    "DOMAIN-SUFFIX,pstatp.com,国内直连",
    "DOMAIN-SUFFIX,ixigua.com,国内直连",

    // 腾讯 (微信/QQ)
    "DOMAIN-SUFFIX,qq.com,国内直连",
    "DOMAIN-SUFFIX,gtimg.com,国内直连",
    "DOMAIN-SUFFIX,qpic.cn,国内直连",
    "DOMAIN-SUFFIX,tencent.com,国内直连",

    // 阿里 (淘宝/天猫/支付宝/阿里云盘)
    "DOMAIN-SUFFIX,taobao.com,国内直连",
    "DOMAIN-SUFFIX,tmall.com,国内直连",
    "DOMAIN-SUFFIX,alicdn.com,国内直连",
    "DOMAIN-SUFFIX,alipay.com,国内直连",
    "DOMAIN-SUFFIX,aliyundrive.com,国内直连",

    // 百度 / 网易 / B站
    "DOMAIN-SUFFIX,baidu.com,国内直连",
    "DOMAIN-SUFFIX,bdstatic.com,国内直连",
    "DOMAIN-SUFFIX,163.com,国内直连",
    "DOMAIN-SUFFIX,126.net,国内直连",
    "DOMAIN-SUFFIX,bilibili.com,国内直连",
    "DOMAIN-SUFFIX,hdslb.com,国内直连",
    "DOMAIN-SUFFIX,biliapi.net,国内直连",

    // 京东 / 拼多多 / 美团 / 饿了么 / 高德 / 快手
    "DOMAIN-SUFFIX,jd.com,国内直连",
    "DOMAIN-SUFFIX,360buyimg.com,国内直连",
    "DOMAIN-SUFFIX,pinduoduo.com,国内直连",
    "DOMAIN-SUFFIX,yangkeduo.com,国内直连",
    "DOMAIN-SUFFIX,meituan.com,国内直连",
    "DOMAIN-SUFFIX,dianping.com,国内直连",
    "DOMAIN-SUFFIX,ele.me,国内直连",
    "DOMAIN-SUFFIX,amap.com,国内直连",
    "DOMAIN-SUFFIX,kuaishou.com,国内直连",
    "DOMAIN-SUFFIX,gifshow.com,国内直连",

    // 华为 / 小米 / 微博 / 知乎
    "DOMAIN-SUFFIX,hicloud.com,国内直连",
    "DOMAIN-SUFFIX,huawei.com,国内直连",
    "DOMAIN-SUFFIX,mi.com,国内直连",
    "DOMAIN-SUFFIX,xiaomi.com,国内直连",
    "DOMAIN-SUFFIX,weibo.com,国内直连",
    "DOMAIN-SUFFIX,sina.com.cn,国内直连",
    "DOMAIN-SUFFIX,zhihu.com,国内直连",

    // 政务 / 12306 / 主要银行
    "DOMAIN-SUFFIX,gov.cn,国内直连",
    "DOMAIN-SUFFIX,12306.cn,国内直连",
    "DOMAIN-SUFFIX,icbc.com.cn,国内直连",
    "DOMAIN-SUFFIX,ccb.com,国内直连",
    "DOMAIN-SUFFIX,abchina.com,国内直连",
    "DOMAIN-SUFFIX,bankcomm.com,国内直连",
    "DOMAIN-SUFFIX,cmbchina.com,国内直连",
    "DOMAIN-SUFFIX,psbc.com,国内直连",


    "RULE-SET,Ads,广告拦截",


    // --------------------------------------------------------------
    // Network Test
    // --------------------------------------------------------------

    "RULE-SET,NetworkTest,网络检测",


    // --------------------------------------------------------------
    // Muse / Meta AI (must be before generic AI)
    // --------------------------------------------------------------

    "RULE-SET,Muse,Muse",


    // --------------------------------------------------------------
    // AI
    // --------------------------------------------------------------

    "RULE-SET,AI,AI",


    // --------------------------------------------------------------
    // YouTube
    // --------------------------------------------------------------

    "RULE-SET,YouTube,YouTube",


    // --------------------------------------------------------------
    // Google
    // --------------------------------------------------------------

    "RULE-SET,Google,Google",


    // --------------------------------------------------------------
    // GitHub
    // --------------------------------------------------------------

    "RULE-SET,GitHub,GitHub",


    // --------------------------------------------------------------
    // Netflix
    // --------------------------------------------------------------

    "RULE-SET,Netflix,Netflix",

    "RULE-SET,Disney,Disney+",


    // --------------------------------------------------------------
    // Spotify
    // --------------------------------------------------------------

    "RULE-SET,Spotify,Spotify",


    // --------------------------------------------------------------
    // Steam
    // --------------------------------------------------------------

    "RULE-SET,SteamDownload,Steam下载",

    "RULE-SET,Steam,Steam",


    // --------------------------------------------------------------
    // Telegram
    // --------------------------------------------------------------

    "RULE-SET,Telegram,Telegram",

    "GEOIP,telegram,Telegram,no-resolve",


    // --------------------------------------------------------------
    // TikTok
    // --------------------------------------------------------------

    "RULE-SET,TikTok,TikTok",


    // --------------------------------------------------------------
    // Apple
    // --------------------------------------------------------------

    "RULE-SET,Apple,Apple",


    // --------------------------------------------------------------
    // Microsoft
    // --------------------------------------------------------------

    "RULE-SET,Microsoft,Microsoft",

    "RULE-SET,Crypto,加密货币",


    // --------------------------------------------------------------
    // Private
    // --------------------------------------------------------------

    "GEOSITE,private,国内直连",

    "GEOIP,private,国内直连,no-resolve",


    // --------------------------------------------------------------
    // China
    // --------------------------------------------------------------

    "GEOSITE,cn,国内直连",

    "GEOIP,cn,国内直连,no-resolve",


    // --------------------------------------------------------------
    // Final
    // --------------------------------------------------------------

    "MATCH,兜底代理"

  ];


  // ================================================================
  // 31. Return generated config
  // ================================================================

  return config;

};
