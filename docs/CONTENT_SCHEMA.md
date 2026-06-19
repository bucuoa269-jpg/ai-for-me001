# 内容数据结构

核心数据在 `data/app-data.js` 中。

## opportunities

每条线索应该至少包含：

```js
{
  id: 'lead-example',
  title: '机会标题',
  category: '分类',
  platform: '平台',
  city: '城市',
  stage: '阶段',
  score: 80,
  sourceLevel: 'A',
  freshness: '时效',
  difficulty: '难度',
  cost: '启动成本',
  payer: '付款人',
  audience: '适合人群',
  deliverable: '交付物',
  description: '机会描述',
  action7days: ['动作 1', '动作 2'],
  risk: '风险',
  counterEvidence: '反方证据',
  links: [{ label: '来源', url: 'https://example.com' }]
}
```

## constitution

由问卷与答题卡自动生成，保留：

- id：题号
- sectionCode：模块字母
- sectionTitle：模块名
- question：原问题
- choices：原选项
- publicAnswer：公开脱敏版回答
- rawLength：原回答字符长度
- tags：语义标签
