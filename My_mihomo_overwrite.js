// 深度参考 AnYiEE & mwmi 大佬配置，适配 Mac
// https://gist.github.com/AnYiEE/fdce3f476dbdc1a905c9255d71c131f7
// https://github.com/mwmi/ClashVergeGlobalScript
// 参考 Verge Rev 示例 Script 配置

const groupBaseOption = {
  "url": "https://www.gstatic.com/generate_204",
  "interval": 300,
  "tolerance": 100,
  "timeout": 3000,
  "max-failed-times": 2,
  "lazy": false
};

function main(config) {
  const proxyCount = config?.proxies?.length ?? 0;
  const proxyProviderCount =
    typeof config?.["proxy-providers"] === "object"
      ? Object.keys(config["proxy-providers"]).length
      : 0;
  if (proxyCount === 0 && proxyProviderCount === 0) {
    throw new Error("配置文件中未找到任何代理");
  }

  // ── 基础设置 ──────────────────────────────────────────
  config["mixed-port"] = 7890;
  config["allow-lan"] = false;          // 修复：个人使用改为 false，true 会暴露局域网
  config["ipv6"] = false;
  config["log-level"] = "warning";      // 修复：error 级别太低会漏掉有用日志，改 warning
  config["find-process-mode"] = "off";  // 修复：strict 在 Mac 需要完整磁盘权限，改为 off
  config["keep-alive-idle"] = 120;      // 有效：120秒无数据才开始探测
  config["keep-alive-interval"] = 30;   // 有效：探测包间隔30秒
  config["tcp-concurrent"] = true;
  config["unified-delay"] = true;
  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };
  config["ntp"] = {
    "enable": true,
    "write-to-system": false,
    "server": "ntp.aliyun.com",
    "port": 123,
    "interval": 30
  };
  config["hosts"] = {
    "dns.alidns.com": ["223.5.5.5", "223.6.6.6"],
    "doh.pub": ["1.12.12.12", "120.53.53.53"],
    "dns.google": ["8.8.8.8", "8.8.4.4"],
    "cloudflare-dns.com": ["1.1.1.1", "1.0.0.1"]
  };

  // TLS 指纹：全局键已弃用，仅保留上游配置源与逐节点两层
  if (config["proxy-providers"]) {
    Object.values(config["proxy-providers"]).forEach(p => {
      if (!p || typeof p !== "object") return;
      p.override = {
        ...(p.override || {}),
        "client-fingerprint": "chrome"
      };
      p["health-check"] = {
        ...(p["health-check"] || {}),
        "enable": true,
        "url": groupBaseOption.url,
        "interval": groupBaseOption.interval,
        "lazy": groupBaseOption.lazy
      };
    });
  }
  if (config["proxies"]) {
    config.proxies.forEach(p => {
      if (["vmess", "vless", "trojan", "anytls"].includes(p.type)) {
        p["client-fingerprint"] = p["client-fingerprint"] || "chrome";
      }
    });
  }

  // ── 现有策略组参数与健康检查 ─────────────────────────
  if (Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"].forEach(g => {
      if (!g || typeof g !== "object") return;
      if (g.type === "url-test" || g.type === "fallback") {
        g.url = groupBaseOption.url;
        g.interval = groupBaseOption.interval;
        g.timeout = groupBaseOption.timeout;
        g["max-failed-times"] = groupBaseOption["max-failed-times"];
        g.lazy = groupBaseOption.lazy;
        if (g.type === "url-test") {
          g.tolerance = groupBaseOption.tolerance;
        }
      }
    });
  }

  // ── DNS ──────────────────────────────────────────────
  config["dns"] = {
    "enable": true,
    "ipv6": false,
    "use-hosts": true,
    "use-system-hosts": true,
    "respect-rules": true,
    "cache-algorithm": "arc",
    "listen": "127.0.0.1:1053",
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": [
      "+.lan", "+.local", "+.localdomain", "localhost",
      "time.apple.com", "time.windows.com", "time.cloudflare.com",
      "+.pool.ntp.org", "+.ntp.org", "ntp.aliyun.com", "ntp1.aliyun.com",
      "+.stun.*", "+.msftconnecttest.com", "+.msftncsi.com", "captive.apple.com",
      "+.apple.com.cn", "localhost.ptlogin2.qq.com",
      "+.xiaohongshu.com", "+.xhscdn.com", "+.xhslink.com", "+.xhsamy.com", "+.xhesp.com", "+.xhs-ai.com",
      "+.feishu.cn", "+.feishu.net", "+.feishucdn.com", "+.feishuimg.com", "+.feishupkg.com", "+.larksuite.com",
      "+.pupufz.com",
      "geosite:cn"
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "proxy-server-nameserver": ["223.5.5.5", "119.29.29.29", "https://dns.alidns.com/dns-query"],
    "nameserver": ["https://cloudflare-dns.com/dns-query", "https://dns.google/dns-query"],
    "direct-nameserver": ["223.5.5.5", "119.29.29.29", "https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    "nameserver-policy": {
      "geosite:cn,private": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"]
    },
    "fallback": []
  };

  // ── GeoData ───────────────────────────────────────────
  config["geodata-mode"] = true;
  config["geodata-loader"] = "standard";
  config["geosite-matcher"] = "succinct";
  config["geox-url"] = {
    "geoip":   "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat",
    "geosite": "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat",
    "mmdb":    "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb",
    "asn":     "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/GeoLite2-ASN.mmdb"
  };

  // ── Sniffer ───────────────────────────────────────────
  config["sniffer"] = {
    "enable": true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "sniff": {
      "TLS":  { "ports": ["443", "8443"] },
      "HTTP": { "ports": ["80", "8080", "8880"], "override-destination": true },
      "QUIC": { "ports": ["443", "8443"] }
    },
    "skip-domain": [
      "time.apple.com", "ntp.aliyun.com", "captive.apple.com",
      "msftconnecttest.com", "msftncsi.com", "+.github.com",
      "+.push.apple.com", "+.icloud.com", "+.mzstatic.com",
      "+.rules.dat", "+.rules.mrs"
    ]
  };

  // ── 代理组 ────────────────────────────────────────────
  config["proxy-groups"] = [
    {
      ...groupBaseOption,
      "name": "🔰 节点选择",
      "type": "select",
      "proxies": ["🔯 故障转移", "🌊 低载链路", "⚖️ 负载均衡", "🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "include-all": true,
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Proxy.png"
    },
    {
      ...groupBaseOption,
      "name": "🔯 故障转移",
      "type": "fallback",
      "proxies": ["🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "interval": 240,
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Find_My.png"
    },
    {
      ...groupBaseOption,
      "name": "🌊 低载链路",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)(?:0\\.[0-9]+\\s*x?|[xX]\\s*0\\.[0-9]+|0\\s*[xX倍]|⁶|²)",
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Available_1.png"
    },
    {
      ...groupBaseOption,
      "name": "⚖️ 负载均衡",
      "type": "load-balance",
      "interval": 86400,
      "strategy": "consistent-hashing",
      "include-all": true,
      "lazy": true,
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Round_Robin.png"
    },
    {
      ...groupBaseOption,
      "name": "✅ 微信服务",
      "type": "select",
      "proxies": ["DIRECT", "🇭🇰 香港节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/WeChat.png"
    },
    {
      ...groupBaseOption,
      "name": "😀 脸书服务",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "include-all": true,
      "filter": "(?i)美国|日本|台湾|新加坡|(\\b(US|JP|TW|SG)\\b)",
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Facebook.png"
    },
    {
      ...groupBaseOption,
      "name": "🤖 AI服务",
      "type": "select",
      "proxies": ["🇺🇸 美国节点", "🇸🇬 狮城节点", "🇹🇼 台湾节点", "🇯🇵 日本节点"],
      "include-all": true,
      "filter": "(?i)🇺🇸|🇸🇬|🇹🇼|🇯🇵|🇰🇷|🇬🇧|🇨🇦|🇩🇪|🇫🇷|🇳🇱|🇦🇺|🇮🇳|美国|狮城|新加坡|台湾|日本|韩国|英国|加拿大|德国|法国|荷兰|澳大利亚|澳洲|印度|(\\b(US|United States|SG|Singapore|TW|Taiwan|JP|Japan|KR|Korea|GB|UK|CA|Canada|DE|Germany|FR|France|NL|Netherlands|AU|Australia|IN|India)\\b)",
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Bot.png"
    },
    {
      ...groupBaseOption,
      "name": "📢 谷歌服务",
      "type": "select",
      "proxies": ["🇺🇸 美国节点", "🇸🇬 狮城节点", "🇹🇼 台湾节点", "🇯🇵 日本节点"],
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Google_Search.png"
    },
    {
      ...groupBaseOption,
      "name": "📹 油管视频",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/YouTube.png"
    },
    {
      ...groupBaseOption,
      "name": "🎵 TikTok服务",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/TikTok.png"
    },
    {
      ...groupBaseOption,
      "name": "🍎 苹果服务",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点", "DIRECT"],
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Apple_1.png"
    },
    {
      ...groupBaseOption,
      "name": "Ⓜ️ 微软服务",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇭🇰 香港节点", "🇺🇸 美国节点", "DIRECT"],
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Microsoft.png"
    },
    {
      ...groupBaseOption,
      "name": "📲 电报消息",
      "type": "select",
      "proxies": ["🌊 低载链路", "🔰 节点选择", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Telegram.png"
    },
    {
      ...groupBaseOption,
      "name": "🎧 Spotify音乐",
      "type": "select",
      "proxies": ["🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Spotify.png"
    },
    {
      ...groupBaseOption,
      "name": "🛑 广告拦截",
      "type": "select",
      "proxies": ["REJECT", "DIRECT"],
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Advertising.png"
    },
    {
      ...groupBaseOption,
      "name": "🐟 漏网之鱼",
      "type": "select",
      "proxies": ["🔰 节点选择", "🇭🇰 香港节点", "🇹🇼 台湾节点", "🇯🇵 日本节点", "🇸🇬 狮城节点", "🇺🇸 美国节点"],
      "icon": "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/Final.png"
    },
    {
      ...groupBaseOption,
      "name": "🇭🇰 香港节点",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)🇭🇰|香港|(\\b(HK|Hong)\\b)",
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Hong_Kong.png"
    },
    {
      ...groupBaseOption,
      "name": "🇹🇼 台湾节点",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)🇹🇼|台湾|(\\b(TW|Tai|Taiwan)\\b)",
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/China.png"
    },
    {
      ...groupBaseOption,
      "name": "🇯🇵 日本节点",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)🇯🇵|日本|东京|(\\b(JP|Japan)\\b)",
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Japan.png"
    },
    {
      ...groupBaseOption,
      "name": "🇸🇬 狮城节点",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)🇸🇬|新加坡|狮|(\\b(SG|Singapore)\\b)",
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/Singapore.png"
    },
    {
      ...groupBaseOption,
      "name": "🇺🇸 美国节点",
      "type": "url-test",
      "include-all": true,
      "filter": "(?i)🇺🇸|美国|洛杉矶|圣何塞|(\\b(US|United States)\\b)",
      "icon": "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color/United_States.png"
    }
  ];

  // ── Rule Providers ────────────────────────────────────
  config["rule-providers"] = {
    "Block": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/cioooou/subconverterini/main/Block.list",
      "path": "./rules/Block.list"
    },
    "UnBan": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/UnBan.list",
      "path": "./rules/UnBan.list"
    },
    "WeChat": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Wechat.list",
      "path": "./rules/WeChat.list"
    },
    "AI": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/cioooou/subconverterini/refs/heads/main/AI.list",
      "path": "./rules/AI.list"
    },
    "GoogleFCM": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/GoogleFCM.list",
      "path": "./rules/GoogleFCM.list"
    },
    "YouTube": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/youtube.mrs",
      "path": "./rules/youtube.mrs"
    },
    "Google": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/google.mrs",
      "path": "./rules/google.mrs"
    },
    "Facebook": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/facebook.mrs",
      "path": "./rules/facebook.mrs"
    },
    "Instagram": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/instagram.mrs",
      "path": "./rules/instagram.mrs"
    },
    "Apple": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/apple.mrs",
      "path": "./rules/apple.mrs"
    },
    "Telegram": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Clash/Telegram/Telegram.list",
      "path": "./rules/Telegram.list"
    },
    "TikTok": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/tiktok.mrs",
      "path": "./rules/tiktok.mrs"
    },
    "Spotify": {
      "type": "http",
      "format": "mrs",
      "behavior": "domain",
      "interval": 86400,
      "url": "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/spotify.mrs",
      "path": "./rules/spotify.mrs"
    },
    "Microsoft": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/cioooou/subconverterini/refs/heads/main/Microsoft.list",
      "path": "./rules/Microsoft.list"
    },
    "Proxy": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/cioooou/subconverterini/refs/heads/main/Proxy.list",
      "path": "./rules/Proxy.list"
    },
    "Lan": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Clash/Lan/Lan.list",
      "path": "./rules/Lan.list"
    },
    "Download": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Clash/Download/Download.list",
      "path": "./rules/Download.list"
    },
    "China": {
      "type": "http",
      "format": "text",
      "behavior": "classical",
      "interval": 86400,
      "url": "https://raw.githubusercontent.com/cioooou/subconverterini/refs/heads/main/China.list",
      "path": "./rules/China.list"
    }
  };

  // ── Rules ─────────────────────────────────────────────
  config["rules"] = [
    "DOMAIN,cloudflare-dns.com,🔰 节点选择",
    "DOMAIN,dns.google,🔰 节点选择",
    "RULE-SET,UnBan,DIRECT",
    "RULE-SET,WeChat,✅ 微信服务",
    "RULE-SET,Block,🛑 广告拦截",
    "RULE-SET,AI,🤖 AI服务",
    "RULE-SET,GoogleFCM,📢 谷歌服务",
    "RULE-SET,YouTube,📹 油管视频",
    "RULE-SET,Google,📢 谷歌服务",
    "RULE-SET,Facebook,😀 脸书服务",
    "RULE-SET,Instagram,😀 脸书服务",
    "RULE-SET,TikTok,🎵 TikTok服务",
    "RULE-SET,Apple,🍎 苹果服务",
    "RULE-SET,Telegram,📲 电报消息",
    "RULE-SET,Spotify,🎧 Spotify音乐",
    "RULE-SET,Microsoft,Ⓜ️ 微软服务",
    "RULE-SET,Lan,DIRECT",
    "GEOSITE,private,DIRECT",
    "GEOIP,private,DIRECT,no-resolve",
    "RULE-SET,Download,DIRECT",
    "RULE-SET,China,DIRECT",
    "GEOSITE,cn,DIRECT",
    "GEOIP,CN,DIRECT",
    "RULE-SET,Proxy,🔰 节点选择",
    "MATCH,🐟 漏网之鱼"
  ];

  return config;
}
