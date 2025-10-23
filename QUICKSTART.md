# SPX 期权计算器 V6.0 - 快速开始指南

## 🚀 5 分钟快速部署

### 步骤 1: 解压文件
```bash
# Windows: 右键解压 spx-calculator-v6.0-final.zip
# Linux/Mac:
unzip spx-calculator-v6.0-final.zip
cd spx-calculator-v5-windows
```

### 步骤 2: 安装依赖
```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

### 步骤 3: 配置环境变量
```bash
# 复制 .env.example 到 .env
cp .env.example .env

# 编辑 .env 文件，填入您的 API 密钥
# 已为您预配置：
# ALPHA_VANTAGE_API_KEY=TSKQYES97RY1THS9
# FINNHUB_API_KEY=d3sr3lhr01qpdd5kuhg0d3sr3lhr01qpdd5kuhgg
```

### 步骤 4: 本地测试
```bash
# 启动开发服务器
pnpm dev

# 访问 http://localhost:5173
```

### 步骤 5: 部署到 Vercel

#### 方法 A: 通过 GitHub（推荐）
```bash
# 1. 初始化 Git
git init
git add .
git commit -m "SPX Calculator V6.0"

# 2. 推送到 GitHub
git remote add origin https://github.com/your-username/spx-calculator-v6.git
git push -u origin main

# 3. 在 Vercel 导入项目
# 访问 https://vercel.com/new
# 选择您的 GitHub 仓库
# 添加环境变量（见下方）
# 点击 Deploy
```

#### 方法 B: 通过 Vercel CLI
```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录
vercel login

# 3. 部署
vercel

# 4. 添加环境变量
vercel env add ALPHA_VANTAGE_API_KEY
vercel env add FINNHUB_API_KEY

# 5. 生产部署
vercel --prod
```

### 环境变量配置（Vercel）
在 Vercel 项目设置中添加：
```
ALPHA_VANTAGE_API_KEY = TSKQYES97RY1THS9
FINNHUB_API_KEY = d3sr3lhr01qpdd5kuhg0d3sr3lhr01qpdd5kuhgg
GEXBOT_API_KEY = NmGXnEwHHbVY
```

---

## 📋 功能测试清单

### ✅ 测试 1: 健康检查
```bash
curl https://your-app.vercel.app/api/health
```
预期：`{"status":"ok"}`

### ✅ 测试 2: 数据源状态
```bash
curl https://your-app.vercel.app/api/data-sources/status
```
预期：显示 3 个数据源状态

### ✅ 测试 3: 市场数据
```bash
curl https://your-app.vercel.app/api/market/all
```
预期：返回 SPX、VIX、GEX 数据

### ✅ 测试 4: 前端功能
1. 访问应用首页
2. 查看市场环境分析
3. 查看 5 个推荐策略
4. 点击策略查看详情
5. 检查执行价格和定价信息

---

## 🎯 核心功能概览

### 10 种策略
1. GEX 边界铁鹰策略
2. VIX-GEX 融合智能策略
3. 看涨蝶式策略
4. 看跌蝶式策略
5. 中性蝶式策略
6. 看涨价差策略
7. 看跌价差策略
8. 跨式策略
9. 宽跨式策略
10. 反向铁鹰策略

### 智能执行价格
- VIX + GEX 深度融合
- 0DTE/1DTE 时间调整
- 动态翼宽计算
- 置信度评估（目标 85%+）

### 实时数据
- Alpha Vantage（实时，首选）
- Finnhub（实时，备选）
- Yahoo Finance（延迟，兜底）

### Black-Scholes 定价
- 理论期权价格
- 希腊字母（Delta, Gamma, Theta, Vega）
- 盈亏平衡点
- 最大利润/亏损

---

## 📚 文档索引

- **DEPLOYMENT_V6.md** - 详细部署指南
- **V6_FEATURES.md** - 完整功能说明
- **README.md** - 项目概述
- **QUICKSTART.md** - 本文档

---

## ⚠️ 常见问题

### Q1: API 返回 500 错误
**A:** 检查环境变量是否正确配置，验证 API 密钥是否有效

### Q2: 数据源全部失败
**A:** 检查 API 请求限额（Alpha Vantage: 5/分钟），等待后重试

### Q3: 策略定价显示 $0
**A:** 检查执行价格格式，查看浏览器控制台错误

### Q4: 部署后页面空白
**A:** 检查 Vercel 构建日志，确保 `pnpm build` 成功

---

## 🎓 使用建议

### 新手
1. 先在模拟账户练习
2. 从小仓位开始
3. 充分理解每种策略的风险
4. 严格执行止损

### 进阶
1. 结合 GEX 数据判断市场环境
2. 关注 Zero Gamma 位置
3. 根据置信度调整仓位
4. 提前平仓锁定利润（50% 最大利润）

### 专业
1. 监控希腊字母变化
2. 调整策略应对市场变化
3. 使用多策略组合
4. 记录交易日志分析绩效

---

## 📞 支持

如有问题：
1. 查看 Vercel 函数日志
2. 检查浏览器控制台
3. 阅读完整文档
4. 验证 API 密钥

---

## 🎯 下一步

- [ ] 完成本地测试
- [ ] 部署到 Vercel
- [ ] 验证所有功能
- [ ] 开始使用！

**祝您交易顺利！** 🚀

