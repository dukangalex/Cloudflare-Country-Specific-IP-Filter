**English** | [简体中文](README.zh-CN.md)

<div align="center">
  <img src="https://raw.githubusercontent.com/666OS/ClashMac/refs/heads/main/assets/cat.svg" width="150" alt="ClashMac Cat Logo" style="pointer-events: none; user-select: none;">

  <h1>Cloudflare Country-Specific IP Filter</h1>

  <p>
    Filter Cloudflare preferred IPs by country/region, ready to paste into CFnew / edgetunnel.<br>
  </p>

  <p style="color: #ff4d4f; font-weight: bold; margin-bottom: 20px;">
    Non-profit project. No commercial use. Please comply with local laws and regulations; binding a custom domain is recommended.
  </p>

  <div style="margin-bottom: 20px;">
    <span style="font-weight: bold; font-size: 16px; vertical-align: middle; margin-right: 8px;">Credits:</span><a href="https://github.com/cmliu/edgetunnel" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-CM%E5%A4%A7%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="CM大佬" style="vertical-align: -3px;"></a><span style="margin: 0 5px;"></span><a href="https://github.com/byJoey/cfnew" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-Joey%E5%A4%A7%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="Joey大佬" style="vertical-align: -3px;"></a><span style="margin: 0 5px;"></span><a href="https://github.com/666OS/ClashMac" target="_blank" style="display: inline-block; text-decoration: none;"><img src="https://img.shields.io/badge/GitHub-6%E4%BD%AC-181717?style=flat-square&logo=github&logoColor=white" alt="ClashMac" style="vertical-align: -3px;"></a>
  </div>

  <img src="Image/Light.png" width="100%" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
  <br><br>
  <img src="Image/Dark.png" width="100%" style="border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">

</div>

## Features

- **Filter by region** — pick one or more countries/regions and get only their Cloudflare IPs.
- **Two ready-made styles** — CFnew style (flag + region name + superscript index) and edgetunnel style.
- **Per-region limit** — cap how many IPs each region contributes; sampling is unbiased random.
- **Base64 output** — append `base64=1` for subscription-style consumers.
- **Web UI** — region cards sorted by IP count, dark/light themes, one-click copy of API links.
- **Fast & resilient** — the upstream list (~16k lines) is fetched, parsed and cached for 5 minutes instead of on every request; if the upstream hiccups, the last good dataset is served.
- **Bole preferred pool (2.1.0)** — a seed list of preferred IPs measured on a schedule by the maintainer, available as a second source next to region filtering: switch at the top of the panel, or use `/bole`, `/bole/HKG` (filter by colo), `?api=1&source=bole&limit=15`; the seed list itself is at `/bole-seed.json`. The seed ships built in and instances periodically pull the maintainer's mirror for a newer list (validated before use, built-in fallback on failure) without sending any deployer data; set `BOLE_SEED_URL` to use your own mirror.

Data source: [zip.cm.edu.kg/all.txt](https://zip.cm.edu.kg/all.txt) (format: `IP:PORT#CC` per line). Entries without a valid two-letter region code (e.g. `#Unknown`) are skipped.

## Deployment

Single file, zero dependencies. Three ways to deploy — the Pages + GitHub way is recommended because updates then ship themselves.

### A. Cloudflare Pages + GitHub (recommended)

Connect the repository once; every later push to `main` redeploys automatically.

1. In the Cloudflare Dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**, sign in to GitHub and select this repository.
2. Fill in the build settings as follows.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | *(leave empty)* |
| Build output directory | `/` (root) |

3. Click **Save and Deploy**. The `_worker.js` in the repository root is picked up automatically (Pages advanced mode) — no build step is needed.
4. From now on, pushing to `main` triggers a new production deployment, and pull requests get their own preview deployments.
5. Optional: bind a custom domain in the Pages project under **Custom domains**.

### B. Workers console (paste)

Create a Worker in the Cloudflare Dashboard, paste the whole `_worker.js`, and deploy. Note this method does **not** follow the repository — repeat the paste after each update.

### C. Wrangler CLI

This repo ships a `wrangler.toml`:

```bash
npx wrangler deploy
```

Binding a custom domain is recommended for all methods.

## Usage

### Web UI

Open the deployed root URL, click region cards to select, then press **CFnew** or **edgetunnel** to generate the list. The **MAX** box caps IPs per region, and **API 地址** copies a reusable link.


### Path API

```
/CFnew/<regions>?limit=N&base64=1
/edgetunnel/<regions>?limit=N&base64=1
```

- `<regions>`: two-letter codes joined by `-` or `,`, e.g. `JP-US` or `JP,US`.
- `CFnew` outputs `cf_line_short` format; `edgetunnel` outputs `line` format.

Examples:

```
https://your-domain.example/CFnew/JP-US?limit=10
https://your-domain.example/edgetunnel/JP-HK-SG?limit=5&base64=1
```

### Query API

```
https://your-domain.example/?api=1&region=JP,US&format=cf_line_short&limit=10
```

| Parameter | Values | Description |
| --- | --- | --- |
| `region` | `JP,US` | Comma-separated region codes. |
| `format` | see below | Output format. |
| `limit` | `0` = unlimited | Max IPs per region. |
| `base64` | `1` / `0` | Base64-encode the output. |

| Format | Sample output |
| --- | --- |
| `line` (edgetunnel) | `1.2.3.4:443#🇯🇵 日本 1.2.3.4:443` |
| `cf_line` | `1.2.3.4:443#🇯🇵 日本¹-443` |
| `cf_line_short` | `1.2.3.4:443#🇯🇵 日本¹` |
| `cf_comma_short` | same as above, comma-separated. |

Region list endpoint: `/?get_regions=1` returns a JSON array of region codes sorted by IP count descending.

## Development

```bash
npm test   # offline unit tests (upstream is mocked), Node >= 18
```

Tests cover region parsing, limit handling, output formats, base64 round-trip and upstream-failure behaviour.

## Notes

- Open source; forks are welcome, please keep the credits link.
- The region list intentionally excludes entries that cannot be attributed to a country/region.
