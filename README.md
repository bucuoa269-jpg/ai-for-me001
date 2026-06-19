# AI For Me｜为我而生的 AI 时代

这是一个可直接部署到 GitHub Pages 的静态网站 MVP，已根据两份 Word 文档完成：

- 产品开发问卷：150 题
- 答题卡 / 信息表：150 条回答

## 已做的事

1. 严格按题号对齐 `Q001-Q150` 的问题与回答。
2. 将回答处理为公开脱敏版：去掉家庭经历、联系方式、个人身份线索、私密称呼和未公开商业机密。
3. 做成无需构建的静态站点：`index.html + assets + data`。
4. 内置首批机会线索、信源分级、城市地图、7 天学习路线、7 天验证计划生成器、150 题产品宪法。
5. 默认无登录、无支付、无后端，适合 GitHub Pages。

## 部署到 GitHub Pages

1. 新建一个 GitHub 仓库，比如 `ai-for-me`。
2. 把本文件夹全部文件上传到仓库根目录。
3. 打开仓库 `Settings → Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main / root`，保存。
6. 等 1-3 分钟，GitHub 会生成公开链接。

## 文件结构

```text
ai-for-me-site/
├── index.html
├── assets/
│   ├── styles.css
│   └── app.js
├── data/
│   └── app-data.js
├── docs/
│   ├── DEPLOY.md
│   ├── PRIVACY_REDACTION.md
│   └── CONTENT_SCHEMA.md
└── README.md
```

## 后续怎么更新线索

打开 `data/app-data.js`，编辑 `opportunities` 数组即可。每条线索建议保留这些字段：

- title：标题
- category：分类
- platform：平台
- score：机会分
- sourceLevel：S/A/B/C/D
- payer：付款人
- audience：适合人群
- deliverable：交付物
- action7days：7 天动作
- risk：风险
- counterEvidence：反方证据
- links：来源链接

## 注意

本站只提供信息线索和验证框架，不保证收益。所有活动、比赛、工具和平台规则，请以官方页面为准。
