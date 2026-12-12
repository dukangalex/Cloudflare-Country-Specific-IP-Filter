[English](README.md) | **简体中文**

<div align="center">
  <img src="https://raw.githubusercontent.com/666OS/ClashMac/refs/heads/main/assets/cat.svg" width="150" alt="ClashMac Cat Logo" style="pointer-events: none; user-select: none;">

  <h1>Cloudflare Country-Specific IP Filter</h1>

  <p>
    筛选指定国家/地区的 Cloudflare 优选 IP，输出可直接用于 CFnew / edgetunnel。
  </p>

  <p style="color: #ff4d4f; font-weight: bold; margin-bottom: 20px;">
    此项目完全公益性质，🚫 禁止商用，请遵守当地法律法规使用，建议绑定自定义域<br>
  </p>

  <div style="margin-bottom: 20px;">
    <span style="font-weight: bold; font-size: 16px; vertical-align: middle; margin-right: 8px;">特别鸣谢：</span><a href="https://github.com/cmliu/edgetunnel" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-CM%E5%A4%A7%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="CM大佬" style="vertical-align: -3px;"></a><span style="margin: 0 5px;"></span><a href="https://github.com/byJoey/cfnew" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-Joey%E5%A4%A7%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="Joey大佬" style="vertical-align: -3px;"></a><span style="margin: 0 5px;"></span><a href="https://github.com/666OS/ClashMac" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-6%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="ClashMac" style="vertical-align: -3px;"></a>
  </div>

  <img src="Image/Light.png" width="100%" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
  <br><br>
  <img src="Image/Dark.png" width="100%" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">

</div>

## 功能

按地区多选提取 IP。
两种现成命名风格。
单地区数量上限，随机抽样无偏。
支持 base64 输出。
网页界面，地区按 IP 数量排序，一键复制 API 地址。
上游数据缓存 5 分钟，上游抖动时自动降级用旧数据。
伯乐优选池（2.1.0）：维护方定时实测的优选 IP 种子名单，与地区筛选并存为第二优选来源——面板顶部切换，接口 `/bole`、`/bole/HKG`（按机房过滤）、`?api=1&source=bole&limit=15`，种子名单 `/bole-seed.json`。种子随包内置，实例定期从维护方镜像拉取新名单自动跟进（校验后生效，失败回落内置），不收集部署者任何数据；自建镜像可用环境变量 `BOLE_SEED_URL` 指向自己的种子地址。

数据源：[zip.cm.edu.kg/all.txt](https://zip.cm.edu.kg/all.txt)（格式：每行 `IP:PORT#CC`）。无合法地区代码的条目会被跳过。

## 部署

单文件、零依赖，共三种部署方式，推荐 Pages + GitHub，之后更新全自动。

### A. Cloudflare Pages + GitHub（推荐）

连接一次仓库，之后每次推送 `main` 自动重新部署：

   在 Cloudflare 控制台进入 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，授权 GitHub 并选中本仓库。
构建设置按下表填写：

| 设置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 框架预设 | `None` |
| 构建命令 | *（留空）* |
| 构建输出目录 | `/`（根目录） |

   点 **Save and Deploy**。根目录的 `_worker.js` 会被自动识别（Pages 高级模式），无需任何构建。
   此后推送 `main` 自动上线新版，PR 分支会生成各自的预览部署。
   可选：在 Pages 项目的 **Custom domains** 里绑定自定义域名。

### B. 控制台粘贴

在 Cloudflare 控制台新建 Worker，粘贴 `_worker.js` 全部内容后部署。注意此方式不跟随仓库更新，每次更新后要重新粘贴。

### C. Wrangler CLI

本仓库附带 `wrangler.toml`：

```bash
npx wrangler deploy
```

三种方式都建议绑定自定义域名。

## 使用

### 网页


打开部署后的根地址，点选地区卡片，再点 CFnew 或 edgetunnel 按钮生成；MAX 是单地区上限；「API 地址」可复制可复用的链接。

### 路径式接口

```
/CFnew/<regions>?limit=N&base64=1
/edgetunnel/<regions>?limit=N&base64=1
```

地区代码用 `-` 或 `,` 连接。
两种路径对应各自项目的格式。

示例：

```
https://your-domain.example/CFnew/JP-US?limit=10
https://your-domain.example/edgetunnel/JP-HK-SG?limit=5&base64=1
```

### 参数式接口

```
https://your-domain.example/?api=1&region=JP,US&format=cf_line_short&limit=10
```

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `region` | `JP,US` | 地区代码，逗号分隔 |
| `format` | 见下表 | 输出格式 |
| `limit` | `0` = unlimited | 单地区上限，0 为不限制 |
| `base64` | `1` / `0` | 是否 base64 编码 |

| 格式 | 示例 |
| --- | --- |
| `line` (edgetunnel) | `1.2.3.4:443#🇯🇵 日本 1.2.3.4:443` |
| `cf_line` | `1.2.3.4:443#🇯🇵 日本¹-443` |
| `cf_line_short` | `1.2.3.4:443#🇯🇵 日本¹` |
| `cf_comma_short` | 同上，逗号分隔 |

地区列表接口：`/?get_regions=1` 返回按 IP 数量降序的地区代码 JSON 数组。

## 开发

```bash
npm test   # offline unit tests (upstream is mocked), Node >= 18
```

测试覆盖地区解析、limit、输出格式、base64 与上游故障行为。

## 说明

已开源，支持二创，二创请保留鸣谢链接。
无法归属地区的条目不纳入筛选。
