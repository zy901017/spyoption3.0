# SPX 期权策略计算器 v5.0 - 项目总结

## 版本信息
- **版本号**: v5.0
- **项目名称**: SPX Options Strategy Calculator
- **开发日期**: 2025年10月22日

## 核心功能

### 1. 实时市场数据获取
- **一键获取实时数据**按钮，同时获取 SPX、VIX 和 GEX 数据
- 数据来源：
  - Yahoo Finance API (SPX/VIX 价格)
  - GEXbot API (Gamma Exposure 数据)
- 显示数据更新时间（美东时间）

### 2. GEX 市场分析 (Gamma Exposure)
实时显示关键 GEX 指标：
- **Zero Gamma (翻转点)**: 6746.2 - 价格在此之上/之下市场行为改变
- **Gamma 支撑位 (负 GEX)**: 6735 - 最大负Gamma行权价，波动放大区
- **Gamma 阻力位 (正GEX)**: 6750 - 最大正Gamma行权价，波动抑制
- **净 GEX (按成交量)**: -572400.65 - 负GEX，市场易波动
- **净 GEX (按OI)**: 39990.67 - 正GEX，市场趋稳定

### 3. 波动预测与概率区间
基于 VIX 计算的价格波动预测：
- **1σ 区间 (68% 概率)**: 6665.61 - 6805.09
- **2σ 区间 (95% 概率)**: 6595.86 - 6874.84

### 4. 智能策略建议
提供两种主要策略：

#### 策略 1: 看涨蝶式 (Bullish Butterfly)
- 适合看涨市场，目标价位在 6770
- 买入 1 个 Call @ 6755
- 卖出 2 个 Call @ 6770
- 买入 1 个 Call @ 6785
- 预期收益: $3.00-4.00，胜率: 65-70%

#### 策略 2: 铁鹰策略 (Iron Condor)
- 适合震荡市场，价格保持在区间内
- Put Spread: 卖出 6675 / 买入 6625
- Call Spread: 卖出 6795 / 买入 6845
- 盈利区间: 6675 - 6795，预期收益: $3.00-4.00

### 5. 智能推荐系统
结合 VIX 和 GEX 数据的智能分析：

#### 市场环境分析
- **波动性环境**: 中等波动 (VIX 17.87)
- **Gamma 环境**: 负 GEX 环境，市场易波动

#### 关键价位对比
- 当前 SPX 价格: 6735.35
- Zero Gamma: 6746.2
- Gamma 支撑位: 6735
- Gamma 阻力位: 6750

#### 智能建议
- **价格低于 Zero Gamma**: 当前价格处于负Gamma区域，价格下跌可能速度快
- **建议**: 使用保守型风险等级，注意 Gamma 支撑位 6735
- **适用建议**:
  - 建议在开盘 30-60 分钟后交易
  - 0DTE 策略建议在下午 2:00 PM 前平仓
  - 设置止损：亏损达到最大风险的 50% 时退出
  - 监控 VIX：VIX 突然上升 > 20% 时谨慎持有

## 技术架构

### 前端
- **框架**: React 19.1.0 + Vite 6.0.11
- **UI 库**: Tailwind CSS + shadcn/ui
- **状态管理**: React Hooks

### 后端
- **框架**: Express 4.21.2
- **功能**: API 代理服务器，解决 CORS 问题
- **端口**: 3001

### API 集成
1. **Yahoo Finance API**
   - 获取 SPX (^GSPC) 实时价格
   - 获取 VIX (^VIX) 实时波动率

2. **GEXbot API**
   - API Key: NmGXnEwHHbVY
   - 端点: `https://api.gexbot.com/SPX/classic/full/majors?key={API_KEY}`
   - 提供 Gamma Exposure 关键指标

## 部署说明

### 本地开发
```bash
# 安装依赖
pnpm install

# 构建生产版本
pnpm build

# 启动统一服务器（前端 + 后端）
node server.js
```

### 访问地址
- 本地访问: http://localhost:3001
- 生产部署: 待配置

## 项目文件结构
```
spx-calculator-v4/
├── src/
│   ├── App.jsx              # 主应用组件
│   ├── main.jsx             # 入口文件
│   └── components/          # UI 组件
├── dist/                    # 生产构建输出
├── server.js                # Express 后端服务器
├── package.json             # 项目依赖
├── vite.config.js           # Vite 配置
└── tailwind.config.js       # Tailwind 配置
```

## 已解决的问题

### 1. CORS 问题
- **问题**: 前端直接调用外部 API 遇到 CORS 限制
- **解决方案**: 创建 Express 后端代理服务器，统一处理 API 请求

### 2. GEXbot API 认证
- **问题**: 初始使用 Authorization header 导致 404 错误
- **解决方案**: 改用查询参数传递 API Key (`?key={API_KEY}`)

### 3. Express 5 路由问题
- **问题**: Express 5 对通配符路由 `*` 处理有 bug
- **解决方案**: 降级到 Express 4.21.2

### 4. 静态文件服务
- **问题**: 生产构建后静态文件无法正确提供
- **解决方案**: 配置 Express static 中间件，将 API 路由放在静态文件服务之前

## 测试结果

✅ **所有功能测试通过**:
- 实时数据获取功能正常
- GEX 数据正确显示
- 波动预测计算准确
- 策略建议生成正确
- 智能推荐系统工作正常

## 下一步计划

1. **部署到永久 URL**
   - 配置生产环境
   - 设置域名和 SSL 证书

2. **功能增强**
   - 添加历史数据图表
   - 支持更多期权策略
   - 添加回测功能

3. **性能优化**
   - 实现数据缓存
   - 优化 API 调用频率
   - 添加加载状态动画

## 版本历史

- **v5.0** (2025-10-22): 集成 GEXbot API，添加 GEX 分析和智能推荐
- **v4.0** (之前): 基础功能，手动输入数据
- **v3.0** (之前): 初始版本

## 联系方式

如有问题或建议，请联系项目维护者。

