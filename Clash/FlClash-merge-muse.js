const main = (config) => {

  // ================================================================
  // Perfect-Rules 兼容合并版覆写脚本 v1.0 (2026-12-14)
  //
  // 用途: 给「自带完整规则和定制 DNS 的机场订阅」补上 Muse 分流。
  // 原则: 机场原有的 DNS / 分组 / 规则 / 规则集一律不动 (尤其不要动
  //       proxy-server-nameserver, 节点域名靠它解析), 只做三件事:
  //   1. 新增「Muse」分组, 默认走日本节点 (自动测速选最快),
  //      其次可手动切美国节点 / 机场通用代理组 / 直连;
  //   2. 新增 muse 规则集 (本仓库 Clash/rules/muse.yaml, 16 条
  //      Muse / Meta / Facebook 系域名, 与 FlClash 全量版同一份);
  //   3. 把 Muse 规则插到规则列表最前面, 保证不被其他规则截胡。
  //
  // 注意: 不要和 FlClash.js (全量重建版) 同时挂在同一条订阅上,
  //       全量版会整段覆盖机场自带配置。二选一。
  // ================================================================

  const proxies = Array.isArray(config.proxies) ? config.proxies : [];
  const names = proxies.map((p) => p && p.name).filter(Boolean);

  // 按节点名挑日本 / 美国节点 (机场改名也不怕, 只要名字里带地区词)
  const jpNodes = names.filter((n) => /日本|japan|tokyo|osaka/i.test(n));
  const usNodes = names.filter((n) => /美国|america|united\s?states/i.test(n));

  const groups = Array.isArray(config["proxy-groups"])
    ? config["proxy-groups"]
    : (config["proxy-groups"] = []);
  const hasGroup = (name) => groups.some((g) => g && g.name === name);

  // Muse 组成员: 日本自动 -> 日本各节点 -> 美国各节点 -> 机场通用代理 -> 直连
  const JP_AUTO = "🇯🇵 日本自动";
  const members = [];
  if (jpNodes.length) members.push(JP_AUTO, ...jpNodes);
  members.push(...usNodes);
  if (hasGroup("🌐 代理")) members.push("🌐 代理");
  if (hasGroup("🎯 直连")) members.push("🎯 直连");
  else members.push("DIRECT");

  const museGroup = {
    name: "Muse",
    type: "select",
    proxies: [...new Set(members)],
    icon: "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Bot.png",
  };

  // Muse 组放到最前面 (已存在则替换, 保证脚本重复应用结果一致)
  const existIdx = groups.findIndex((g) => g && g.name === "Muse");
  if (existIdx >= 0) groups.splice(existIdx, 1);
  groups.unshift(museGroup);

  // 日本自动测速组紧跟 Muse 组之后
  const jpIdx = groups.findIndex((g) => g && g.name === JP_AUTO);
  if (jpIdx >= 0) groups.splice(jpIdx, 1);
  if (jpNodes.length) {
    groups.splice(1, 0, {
      name: JP_AUTO,
      type: "url-test",
      url: "http://www.gstatic.com/generate_204",
      interval: 300,
      tolerance: 50,
      proxies: jpNodes,
    });
  }

  // muse 规则集: 指向本仓库的 muse.yaml, 随仓库更新自动同步
  if (!config["rule-providers"] || typeof config["rule-providers"] !== "object") {
    config["rule-providers"] = {};
  }
  const museProvider = {
    type: "http",
    behavior: "classical",
    url: "https://cdn.jsdelivr.net/gh/qeadzcp/Perfect-Rules@main/Clash/rules/muse.yaml",
    path: "./ruleset/muse.yaml",
    interval: 86400,
  };
  if (hasGroup("🌐 代理")) museProvider.proxy = "🌐 代理";
  config["rule-providers"]["muse"] = museProvider;

  // Muse 规则插到最前面 (先去掉可能已存在的旧条目, 防重复)
  const rules = Array.isArray(config.rules) ? config.rules : (config.rules = []);
  config.rules = rules.filter((r) => !/^RULE-SET,muse,/i.test(String(r)));
  config.rules.unshift("RULE-SET,muse,Muse");

  return config;
};
