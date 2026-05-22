# 皇家小虎竞品雷达

这是一个轻量联机版原型：前端是 `index.html`，后端是 `server.mjs`，数据保存在 `data` 文件夹。第一阶段只做公开网页搜索和搜索 API 汇总，不暴力爬淘宝、京东、抖音、小红书等受限页面。

## 启动

最简单的方式：

1. 双击 `start-radar.bat`
2. 不要关闭弹出的黑色窗口
3. 浏览器打开：

```text
http://127.0.0.1:8765
```

命令行方式：

```powershell
cd C:\Users\86186\Documents\Codex\2026-05-20\new-chat
node server.mjs
```

## 当前已实现

- SKU 库：查看、筛选、导出、手动录入竞品 SKU。
- 联网发现：输入关键词，调用搜索 API 或公开搜索兜底，生成竞品线索。
- 线索字段：标题、摘要、链接、来源平台、可能品牌、可能品类、标签、发现时间、可信度评分、状态。
- 分析判断：高/中/低优先级、疑似新品、疑似爆款、与核心品类相关度、建议动作。
- 线索操作：一键加入 SKU 库、忽略线索。
- 本次搜索汇总：平台分布、品牌分布、品类分布、推荐人工确认线索。

## API Key

复制 `config.example.json` 为 `config.local.json`，按需填写：

```json
{
  "port": 8765,
  "host": "127.0.0.1",
  "defaultKeyword": "速冻调理肉制品",
  "autoScanIntervalMinutes": 0,
  "aliyunSearchApiKey": "",
  "aliyunSearchHost": "https://default-j01.platform-cn-shanghai.opensearch.aliyuncs.com",
  "aliyunSearchWorkspace": "default",
  "aliyunSearchServiceId": "ops-web-search-001",
  "tavilyApiKey": "",
  "bingSearchApiKey": "",
  "serpApiKey": ""
}
```

没有 API Key 时，系统会使用免费公开搜索兜底，页面不会崩溃，但中文电商线索质量会弱一些。

当前搜索源读取顺序：

1. 阿里云联网搜索：`aliyunSearchApiKey` 或环境变量 `ALIYUN_SEARCH_API_KEY`
2. Tavily：`tavilyApiKey` 或环境变量 `TAVILY_API_KEY`
3. Bing Web Search：`bingSearchApiKey` 或环境变量 `BING_SEARCH_API_KEY`
4. SerpAPI：`serpApiKey` 或环境变量 `SERPAPI_API_KEY`
5. 都没配置时，使用 DuckDuckGo 免费兜底搜索

阿里云联网搜索还可以配置：

- `aliyunSearchHost` 或环境变量 `ALIYUN_SEARCH_HOST`
- `aliyunSearchWorkspace` 或环境变量 `ALIYUN_SEARCH_WORKSPACE`，默认 `default`
- `aliyunSearchServiceId` 或环境变量 `ALIYUN_SEARCH_SERVICE_ID`，默认 `ops-web-search-001`

配置文件只读取项目根目录下的 `config.local.json`，不要把真实 Key 填进 `config.example.json`。

## 测试第一阶段

1. 打开 `http://127.0.0.1:8765`
2. 确认顶部显示“后台已连接”
3. 进入“联网发现”
4. 输入关键词，例如：

```text
速冻小酥肉
```

5. 点击“开始联网发现”
6. 查看“本次搜索汇总分析”和下方线索卡片
7. 用平台、品类、优先级、状态筛选
8. 选择一条线索，点击“加入 SKU 库”
9. 回到“SKU库”，确认线索已加入

## 如果失败

请截图这几个地方给我：

- 浏览器页面顶部的“后台已连接/未连接”状态
- “联网发现”页的搜索状态提示
- 弹出的黑色启动窗口最后 10 行文字
- 浏览器地址栏，确认是 `http://127.0.0.1:8765`


## G老师补丁：线索池 / SKU 库分离

当前推荐工作流：

```text
联网发现搜索
↓
进入线索池
↓
打开来源核对
↓
点击“转为SKU”
↓
进入 SKU 库
↓
编辑商品名、品牌、平台、规格等字段
↓
点击“确认”
```

说明：

- 线索池里的内容来自公开网页搜索，不等于正式 SKU。
- 转为 SKU 后默认仍是“待人工确认”。
- 不知道的价格、月销、评论、评分不要填 0，页面会显示为 `-`。
- 错误线索可以在线索池里直接删除。
- 错误 SKU 可以在 SKU 库里删除。
- 来源标题、摘要、链接会保留，方便人工核对。


## G老师补丁：线索质量识别 v1

本版在“线索池 / 联网发现”中新增更清晰的业务判断：

- 候选商品名：从标题和摘要中提取，如冰冻鸡、炸鸡、小酥肉、鸡米花、鸡块等。
- 来源类型：尽量判断为商品页、新闻文章、视频内容、菜谱/做法、招商信息、品牌官网或不确定。
- 推荐动作：高优先级确认、可观察/需要人工判断、低相关建议忽略。
- 判断理由：显示为什么判定为高/中/低优先级，例如识别到商品名、品牌、重点平台、商品意图词，或识别到菜谱/新闻等内容型信号。
- 转为 SKU 后仍然默认是“待人工确认”，未知价格、销量、评论不会伪装成 0。

注意：搜索 API 返回的是公开网页线索，不等于平台授权数据。价格、销量、评论等字段仍需要后续接官方接口、第三方数据源或人工补充。


## G老师补丁：线索质量识别 v2

本版本重点优化“品牌 / 状态 / 展示”：

- 品牌识别更保守：不确定时显示“待补充”，避免把网页标题片段误当品牌。
- SKU 状态简化为“待人工确认 / 已确认”。
- SKU 库新增“确认状态”筛选：全部状态、待人工确认、已确认。
- 点击“确认”后，商品名里的“（待确认）”会自动去掉。
- 未确认 SKU 会提示“仍需人工核对商品名、品牌、规格和价格”。
- 未知价格、月销、评论、评分继续显示为 “-”。

## G老师线索质量识别 v2.1：品牌 / 状态修正

本补丁聚焦小修，不改变阿里云搜索、线索池、转为 SKU、编辑、删除等主流程。

### 修正内容

- 联网发现转入 SKU 后，默认保持“待人工确认”。
- 只有点击“确认”后，才会变成“已确认”。
- 点击“确认”后，会记录 `manuallyConfirmed` 和 `confirmedAt`，并自动去掉商品名里的“（待确认）”。
- 品牌识别更保守：榜单、商品、平台、来源、食品、新闻、推荐、店铺等通用词不再当作品牌。
- 已有联网发现 SKU 在没有明确人工确认记录时，会按“待人工确认”展示，避免误导。
- 未知价格、月销、评论、评分继续显示为“-”。

### 验收建议

1. 重启 `start-radar.bat`。
2. 打开 `http://127.0.0.1:8765` 并按 `Ctrl + F5`。
3. 进入 SKU 库，确认联网发现转入的商品默认显示“待人工确认”。
4. 检查“榜单”等词不再显示为品牌，应该显示“待补充”。
5. 点击某条 SKU 的“确认”，确认后商品名去掉“（待确认）”，状态变为“已确认”。
6. 刷新和重启后再次检查状态是否保存。


## G老师 v2.2：每日竞品线索摘要

本版本新增“今日竞品线索摘要”，在“线索池 / 联网发现”页面顶部展示：

- 最新日期新增线索数量
- 高优先级线索数量
- 建议优先确认数量
- 重点平台、重点品类、候选商品分布
- 最值得关注的 Top 10 线索
- 每条线索的推荐动作、来源类型和判断理由

使用建议：

1. 先用阿里云联网搜索获取线索。
2. 进入“线索池 / 联网发现”，先看“今日竞品线索摘要”。
3. 优先处理“商品页 + 高优先级 + 候选商品明确”的线索。
4. 对靠谱线索点击“转为SKU”，再去 SKU 库编辑并确认。
5. 对明显无关线索点击“忽略”或“删除线索”。

注意：摘要只是辅助排序，不代表机器已经完成最终判断。正式 SKU 仍需要人工核对商品名、品牌、规格、价格和来源链接。


## G老师 V3.0 上线准备补丁

这一版是“上线演示版”准备，不改变原来的本地使用方式。

### 本地启动

继续双击：

```text
start-radar.bat
```

或者：

```powershell
node server.mjs
```

### 云端启动

已新增：

```text
package.json
render.yaml
```

云平台可以使用：

```text
Build Command: npm install
Start Command: npm start
```

`server.mjs` 已支持云平台常见的 `PORT` 环境变量。检测到 `PORT` 时，默认监听 `0.0.0.0`，本地仍默认使用 `127.0.0.1`。

### 线上环境变量

线上不要上传 `config.local.json`，请在平台环境变量里配置：

```text
ALIYUN_SEARCH_API_KEY=你的阿里云 API Key
ALIYUN_SEARCH_HOST=https://default-fts8.platform-cn-shanghai.opensearch.aliyuncs.com
ALIYUN_SEARCH_WORKSPACE=default
ALIYUN_SEARCH_SERVICE_ID=ops-web-search-001
ACCESS_PASSWORD=你自己设置的访问密码
```

`ACCESS_PASSWORD` 用于基础保护。设置后，搜索、转 SKU、编辑、删除、确认、重置、完整 JSON 备份等写操作会要求输入密码，避免别人随便改你的数据。

### 备份数据

页面顶部新增：

```text
备份 JSON
```

它会导出：

```text
products
discoveries
exportedAt
counts
```

上线演示阶段建议经常备份，因为 Render/Railway 这类免费 Web Service 的本地文件系统不适合作为长期数据库。V3.0 只是演示上线版，正式多人长期使用时要进入 V4：数据库版。

### 重要提醒

- 不要上传 `config.local.json`
- 不要把真实 Key 写进 `config.example.json`
- 线上请用环境变量
- 访问密码只是基础保护，不等于正式账号系统
- 正式商用前需要做数据库、账号权限、数据备份和部署运维

