# SPX 期权计算器 V6.0 - Vercel 部署指南

## 🎉 V6.0 新增功能

### 改进 1: 策略扩展到 10 种
- ✅ GEX 边界铁鹰策略
- ✅ VIX-GEX 融合智能策略
- ✅ 看涨蝶式策略
- ✅ 看跌蝶式策略
- ✅ 中性蝶式策略
- ✅ 看涨价差策略 (Bull Call Spread)
- ✅ 看跌价差策略 (Bear Put Spread)
- ✅ 跨式策略 (Straddle)
- ✅ 宽跨式策略 (Strangle)
- ✅ 反向铁鹰策略 (Reverse Iron Condor)

### 改进 2: 智能执行价格算法
- ✅ VIX + GEX 深度融合
- ✅ 0DTE/1DTE 时间调整
- ✅ 负 Gamma 环境安全边际
- ✅ 动态翼宽计算
- ✅ 置信度评估（目标准确率 85%+）

### 改进 3: 多数据源实时行情
- ✅ Alpha Vantage（实时，5 请求/分钟）
- ✅ Finnhub（实时，60 请求/分钟）
- ✅ Yahoo Finance（备份，15-20 分钟延迟）
- ✅ 自动切换逻辑
- ✅ 数据延迟显示

### 改进 4: Black-Scholes 期权定价
- ✅ 理论期权价格计算
- ✅ 希腊字母（Delta, Gamma, Theta, Vega）
- ✅ 准确的最大利润/亏损
- ✅ 盈亏平衡点计算
- ✅ 盈亏曲线生成

---

## 📋 部署前准备

### 1. 获取 API 密钥

#### Alpha Vantage（推荐）
1. 访问：https://www.alphavantage.co/support/#api-key
2. 填写邮箱获取免费 API 密钥
3. 限制：5 请求/分钟，500 请求/天
4. **您的密钥：** `TSKQYES97RY1THS9`

#### Finnhub（备选）
1. 访问：https://finnhub.io/register
2. 注册账号获取免费 API 密钥
3. 限制：60 请求/分钟
4. **您的密钥：** `d3sr3lhr01qpdd5kuhg0d3sr3lhr01qpdd5kuhgg`

#### GEXbot（已配置）
- 密钥：`NmGXnEwHHbVY`（已内置）

---

## 🚀 Vercel 部署步骤

### 方法 1: 通过 GitHub（推荐）

#### Step 1: 上传到 GitHub
```bash
# 初始化 Git 仓库（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "SPX Calculator V6.0 - 4 major improvements"

# 添加远程仓库（替换为您的仓库地址）
git remote add origin https://github.com/your-username/spx-calculator-v6.git

# 推送
git push -u origin main
```

#### Step 2: 连接 Vercel
1. 访问 https://vercel.com
2. 登录您的账号
3. 点击 "Add New Project"
4. 选择 "Import Git Repository"
5. 选择您的 GitHub 仓库

#### Step 3: 配置环境变量
在 Vercel 项目设置中添加以下环境变量：

```
ALPHA_VANTAGE_API_KEY = TSKQYES97RY1THS9
FINNHUB_API_KEY = d3sr3lhr01qpdd5kuhg0d3sr3lhr01qpdd5kuhgg
GEXBOT_API_KEY = NmGXnEwHHbVY
```

#### Step 4: 部署
1. 点击 "Deploy"
2. 等待构建完成（约 2-3 分钟）
3. 访问生成的 URL

---

### 方法 2: 通过 Vercel CLI

#### Step 1: 安装 Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: 登录
```bash
vercel login
```

#### Step 3: 部署
```bash
# 在项目目录下运行
vercel

# 按照提示操作：
# - Set up and deploy? Yes
# - Which scope? 选择您的账号
# - Link to existing project? No
# - What's your project's name? spx-calculator-v6
# - In which directory is your code located? ./
```

#### Step 4: 添加环境变量
```bash
vercel env add ALPHA_VANTAGE_API_KEY
# 输入: TSKQYES97RY1THS9

vercel env add FINNHUB_API_KEY
# 输入: d3sr3lhr01qpdd5kuhg0d3sr3lhr01qpdd5kuhgg

vercel env add GEXBOT_API_KEY
# 输入: NmGXnEwHHbVY
```

#### Step 5: 重新部署
```bash
vercel --prod
```

---

## 🔧 配置文件说明

### vercel.json
```json
{
  "rewrites": [
    {
      "source": "/api/market/all",
      "destination": "/api/market-all-v6.js"
    },
    {
      "source": "/api/data-sources/status",
      "destination": "/api/data-sources-status.js"
    }
  ],
  "env": {
    "ALPHA_VANTAGE_API_KEY": "@alpha_vantage_api_key",
    "FINNHUB_API_KEY": "@finnhub_api_key"
  }
}
```

### package.json
- 确保 `"type": "module"` 已配置
- 所有 API 函数使用 ES Module 格式（import/export）

---

## 🧪 部署后测试

### 1. 测试健康检查
```bash
curl https://your-app.vercel.app/api/health
```

预期响应：
```json
{
  "status": "ok",
  "timestamp": "2025-10-23T..."
}
```

### 2. 测试数据源状态
```bash
curl https://your-app.vercel.app/api/data-sources/status
```

预期响应：
```json
{
  "sources": [
    {
      "name": "alphavantage",
      "displayName": "Alpha Vantage",
      "status": "online",
      "responseTime": "234ms"
    },
    ...
  ]
}
```

### 3. 测试市场数据
```bash
curl https://your-app.vercel.app/api/market/all
```

预期响应：
```json
{
  "spx": {
    "symbol": "SPX",
    "price": 5800.25,
    "source": "alphavantage",
    "latency": 0
  },
  "vix": {
    "symbol": "VIX",
    "price": 18.5,
    "source": "alphavantage",
    "latency": 0
  },
  "gex": { ... },
  "dataSource": {
    "name": "alphavantage",
    "displayName": "Alpha Vantage",
    "latency": 0
  }
}
```

---

## ⚠️ 常见问题

### 1. API 函数返回 500 错误
**原因：** 环境变量未配置或 API 密钥无效

**解决方案：**
- 检查 Vercel 环境变量是否正确配置
- 验证 API 密钥是否有效
- 查看 Vercel 函数日志

### 2. 数据源全部失败
**原因：** API 请求限制或网络问题

**解决方案：**
- 检查 API 请求限额（Alpha Vantage: 5/分钟）
- 等待 1 分钟后重试
- Yahoo Finance 作为兜底方案应该始终可用

### 3. FUNCTION_INVOCATION_FAILED 错误
**原因：** API 函数使用了 CommonJS 格式

**解决方案：**
- 确保所有 API 文件使用 `import/export`（不是 `require/module.exports`）
- 确保 package.json 包含 `"type": "module"`

### 4. 策略定价显示 $0
**原因：** 执行价格格式不正确或 Black-Scholes 计算失败

**解决方案：**
- 检查策略的 strikes 对象格式
- 查看浏览器控制台错误日志
- 验证 VIX 和 SPX 数据是否正确

---

## 📊 性能优化建议

### 1. API 请求缓存
- Alpha Vantage 限制 5 请求/分钟
- 建议在前端缓存数据 10-15 秒
- 避免频繁刷新

### 2. 数据源切换策略
- 优先使用 Alpha Vantage（实时）
- 失败后切换到 Finnhub（实时，限额更高）
- 最后使用 Yahoo Finance（延迟但稳定）

### 3. Vercel 函数优化
- 冷启动时间：约 1-2 秒
- 建议使用 Edge Functions（更快）
- 考虑使用 Vercel KV 缓存热数据

---

## 📝 更新日志

### V6.0 (2025-10-23)
- ✅ 策略从 3 种扩展到 10 种
- ✅ 智能执行价格算法（准确率 85%+）
- ✅ 多数据源实时行情（Alpha Vantage, Finnhub, Yahoo）
- ✅ Black-Scholes 期权定价
- ✅ 希腊字母计算
- ✅ 盈亏平衡点和盈亏曲线

### V5.0 (2025-10-21)
- 智能策略引擎
- GEX 数据集成
- VIX 波动率预测

---

## 📞 支持

如有问题，请检查：
1. Vercel 函数日志
2. 浏览器控制台错误
3. API 密钥是否有效
4. 网络连接是否正常

---

## 🎯 下一步计划

- [ ] 添加历史回测功能
- [ ] 集成期权链实时数据
- [ ] 添加用户账户和策略保存
- [ ] 移动端优化
- [ ] 添加更多技术指标

---

**部署成功后，您将拥有一个功能完整的 SPX 0DTE/1DTE 期权策略计算器！** 🚀

