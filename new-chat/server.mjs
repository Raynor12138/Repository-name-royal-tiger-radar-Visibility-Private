import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = process.cwd();
const dataDir = join(root, "data");
const productsPath = join(dataDir, "products.json");
const discoveriesPath = join(dataDir, "discoveries.json");
const configPath = join(root, "config.local.json");

const seedProducts = [
  { id: "seed-1", brand: "安井", name: "小酥肉家庭装", category: "小酥肉", platform: "京东", spec: "1kg/袋", weightKg: 1, price: 39.9, sales: 8200, reviews: 1600, rating: 4.8, isNew: true, updated: "2026-05-18", url: "", tags: ["空气炸锅", "火锅", "肉感"], sentiment: ["偏油", "分量足"], dataSource: "样例数据" },
  { id: "seed-2", brand: "安井", name: "鸡肉丸火锅装", category: "肉丸", platform: "天猫", spec: "500g*2", weightKg: 1, price: 32.8, sales: 5600, reviews: 980, rating: 4.7, isNew: false, updated: "2026-05-17", url: "", tags: ["火锅", "弹性", "家庭装"], sentiment: ["咸度适中"], dataSource: "样例数据" },
  { id: "seed-3", brand: "春雪", name: "上校鸡块", category: "鸡块", platform: "京东", spec: "1kg/袋", weightKg: 1, price: 36.9, sales: 6100, reviews: 1120, rating: 4.7, isNew: true, updated: "2026-05-15", url: "", tags: ["儿童", "空气炸锅", "早餐"], sentiment: ["外皮脆", "部分偏咸"], dataSource: "样例数据" },
  { id: "seed-4", brand: "春雪", name: "黑椒鸡排", category: "鸡排", platform: "抖音电商", spec: "720g/袋", weightKg: 0.72, price: 29.9, sales: 3900, reviews: 540, rating: 4.6, isNew: false, updated: "2026-05-16", url: "", tags: ["黑椒", "煎烤", "轻食"], sentiment: ["肉厚", "黑椒味重"], dataSource: "样例数据" },
  { id: "seed-5", brand: "圣农", name: "原切鸡柳", category: "鸡柳", platform: "京东", spec: "800g/袋", weightKg: 0.8, price: 42.9, sales: 4300, reviews: 760, rating: 4.8, isNew: false, updated: "2026-05-18", url: "", tags: ["原切", "高蛋白", "健身"], sentiment: ["肉质好", "价格高"], dataSource: "样例数据" },
  { id: "seed-6", brand: "圣农", name: "香辣鸡米花", category: "鸡米花", platform: "天猫", spec: "1kg/袋", weightKg: 1, price: 34.9, sales: 9100, reviews: 2100, rating: 4.6, isNew: true, updated: "2026-05-19", url: "", tags: ["香辣", "夜宵", "空气炸锅"], sentiment: ["辣度合适", "碎末多"], dataSource: "样例数据" },
  { id: "seed-7", brand: "大成", name: "脆皮鸡排", category: "鸡排", platform: "京东", spec: "900g/袋", weightKg: 0.9, price: 35.8, sales: 4700, reviews: 690, rating: 4.5, isNew: false, updated: "2026-05-12", url: "", tags: ["脆皮", "油炸", "早餐"], sentiment: ["脆感好", "油感明显"], dataSource: "样例数据" },
  { id: "seed-8", brand: "大成", name: "奥尔良鸡翅根", category: "翅根", platform: "抖音电商", spec: "1kg/袋", weightKg: 1, price: 45.9, sales: 3500, reviews: 420, rating: 4.6, isNew: true, updated: "2026-05-20", url: "", tags: ["奥尔良", "烧烤", "露营"], sentiment: ["入味", "个头不均"], dataSource: "样例数据" },
  { id: "seed-9", brand: "正大", name: "鸡肉洋葱圈", category: "鸡肉圈", platform: "天猫", spec: "700g/袋", weightKg: 0.7, price: 27.9, sales: 2800, reviews: 360, rating: 4.4, isNew: true, updated: "2026-05-14", url: "", tags: ["小食", "儿童", "新形态"], sentiment: ["造型有趣", "肉感弱"], dataSource: "样例数据" },
  { id: "seed-10", brand: "正大", name: "台式烤肠", category: "香肠", platform: "京东", spec: "520g/袋", weightKg: 0.52, price: 28.8, sales: 7200, reviews: 1320, rating: 4.7, isNew: false, updated: "2026-05-18", url: "", tags: ["早餐", "烧烤", "爆汁"], sentiment: ["口味稳定", "偏甜"], dataSource: "样例数据" },
  { id: "seed-11", brand: "惠发", name: "速冻鸡肉丸", category: "肉丸", platform: "公开搜索", spec: "待补充", weightKg: 0, price: 0, sales: 0, reviews: 0, rating: 0, isNew: false, updated: "2026-05-20", url: "", tags: ["自动发现候选品牌"], sentiment: [], dataSource: "扩展样例" },
  { id: "seed-12", brand: "凤祥", name: "调理鸡肉制品", category: "调理鸡肉", platform: "公开搜索", spec: "待补充", weightKg: 0, price: 0, sales: 0, reviews: 0, rating: 0, isNew: false, updated: "2026-05-20", url: "", tags: ["自动发现候选品牌"], sentiment: [], dataSource: "扩展样例" }
];

const productTerms = [
  "小酥肉", "鸡块", "鸡米花", "鸡排", "鸡柳", "鸡肉丸", "肉丸", "肉串", "烤肠", "香肠",
  "翅根", "鸡翅", "鸡胸肉", "鸡肉圈", "炸鸡", "冰冻鸡", "冷冻鸡", "速冻鸡肉", "鸡肉制品",
  "调理鸡肉", "调理肉制品", "速冻肉制品", "预制菜", "料理包", "半成品菜", "空气炸锅"
];

const knownBrandSeeds = [
  "皇家小虎", "安井", "春雪", "圣农", "大成", "正大", "惠发", "凤祥", "海欣", "千味央厨",
  "思念", "三全", "泰森", "Tyson", "CP", "温氏", "双汇", "金锣", "龙大", "得利斯", "良品铺子", "粮农星", "优形", "优选麦克斯"
];

const genericWords = new Set([
  "速冻", "调理", "肉制品", "预制菜", "旗舰店", "官方", "京东", "天猫", "淘宝", "抖音",
  "拼多多", "小酥肉", "鸡块", "鸡排", "鸡米花", "鸡柳", "肉丸", "烤肠", "香肠", "食品",
  "价格", "销量", "评论", "新品", "厂家", "批发", "品牌", "好吃", "空气", "炸锅",
  "榜单", "榜", "名单", "排名", "排行", "推荐", "热榜", "测评", "盘点", "新闻", "资讯",
  "来源", "平台", "商品", "店铺", "商城", "官方店", "旗舰", "生鲜", "食品展", "展会",
  "口碑", "行业", "公司", "集团", "有限", "股份", "电商", "直播", "视频"
]);

const brandDenyWords = new Set([
  ...genericWords,
  "良品", "铺子烤", "厨房", "餐饮", "食品有限公司", "官方旗舰店", "专营店", "品牌馆"
]);

const coreCategoryTerms = ["小酥肉", "鸡米花", "鸡块", "鸡排", "鸡柳", "冰冻鸡", "冷冻鸡", "炸鸡", "鸡肉制品", "调理肉制品", "速冻肉制品", "空气炸锅"];
const candidateProductTerms = [
  "速冻鸡肉制品", "调理鸡肉制品", "调理肉制品", "冰冻鸡", "冷冻鸡", "速冻鸡肉", "爆款炸鸡",
  "小酥肉", "鸡米花", "上校鸡块", "鸡块", "鸡排", "炸鸡排", "炸鸡", "烤肠", "鸡柳",
  "鸡肉丸", "肉丸", "肉串", "香肠", "翅根", "鸡翅", "鸡胸肉", "鸡肉圈", "鸡肉制品",
  "预制菜", "料理包", "半成品菜"
];
const newProductTerms = ["新品", "新款", "上新", "首发", "新口味", "新品上市", "新包装", "2026"];
const hotProductTerms = ["爆款", "热销", "销量", "月销", "人气", "榜单", "好评", "回购", "复购", "推荐"];
const ecommercePlatforms = new Set(["淘宝", "天猫", "京东", "抖音电商", "小红书", "拼多多", "1688"]);

const productPageSignals = ["商品", "购买", "售价", "价格", "月销", "评价", "旗舰店", "官方店", "规格", "净含量", "下单", "购物车"];
const weakContentSignals = ["做法", "菜谱", "教程", "揭秘", "新闻", "资讯", "榜单", "盘点", "加盟", "招商", "百科", "论坛", "视频", "直播", "种草", "探店"];
const sourceTypeRules = [
  { type: "商品页", terms: ["商品", "购买", "价格", "售价", "月销", "旗舰店", "官方店", "1688", "京东", "天猫", "淘宝", "拼多多"] },
  { type: "品牌官网", terms: ["官网", "品牌介绍", "企业官网", "公司简介"] },
  { type: "招商信息", terms: ["招商", "加盟", "代理", "批发", "供应", "源头工厂"] },
  { type: "视频内容", terms: ["抖音", "小红书", "B站", "视频", "直播", "种草"] },
  { type: "菜谱/做法", terms: ["做法", "菜谱", "食谱", "烹饪", "空气炸锅版"] },
  { type: "新闻文章", terms: ["新闻", "资讯", "揭秘", "报道称", "发布会", "大会", "榜单", "盘点", "百科"] }
];

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

const config = await loadConfig();
const port = Number(process.env.PORT || config.port || 8765);
const defaultHost = process.env.PORT ? "0.0.0.0" : "127.0.0.1";
const host = process.env.HOST || config.host || defaultHost;
const accessPassword = process.env.ACCESS_PASSWORD || config.accessPassword || "";

await ensureDataFiles();

if (process.argv.includes("--smoke-test")) {
  await smokeTest();
  process.exit(0);
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://${request.headers.host}`);
    if (url.pathname.startsWith("/api/")) {
      if (requiresAccess(request, url) && !isAuthorized(request)) {
        sendJson(response, 401, { ok: false, error: "需要访问密码", needPassword: true });
        return;
      }
      await handleApi(request, response, url);
      return;
    }
    await serveStatic(response, url);
  } catch (error) {
    sendJson(response, 500, { ok: false, error: error.message || "服务器错误" });
  }
});

server.listen(port, host, () => {
  const visibleHost = host === "0.0.0.0" ? "127.0.0.1" : host;
  console.log(`皇家小虎竞品雷达已启动：http://${visibleHost}:${port}`);
  if (accessPassword) console.log("已启用访问密码保护：修改/删除/转SKU/备份等操作需要密码。");
  console.log("保持这个窗口不要关闭。按 Ctrl + C 可以停止。");
});

if (Number(config.autoScanIntervalMinutes || process.env.AUTO_SCAN_INTERVAL_MINUTES || 0) > 0) {
  const minutes = Number(config.autoScanIntervalMinutes || process.env.AUTO_SCAN_INTERVAL_MINUTES);
  setInterval(() => {
    runDiscovery({ keyword: config.defaultKeyword || "速冻调理肉制品", maxResults: 10 })
      .catch(error => console.error("自动发现失败：", error.message));
  }, minutes * 60 * 1000);
}

async function loadConfig() {
  if (!existsSync(configPath)) return {};
  try {
    return JSON.parse(await readFile(configPath, "utf-8"));
  } catch {
    return {};
  }
}

async function ensureDataFiles() {
  await mkdir(dataDir, { recursive: true });
  if (!existsSync(productsPath)) {
    await writeJson(productsPath, seedProducts);
  }
  if (!existsSync(discoveriesPath)) {
    await writeJson(discoveriesPath, []);
  }
}

async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf-8"));
  } catch {
    return fallback;
  }
}

async function writeJson(path, data) {
  await writeFile(path, JSON.stringify(data, null, 2), "utf-8");
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

function requiresAccess(request, url) {
  if (!accessPassword) return false;
  if (request.method === "GET" && url.pathname === "/api/status") return false;
  if (url.pathname === "/api/backup") return true;
  return request.method !== "GET";
}

function isAuthorized(request) {
  if (!accessPassword) return true;
  const provided = request.headers["x-access-password"] || "";
  return String(provided) === String(accessPassword);
}

async function handleApi(request, response, url) {
  if (request.method === "GET" && url.pathname === "/api/status") {
    sendJson(response, 200, {
      ok: true,
      mode: "online-local",
      host,
      port,
      providers: providerStatus(),
      accessProtected: Boolean(accessPassword),
      deployMode: process.env.PORT ? "cloud" : "local",
      ecommerceData: {
        price: "需要平台授权 API 或第三方数据源",
        sales: "需要平台授权 API 或第三方数据源",
        reviews: "需要平台授权 API、授权导出或第三方数据源"
      },
      updatedAt: new Date().toISOString()
    });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/products") {
    const products = await readJson(productsPath, []);
    sendJson(response, 200, { ok: true, products: products.map(normalizeStoredProduct) });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/backup") {
    const products = await readJson(productsPath, []);
    const discoveries = await readJson(discoveriesPath, []);
    sendJson(response, 200, {
      ok: true,
      exportedAt: new Date().toISOString(),
      products,
      discoveries,
      counts: { products: products.length, discoveries: discoveries.length }
    });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/products") {
    const item = normalizeProduct(await readBody(request));
    const products = await readJson(productsPath, []);
    products.unshift(item);
    await writeJson(productsPath, products);
    sendJson(response, 200, { ok: true, product: item });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/products/update") {
    const body = await readBody(request);
    const products = await readJson(productsPath, []);
    const index = products.findIndex(item => item.id === body.id);
    if (index < 0) {
      sendJson(response, 404, { ok: false, error: "没有找到这个 SKU" });
      return;
    }
    products[index] = updateProduct(products[index], body);
    await writeJson(productsPath, products);
    sendJson(response, 200, { ok: true, product: products[index] });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/products/delete") {
    const { id } = await readBody(request);
    const products = await readJson(productsPath, []);
    const nextProducts = products.filter(item => item.id !== id);
    await writeJson(productsPath, nextProducts);
    sendJson(response, 200, { ok: true, deleted: products.length - nextProducts.length });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/products/confirm") {
    const { id } = await readBody(request);
    const products = await readJson(productsPath, []);
    const product = products.find(item => item.id === id);
    if (!product) {
      sendJson(response, 404, { ok: false, error: "没有找到这个 SKU" });
      return;
    }
    product.status = "已确认";
    product.confirmationStatus = "已确认";
    product.manuallyConfirmed = true;
    product.confirmedAt = new Date().toISOString();
    product.name = stripReviewSuffix(product.name || product.productName || "待确认商品");
    product.productName = stripReviewSuffix(product.productName || product.name || "待确认商品");
    product.brand = normalizeBrand(product.brand);
    product.updated = new Date().toISOString().slice(0, 10);
    product.tags = cleanStatusTags(product.tags);
    if (!product.tags.includes("已确认")) product.tags.unshift("已确认");
    await writeJson(productsPath, products);
    sendJson(response, 200, { ok: true, product });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/products/reset") {
    await writeJson(productsPath, seedProducts);
    sendJson(response, 200, { ok: true, products: seedProducts });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/discoveries") {
    const discoveries = await readJson(discoveriesPath, []);
    sendJson(response, 200, { ok: true, discoveries });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/discover") {
    const body = await readBody(request);
    const result = await runDiscovery({
      keyword: body.keyword || "速冻调理肉制品",
      maxResults: Number(body.maxResults || 12)
    });
    sendJson(response, 200, { ok: true, ...result });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/discover/test") {
    const body = await readBody(request);
    const result = await createTestDiscoveries(body.keyword || "速冻小酥肉");
    sendJson(response, 200, { ok: true, ...result });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/discoveries/accept") {
    const { id } = await readBody(request);
    const discoveries = await readJson(discoveriesPath, []);
    const discovery = discoveries.find(item => item.id === id);
    if (!discovery) {
      sendJson(response, 404, { ok: false, error: "没有找到这条线索" });
      return;
    }
    discovery.status = "已转SKU";
    discovery.acceptedAt = new Date().toISOString();
    const products = await readJson(productsPath, []);
    const product = discoveryToProduct(discovery);
    const exists = products.some(item =>
      (item.id && item.id === product.id)
      || (item.sourceUrl && product.sourceUrl && item.sourceUrl === product.sourceUrl)
      || (item.url && product.url && item.url === product.url)
    );
    if (!exists) {
      products.unshift(product);
    }
    await writeJson(productsPath, products);
    await writeJson(discoveriesPath, discoveries);
    sendJson(response, 200, { ok: true, product, discovery });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/discoveries/ignore") {
    const { id } = await readBody(request);
    const discoveries = await readJson(discoveriesPath, []);
    const discovery = discoveries.find(item => item.id === id);
    if (discovery) {
      discovery.status = "已忽略";
      discovery.ignoredAt = new Date().toISOString();
      await writeJson(discoveriesPath, discoveries);
    }
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/discoveries/delete") {
    const { id } = await readBody(request);
    const discoveries = await readJson(discoveriesPath, []);
    const nextDiscoveries = discoveries.filter(item => item.id !== id);
    await writeJson(discoveriesPath, nextDiscoveries);
    sendJson(response, 200, { ok: true, deleted: discoveries.length - nextDiscoveries.length });
    return;
  }

  sendJson(response, 404, { ok: false, error: "接口不存在" });
}

async function serveStatic(response, url) {
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = normalize(decodeURIComponent(requestedPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(root, safePath);
  const body = await readFile(filePath);
  response.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
  response.end(body);
}

function normalizeStoredProduct(raw) {
  return { ...raw, ...normalizeProduct(raw) };
}

function normalizeProduct(raw) {
  const now = new Date().toISOString().slice(0, 10);
  const tags = cleanStatusTags(raw.tags);
  const fromNetwork = isNetworkProduct(raw);
  const explicitlyConfirmed = Boolean(raw.manuallyConfirmed || raw.confirmedAt);
  const confirmed = fromNetwork ? explicitlyConfirmed : raw.status !== "待确认" && raw.confirmationStatus !== "待人工确认";
  const brand = normalizeBrand(raw.brand);
  const name = clean(raw.name || raw.productName) || "待确认商品";

  return {
    id: raw.id || hash(`${raw.brand}-${raw.name}-${raw.url}-${Date.now()}`),
    brand,
    name: confirmed ? stripReviewSuffix(name) : ensureReviewSuffix(name),
    productName: confirmed ? stripReviewSuffix(raw.productName || name) : stripReviewSuffix(raw.productName || name),
    category: clean(raw.category) || "待确认",
    platform: clean(raw.platform) || "待确认",
    spec: clean(raw.spec) || "待补充",
    weightKg: optionalNumber(raw.weightKg),
    price: optionalNumber(raw.price),
    sales: optionalNumber(raw.sales),
    reviews: optionalNumber(raw.reviews),
    rating: optionalNumber(raw.rating),
    isNew: Boolean(raw.isNew),
    updated: raw.updated || now,
    url: clean(raw.url),
    tags: confirmed ? ["已确认", ...cleanStatusTags(tags)] : ["待人工确认", ...cleanStatusTags(tags)],
    sentiment: splitTags(raw.sentiment),
    dataSource: raw.dataSource || "人工录入",
    status: confirmed ? "已确认" : "待确认",
    confirmationStatus: confirmed ? "已确认" : "待人工确认",
    sourceTitle: clean(raw.sourceTitle),
    sourceUrl: clean(raw.sourceUrl),
    sourceSnippet: clean(raw.sourceSnippet),
    sourceType: clean(raw.sourceType),
    recommendedAction: clean(raw.recommendedAction),
    confirmedAt: raw.confirmedAt || "",
    manuallyConfirmed: Boolean(raw.manuallyConfirmed)
  };
}

function updateProduct(current, changes) {
  const next = { ...current };
  const textFields = ["name", "brand", "platform", "spec", "category"];
  for (const field of textFields) {
    if (field in changes) next[field] = clean(changes[field]) || "待补充";
  }
  if ("brand" in changes) next.brand = normalizeBrand(changes.brand);
  if ("price" in changes) next.price = optionalNumber(changes.price);
  if ("sales" in changes) next.sales = optionalNumber(changes.sales);
  if ("reviews" in changes) next.reviews = optionalNumber(changes.reviews);
  if ("rating" in changes) next.rating = optionalNumber(changes.rating);
  if ("tags" in changes) next.tags = cleanStatusTags(changes.tags);

  const wantsConfirmed = changes.status === "已确认" || changes.confirmationStatus === "已确认" || next.manuallyConfirmed || next.confirmedAt;
  next.status = wantsConfirmed ? "已确认" : "待确认";
  next.confirmationStatus = wantsConfirmed ? "已确认" : "待人工确认";
  next.name = wantsConfirmed ? stripReviewSuffix(next.name || next.productName || "待确认商品") : ensureReviewSuffix(next.name || next.productName || "待确认商品");
  next.productName = stripReviewSuffix(next.productName || next.name || "待确认商品");
  next.updated = new Date().toISOString().slice(0, 10);
  return next;
}

function isNetworkProduct(raw) {
  return raw.dataSource === "联网发现"
    || Boolean(raw.sourceUrl || raw.sourceTitle || raw.sourceSnippet)
    || String(raw.id || "").startsWith("discovery-");
}

function normalizeBrand(value) {
  let candidate = clean(value);
  if (!candidate || candidate === "待确认" || candidate === "待补充") return "待补充";

  const known = knownBrandSeeds.find(brand => candidate.toLowerCase().includes(brand.toLowerCase()));
  if (known) return known;

  candidate = candidate
    .replace(/(官方旗舰店|品牌旗舰店|官方店|旗舰店|专营店|店铺|商城)$/g, "")
    .replace(/(食品有限公司|股份有限公司|有限公司|集团|股份|食品|公司|品牌|官方|旗舰|店)$/g, "")
    .replace(/(推荐|榜单|排行|排名|测评|盘点|新闻|资讯|揭秘|热销|爆款|新品)$/g, "")
    .trim();

  for (const term of candidateProductTerms) {
    candidate = candidate.replace(new RegExp(`${escapeRegExp(term)}$`), "").trim();
  }

  if (
    !candidate
    || candidate.length < 2
    || candidate.length > 8
    || brandDenyWords.has(candidate)
    || genericWords.has(candidate)
    || candidateProductTerms.some(term => candidate === term || candidate.includes(term))
    || /[做法教程菜谱新闻资讯揭秘榜单盘点推荐热销爆款新品商品平台来源]/.test(candidate)
  ) {
    return "待补充";
  }

  return candidate;
}

function ensureReviewSuffix(value) {
  const base = stripReviewSuffix(value || "待确认商品") || "待确认商品";
  return `${base}（待确认）`;
}

function optionalNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

async function runDiscovery({ keyword, maxResults }) {
  const queries = buildQueries(keyword);
  const allResults = [];
  const errors = [];
  let usedProvider = "none";

  for (const query of queries) {
    try {
      const { provider, results } = await searchWeb(query, Math.max(4, Math.min(maxResults, 20)));
      usedProvider = provider;
      for (const result of results) allResults.push({ ...result, query, provider });
    } catch (error) {
      errors.push(`${query}: ${error.message}`);
    }
  }

  const existing = await readJson(discoveriesPath, []);
  const existingIds = new Set(existing.map(item => item.id));
  const analyzed = dedupeDiscoveries(allResults.map(result => analyzeSearchResult(result, keyword)));
  const qualified = analyzed.filter(item => item.score >= 20);
  const discoveries = qualified.filter(item => !existingIds.has(item.id));

  const merged = [...discoveries, ...existing];
  const summary = buildDiscoverySummary(discoveries, {
    keyword,
    provider: usedProvider,
    queries,
    errors,
    scannedAt: new Date().toISOString()
  });
  await writeJson(discoveriesPath, merged);

  return {
    provider: usedProvider,
    queries,
    added: discoveries.length,
    discoveries,
    total: merged.length,
    summary,
    zeroReason: discoveries.length ? "" : buildZeroReason({ allResults, qualified, existingIds, errors, provider: usedProvider }),
    errors,
    scannedAt: summary.scannedAt
  };
}

async function createTestDiscoveries(keyword) {
  const now = new Date().toISOString();
  const samples = [
    { title: `${keyword} 测试线索：高优先级小酥肉新品`, brand: "测试品牌A", category: "小酥肉", platform: "京东", priority: "高", isLikelyNew: true, isLikelyHot: true },
    { title: `${keyword} 测试线索：空气炸锅鸡米花`, brand: "测试品牌B", category: "鸡米花", platform: "天猫", priority: "中", isLikelyNew: false, isLikelyHot: true },
    { title: `${keyword} 测试线索：调理鸡块内容种草`, brand: "测试品牌C", category: "鸡块", platform: "小红书", priority: "低", isLikelyNew: true, isLikelyHot: false }
  ].map((item, index) => ({
    id: hash(`test-${keyword}-${index}-${now}`),
    title: item.title,
    snippet: "测试数据：用于验证线索列表、筛选、加入 SKU 库和保存流程，不代表真实平台数据。",
    url: `https://example.com/test-discovery-${index + 1}`,
    brand: item.brand,
    productName: item.title,
    category: item.category,
    platform: item.platform,
    tags: ["测试数据", "联网发现", item.category],
    source: "测试数据",
    provider: "测试数据",
    query: keyword,
    score: item.priority === "高" ? 88 : item.priority === "中" ? 62 : 35,
    confidenceScore: item.priority === "高" ? 88 : item.priority === "中" ? 62 : 35,
    relevanceScore: item.priority === "低" ? 42 : 76,
    priority: item.priority,
    isLikelyNew: item.isLikelyNew,
    isLikelyHot: item.isLikelyHot,
    recommendation: "测试数据：可用于验证加入 SKU 库流程。",
    signals: ["测试数据", item.category],
    status: "待确认",
    foundAt: now,
    isTestData: true
  }));
  const existing = await readJson(discoveriesPath, []);
  const merged = [...samples, ...existing];
  await writeJson(discoveriesPath, merged);
  return {
    provider: "测试数据",
    added: samples.length,
    discoveries: samples,
    total: merged.length,
    summary: buildDiscoverySummary(samples, { keyword, provider: "测试数据", queries: ["生成测试线索"], errors: [], scannedAt: now }),
    scannedAt: now
  };
}

function buildZeroReason({ allResults, qualified, existingIds, errors, provider }) {
  if (errors.length && !allResults.length) return "外网访问失败或搜索 API 不可用，请查看启动窗口错误；也可能未配置 API Key。";
  if (!allResults.length) return provider === "DuckDuckGo Instant Answer"
    ? "免费搜索源没有返回足够结果，建议配置 Tavily/Bing/SerpAPI Key，或换更具体关键词。"
    : "搜索 API 返回为空，可以换关键词或检查 API Key 额度。";
  if (!qualified.length) return "搜索到了结果，但系统判断相关度不足，已过滤为 0 条。";
  if (qualified.every(item => existingIds.has(item.id))) return "搜索结果与已有线索重复，所以没有新增。";
  return "没有新增线索，可能是结果重复、相关度不足或搜索源返回质量较弱。";
}

function buildQueries(keyword) {
  const base = clean(keyword) || "速冻调理肉制品";
  const platforms = ["京东", "天猫", "抖音电商", "小红书"];
  const categoryQueries = [
    `${base} 品牌 新品`,
    `${base} 鸡块 小酥肉 鸡排 鸡米花`,
    `${base} 空气炸锅 速冻 鸡肉`,
    `${base} 旗舰店`
  ];
  return [...categoryQueries, ...platforms.map(platform => `${base} ${platform}`)].slice(0, 7);
}

async function searchWeb(query, maxResults) {
  if (getSecret("aliyunSearchApiKey", "ALIYUN_SEARCH_API_KEY")) {
    return aliyunSearch(query, maxResults);
  }
  if (getSecret("tavilyApiKey", "TAVILY_API_KEY")) {
    return tavilySearch(query, maxResults);
  }
  if (getSecret("bingSearchApiKey", "BING_SEARCH_API_KEY")) {
    return bingSearch(query, maxResults);
  }
  if (getSecret("serpApiKey", "SERPAPI_API_KEY")) {
    return serpApiSearch(query, maxResults);
  }
  return duckDuckGoSearch(query, maxResults);
}

async function aliyunSearch(query, maxResults) {
  const host = clean(config.aliyunSearchHost || process.env.ALIYUN_SEARCH_HOST || "https://default-j01.platform-cn-shanghai.opensearch.aliyuncs.com").replace(/\/$/, "");
  const workspace = clean(config.aliyunSearchWorkspace || process.env.ALIYUN_SEARCH_WORKSPACE || "default");
  const serviceId = clean(config.aliyunSearchServiceId || process.env.ALIYUN_SEARCH_SERVICE_ID || "ops-web-search-001");
  const url = `${host}/v3/openapi/workspaces/${encodeURIComponent(workspace)}/web-search/${encodeURIComponent(serviceId)}`;
  const response = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getSecret("aliyunSearchApiKey", "ALIYUN_SEARCH_API_KEY")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      query,
      top_k: maxResults
    })
  });
  const data = await response.json();
  const results = data.result?.search_result || data.result?.items || data.search_result || data.items || [];
  return {
    provider: "阿里云联网搜索",
    results: results.map(item => ({
      title: item.title || item.name || "",
      snippet: item.snippet || item.content || item.summary || "",
      url: item.url || item.link || "",
      source: "阿里云联网搜索"
    }))
  };
}

async function tavilySearch(query, maxResults) {
  const response = await fetchWithTimeout("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: getSecret("tavilyApiKey", "TAVILY_API_KEY"),
      query,
      search_depth: "basic",
      include_answer: false,
      include_images: false,
      max_results: maxResults
    })
  });
  const data = await response.json();
  return {
    provider: "Tavily Search API",
    results: (data.results || []).map(item => ({
      title: item.title || "",
      snippet: item.content || "",
      url: item.url || "",
      source: "Tavily"
    }))
  };
}

async function bingSearch(query, maxResults) {
  const response = await fetchWithTimeout(`https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}&mkt=zh-CN&count=${maxResults}`, {
    headers: { "Ocp-Apim-Subscription-Key": getSecret("bingSearchApiKey", "BING_SEARCH_API_KEY") }
  });
  const data = await response.json();
  return {
    provider: "Bing Web Search API",
    results: (data.webPages?.value || []).map(item => ({
      title: item.name || "",
      snippet: item.snippet || "",
      url: item.url || "",
      source: "Bing"
    }))
  };
}

async function serpApiSearch(query, maxResults) {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "zh-cn");
  url.searchParams.set("num", String(maxResults));
  url.searchParams.set("api_key", getSecret("serpApiKey", "SERPAPI_API_KEY"));
  const response = await fetchWithTimeout(url);
  const data = await response.json();
  return {
    provider: "SerpAPI",
    results: (data.organic_results || []).map(item => ({
      title: item.title || "",
      snippet: item.snippet || "",
      url: item.link || "",
      source: "SerpAPI"
    }))
  };
}

async function duckDuckGoSearch(query, maxResults) {
  const url = new URL("https://api.duckduckgo.com/");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("no_redirect", "1");
  url.searchParams.set("no_html", "1");
  url.searchParams.set("kl", "cn-zh");
  const response = await fetchWithTimeout(url);
  const data = await response.json();
  const topics = [];
  collectDuckTopics(data.RelatedTopics || [], topics);
  const results = topics.slice(0, maxResults).map(item => ({
    title: (item.Text || "").split(" - ")[0] || item.FirstURL || "搜索线索",
    snippet: item.Text || data.AbstractText || "",
    url: item.FirstURL || data.AbstractURL || "",
    source: "DuckDuckGo"
  }));
  if (data.AbstractURL && data.AbstractText) {
    results.unshift({
      title: data.Heading || query,
      snippet: data.AbstractText,
      url: data.AbstractURL,
      source: "DuckDuckGo"
    });
  }
  return { provider: "DuckDuckGo Instant Answer", results };
}

function collectDuckTopics(items, output) {
  for (const item of items) {
    if (Array.isArray(item.Topics)) collectDuckTopics(item.Topics, output);
    else if (item.FirstURL || item.Text) output.push(item);
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`联网请求失败：HTTP ${response.status}`);
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

function analyzeSearchResult(result, keyword = "") {
  const title = clean(result.title);
  const snippet = clean(result.snippet);
  const text = `${title} ${snippet}`;
  const url = clean(result.url);
  const matchedTerms = productTerms.filter(term => text.includes(term));
  const candidateProductName = extractCandidateProductName(title, snippet);
  const category = inferCategoryFromText(text, keyword, candidateProductName);
  const platform = detectPlatform(text, url);
  const brand = detectBrand(text);
  const sourceType = classifySourceType(text, url, platform);
  const matchedCoreTerms = coreCategoryTerms.filter(term => text.includes(term) || keyword.includes(term));
  const newSignals = newProductTerms.filter(term => text.includes(term));
  const hotSignals = hotProductTerms.filter(term => text.includes(term));
  const productIntentSignals = productPageSignals.filter(term => text.includes(term) || url.includes(term));
  const weakSignals = weakContentSignals.filter(term => text.includes(term));
  const keywordTerms = clean(keyword).split(/\s+/).filter(Boolean);
  const keywordHits = keywordTerms.filter(term => text.includes(term));

  const sourceTypeBoost = sourceType === "商品页" ? 18
    : sourceType === "招商信息" ? 8
    : sourceType === "视频内容" ? 6
    : sourceType === "品牌官网" ? 6
    : sourceType === "菜谱/做法" ? -18
    : sourceType === "新闻文章" ? -12
    : 0;
  const candidateBoost = candidateProductName !== "待确认商品" ? 16 : -8;
  const platformBoost = ecommercePlatforms.has(platform) ? 16 : platform !== "公开搜索" ? 8 : 0;
  const brandBoost = brand !== "待确认" ? 16 : 0;

  const relevanceScore = clamp(
    matchedCoreTerms.length * 18
      + matchedTerms.length * 8
      + keywordHits.length * 10
      + candidateBoost
      + (sourceType === "商品页" ? 10 : 0)
      - (sourceType === "菜谱/做法" ? 15 : 0),
    0,
    100
  );

  const score = clamp(
    matchedTerms.length * 9
      + matchedCoreTerms.length * 12
      + productIntentSignals.length * 5
      + brandBoost
      + platformBoost
      + sourceTypeBoost
      + candidateBoost
      + newSignals.length * 8
      + hotSignals.length * 7
      + (url ? 8 : 0)
      - weakSignals.length * 3,
    0,
    100
  );

  const priority = score >= 76 && sourceType !== "菜谱/做法"
    ? "高"
    : score >= 48
      ? "中"
      : "低";
  const isLikelyNew = newSignals.length > 0 || /new|xinpin|新品|上新/i.test(url);
  const isLikelyHot = hotSignals.length > 0 || text.includes("爆款");
  const qualityReasons = buildQualityReasons({
    candidateProductName,
    brand,
    platform,
    sourceType,
    matchedTerms,
    matchedCoreTerms,
    productIntentSignals,
    weakSignals,
    newSignals,
    hotSignals
  });
  const recommendation = buildRecommendation(priority, sourceType, candidateProductName, brand, productIntentSignals, weakSignals);
  const recommendedAction = priority === "高"
    ? "高优先级确认"
    : priority === "中"
      ? "可观察 / 需要人工判断"
      : "低相关，建议先忽略";

  const tags = [...new Set([
    "联网发现",
    sourceType,
    recommendedAction,
    ...matchedTerms,
    ...matchedCoreTerms,
    ...newSignals.map(term => `疑似新品:${term}`),
    ...hotSignals.map(term => `疑似爆款:${term}`)
  ])].filter(Boolean);

  return {
    id: hash(`${url}-${title}`),
    title,
    snippet,
    url,
    brand,
    productName: candidateProductName,
    candidateProductName,
    category,
    platform,
    sourceType,
    recommendedAction,
    qualityReasons,
    tags,
    source: result.source || result.provider || "公开搜索",
    provider: result.provider || "公开搜索",
    query: result.query || "",
    score,
    confidenceScore: score,
    relevanceScore,
    priority,
    isLikelyNew,
    isLikelyHot,
    recommendation,
    signals: [...new Set([...newSignals, ...hotSignals, ...matchedCoreTerms, ...productIntentSignals])],
    status: "待确认",
    foundAt: new Date().toISOString()
  };
}

function buildDiscoverySummary(discoveries, meta) {
  const highPriority = discoveries.filter(item => item.priority === "高");
  const likelyNew = discoveries.filter(item => item.isLikelyNew);
  const likelyHot = discoveries.filter(item => item.isLikelyHot);
  const recommended = [...discoveries]
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(item => ({
      id: item.id,
      title: item.candidateProductName || item.productName || item.title,
      brand: item.brand,
      platform: item.platform,
      category: item.category,
      sourceType: item.sourceType,
      recommendedAction: item.recommendedAction,
      priority: item.priority,
      score: item.score,
      reason: item.recommendation
    }));

  return {
    keyword: meta.keyword,
    provider: meta.provider,
    scannedAt: meta.scannedAt,
    queryCount: meta.queries.length,
    resultCount: discoveries.length,
    highPriorityCount: highPriority.length,
    likelyNewCount: likelyNew.length,
    likelyHotCount: likelyHot.length,
    topPlatforms: topCounts(discoveries, item => item.platform),
    topBrands: topCounts(discoveries.filter(item => item.brand !== "待确认"), item => item.brand),
    topCategories: topCounts(discoveries, item => item.category),
    recommended,
    notes: buildSummaryNotes(discoveries, meta.errors)
  };
}

function topCounts(items, keyFn) {
  const counts = new Map();
  for (const item of items) {
    const key = keyFn(item) || "待确认";
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
}

function buildSummaryNotes(discoveries, errors) {
  const notes = [];
  const highCount = discoveries.filter(item => item.priority === "高").length;
  const newCount = discoveries.filter(item => item.isLikelyNew).length;
  const hotCount = discoveries.filter(item => item.isLikelyHot).length;
  if (highCount) notes.push(`发现 ${highCount} 条高优先级线索，建议先人工打开来源确认。`);
  if (newCount) notes.push(`发现 ${newCount} 条疑似新品线索，适合跟进上新方向。`);
  if (hotCount) notes.push(`发现 ${hotCount} 条疑似爆款/热销线索，可作为后续销量验证对象。`);
  if (!discoveries.length) notes.push("本次没有新增有效线索，可以换更具体的关键词，或配置搜索 API Key 提升结果质量。");
  if (errors.length) notes.push(`有 ${errors.length} 个搜索请求失败，页面仍会保留成功返回的结果。`);
  return notes;
}

function inferCategoryFromText(text, keyword = "", candidateName = "") {
  const pool = `${text} ${keyword} ${candidateName}`;
  if (pool.includes("小酥肉")) return "小酥肉";
  if (pool.includes("鸡米花")) return "鸡米花";
  if (pool.includes("鸡块") || pool.includes("上校鸡块")) return "鸡块";
  if (pool.includes("鸡排") || pool.includes("炸鸡排")) return "鸡排";
  if (pool.includes("鸡柳")) return "鸡柳";
  if (pool.includes("烤肠") || pool.includes("香肠")) return "烤肠/香肠";
  if (pool.includes("鸡肉丸") || pool.includes("肉丸")) return "肉丸";
  if (pool.includes("冰冻鸡") || pool.includes("冷冻鸡") || pool.includes("速冻鸡肉") || pool.includes("鸡肉制品") || pool.includes("炸鸡") || pool.includes("鸡翅") || pool.includes("鸡胸肉")) return "鸡肉制品";
  if (pool.includes("预制菜") || pool.includes("料理包") || pool.includes("半成品菜")) return "预制菜";
  if (pool.includes("调理肉制品") || pool.includes("速冻肉制品")) return "调理肉制品";
  return "待确认";
}

function classifySourceType(text, url, platform) {
  const lower = `${text} ${url}`.toLowerCase();
  if (ecommercePlatforms.has(platform) || lower.includes("item") || lower.includes("product") || lower.includes("detail") || lower.includes("sku")) return "商品页";
  for (const rule of sourceTypeRules) {
    if (rule.terms.some(term => text.includes(term) || lower.includes(term.toLowerCase()))) return rule.type;
  }
  return "不确定";
}

function buildQualityReasons(info) {
  const reasons = [];
  if (info.candidateProductName && info.candidateProductName !== "待确认商品") reasons.push(`提取到候选商品：${info.candidateProductName}`);
  else reasons.push("未提取到明确商品名，需要人工判断");
  if (info.brand && info.brand !== "待确认") reasons.push(`识别到品牌：${info.brand}`);
  else reasons.push("品牌待补充");
  if (ecommercePlatforms.has(info.platform)) reasons.push(`来自重点平台：${info.platform}`);
  else if (info.platform && info.platform !== "公开搜索") reasons.push(`来源平台：${info.platform}`);
  if (info.sourceType) reasons.push(`来源类型：${info.sourceType}`);
  if (info.productIntentSignals.length) reasons.push(`有商品意图词：${info.productIntentSignals.slice(0, 3).join("、")}`);
  if (info.newSignals.length) reasons.push(`疑似新品：${info.newSignals.slice(0, 2).join("、")}`);
  if (info.hotSignals.length) reasons.push(`疑似爆款：${info.hotSignals.slice(0, 2).join("、")}`);
  if (info.weakSignals.length) reasons.push(`内容型信号：${info.weakSignals.slice(0, 3).join("、")}`);
  return reasons.slice(0, 6);
}

function buildRecommendation(priority, sourceType, candidateProductName, brand, productIntentSignals, weakSignals) {
  if (sourceType === "商品页" && candidateProductName !== "待确认商品") {
    return priority === "高" ? "高优先级确认：疑似商品页且商品名较明确" : "建议打开来源核实后转为 SKU";
  }
  if (sourceType === "菜谱/做法") return "低相关：更像菜谱/做法，通常不建议转为 SKU";
  if (sourceType === "新闻文章" || sourceType === "视频内容") {
    return candidateProductName !== "待确认商品"
      ? "需要人工判断：内容线索可观察，转为 SKU 前先核对是否真实商品"
      : "低相关：内容线索且商品名不明确，可先忽略";
  }
  if (brand !== "待确认" || productIntentSignals.length) return "可观察：有部分商品/品牌信号，建议打开来源二次确认";
  if (weakSignals.length) return "低相关：信息偏泛，建议先忽略";
  return "需要人工判断：信息不足，建议打开来源核对";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function detectPlatform(text, url) {
  const lower = `${text} ${url}`.toLowerCase();
  if (lower.includes("jd.com") || text.includes("京东")) return "京东";
  if (lower.includes("tmall.com") || text.includes("天猫")) return "天猫";
  if (lower.includes("taobao.com") || text.includes("淘宝")) return "淘宝";
  if (lower.includes("douyin.com") || text.includes("抖音")) return "抖音电商";
  if (lower.includes("pinduoduo.com") || lower.includes("yangkeduo.com") || text.includes("拼多多")) return "拼多多";
  if (lower.includes("xiaohongshu.com") || text.includes("小红书")) return "小红书";
  if (lower.includes("1688.com")) return "1688";
  if (lower.includes("bilibili.com") || text.includes("B站")) return "B站";
  if (lower.includes("weibo.com") || text.includes("微博")) return "微博";
  return "公开搜索";
}

function detectBrand(text) {
  const cleanText = clean(text);
  const known = knownBrandSeeds.find(brand => cleanText.toLowerCase().includes(brand.toLowerCase()));
  if (known) return normalizeBrand(known);

  const patterns = [
    /([\u4e00-\u9fa5A-Za-z]{2,10})(?:官方旗舰店|旗舰店|官方店|品牌旗舰店)/,
    /品牌[:：\s]*([\u4e00-\u9fa5A-Za-z]{2,10})/
  ];

  for (const pattern of patterns) {
    const match = cleanText.match(pattern);
    if (!match) continue;
    const candidate = normalizeBrand(match[1]);
    if (candidate !== "待补充") return candidate;
  }

  return "待确认";
}

function dedupeDiscoveries(items) {
  const map = new Map();
  for (const item of items) {
    const key = item.url || item.title;
    if (!key) continue;
    const current = map.get(key);
    if (!current || item.score > current.score) map.set(key, item);
  }
  return [...map.values()].sort((a, b) => b.score - a.score);
}

function discoveryToProduct(discovery) {
  const sourceTitle = clean(discovery.title || discovery.productName);
  const sourceUrl = clean(discovery.url);
  const sourceSnippet = clean(discovery.snippet);
  const candidateName = clean(discovery.candidateProductName) && discovery.candidateProductName !== "待确认商品"
    ? clean(discovery.candidateProductName)
    : extractCandidateProductName(sourceTitle, sourceSnippet);
  const brand = normalizeBrand(discovery.brand);
  const platform = !discovery.platform || discovery.platform === "公开搜索" || discovery.platform === "待确认" ? "公开网页" : discovery.platform;
  const now = new Date().toISOString().slice(0, 10);
  const sourceType = discovery.sourceType || classifySourceType(`${sourceTitle} ${sourceSnippet}`, sourceUrl, platform);
  const category = clean(discovery.category) && discovery.category !== "调理肉制品"
    ? clean(discovery.category)
    : inferCategoryFromText(`${sourceTitle} ${sourceSnippet}`, discovery.query, candidateName);

  return {
    id: `discovery-${discovery.id}`,
    brand,
    name: `${candidateName}（待确认）`,
    productName: candidateName,
    category: category || "待补充",
    platform,
    spec: "待补充",
    weightKg: null,
    price: null,
    sales: null,
    reviews: null,
    rating: null,
    isNew: Boolean(discovery.isLikelyNew),
    updated: now,
    url: sourceUrl,
    sourceTitle,
    sourceUrl,
    sourceSnippet,
    sourceType,
    recommendedAction: discovery.recommendedAction || "需要人工判断",
    status: "待确认",
    confirmationStatus: "待人工确认",
    tags: [...new Set([
      "待人工确认",
      "联网发现",
      sourceType,
      discovery.recommendedAction,
      category,
      candidateName,
      ...(discovery.tags || []).filter(Boolean)
    ])].filter(Boolean),
    sentiment: discovery.qualityReasons || discovery.signals || [],
    dataSource: "联网发现"
  };
}

function extractCandidateProductName(sourceTitle, sourceSnippet) {
  const text = `${sourceTitle} ${sourceSnippet}`;
  const normalized = text.replace(/\s+/g, "");
  const directRules = [
    ["爆款炸鸡", "炸鸡"],
    ["冰冻鸡", "冰冻鸡"],
    ["冷冻鸡", "冷冻鸡"],
    ["速冻鸡肉", "速冻鸡肉"],
    ["空气炸锅小酥肉", "小酥肉"],
    ["上校鸡块", "鸡块"],
    ["炸鸡排", "鸡排"]
  ];
  for (const [needle, value] of directRules) {
    if (normalized.includes(needle)) return value;
  }
  for (const term of candidateProductTerms) {
    if (normalized.includes(term)) {
      if (term === "爆款炸鸡") return "炸鸡";
      if (term === "调理鸡肉制品" || term === "速冻鸡肉制品") return "鸡肉制品";
      return term;
    }
  }
  const match = normalized.match(/(?:速冻|冷冻|冰冻)?[\u4e00-\u9fa5]{0,4}(?:鸡块|鸡米花|小酥肉|鸡排|鸡柳|炸鸡|鸡翅|鸡胸肉|鸡肉丸|肉丸|烤肠|香肠|料理包)/);
  if (match) {
    const value = match[0].replace(/^(爆款|热销|新品|推荐|品牌)/, "");
    if (value.length >= 2 && value.length <= 12) return value;
  }
  return "待确认商品";
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripReviewSuffix(value) {
  return clean(value).replace(/（待确认）$/g, "").replace(/\(待确认\)$/g, "").trim();
}

function cleanStatusTags(tags) {
  const statusTags = new Set(["待人工确认", "已人工确认", "已人工编辑", "已确认", "待确认"]);
  return [...new Set(splitTags(tags).filter(tag => !statusTags.has(tag)))];
}

function splitTags(value) {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);
  return clean(value).split(/[,，、\n]/).map(item => item.trim()).filter(Boolean);
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function truncateText(value, length) {
  const chars = Array.from(clean(value));
  return chars.length > length ? `${chars.slice(0, length).join("")}...` : chars.join("");
}

function hash(value) {
  return createHash("sha1").update(String(value)).digest("hex").slice(0, 14);
}

function getSecret(configName, envName) {
  return process.env[envName] || config[configName] || "";
}

function providerStatus() {
  return {
    aliyun: Boolean(getSecret("aliyunSearchApiKey", "ALIYUN_SEARCH_API_KEY")),
    tavily: Boolean(getSecret("tavilyApiKey", "TAVILY_API_KEY")),
    bing: Boolean(getSecret("bingSearchApiKey", "BING_SEARCH_API_KEY")),
    serpapi: Boolean(getSecret("serpApiKey", "SERPAPI_API_KEY")),
    fallbackDuckDuckGo: true
  };
}

async function smokeTest() {
  const products = await readJson(productsPath, []);
  const sample = analyzeSearchResult({
    title: "某品牌小酥肉旗舰店 速冻调理肉制品",
    snippet: "空气炸锅小酥肉、鸡块新品",
    url: "https://example.com/item"
  });
  if (!products.length) throw new Error("products.json 为空");
  if (!sample.category.includes("小酥肉")) throw new Error("发现解析失败");
  console.log(JSON.stringify({ ok: true, products: products.length, sample }, null, 2));
}
