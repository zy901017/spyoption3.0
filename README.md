# SPX 期权策略计算器 v5.0

基于VIX指数的波动预测与策略建议 · 支持0DTE/1DTE · 智能时间调整 · 风险等级选择 · GEX分析

## 功能特性

### 🎯 实时市场数据
- 一键获取 SPX、VIX 和 GEX 实时数据
- 数据来源：Yahoo Finance + GEXbot API
- 自动显示数据更新时间（美东时间）

### 📊 GEX 市场分析 (Gamma Exposure)
- **Zero Gamma (翻转点)**: 市场行为改变的临界点
- **Gamma 支撑位**: 负GEX区域，波动放大
- **Gamma 阻力位**: 正GEX区域，波动抑制
- **净 GEX 指标**: 市场整体Gamma暴露情况

### 📈 波动预测
- 基于 VIX 的 1σ 和 2σ 价格区间预测
- 68% 和 95% 概率区间计算
- 实时波动幅度显示

### 🎲 智能策略建议
- **看涨蝶式 (Bullish Butterfly)**: 适合看涨市场
- **铁鹰策略 (Iron Condor)**: 适合震荡市场
- 详细的行权价和预期收益说明

### 🤖 智能推荐系统
- 结合 VIX 和 GEX 的市场环境分析
- 关键价位对比和风险提示
- 实用的交易时机建议

## 快速开始

### 安装依赖
```bash
pnpm install
```

### 开发模式
```bash
# 启动后端 API 服务器
pnpm server

# 启动前端开发服务器
pnpm dev
```

### 生产部署
```bash
# 构建生产版本
pnpm build

# 启动统一服务器
node server.js

# 或使用启动脚本
./start.sh
```

## 技术栈

- **前端**: React 19 + Vite 6 + Tailwind CSS
- **后端**: Express 4 (API 代理)
- **UI 组件**: shadcn/ui
- **API**: Yahoo Finance + GEXbot

## API 端点

### 后端 API
- `GET /api/health` - 健康检查
- `GET /api/market/spx` - 获取 SPX 价格
- `GET /api/market/vix` - 获取 VIX 值
- `GET /api/market/all` - 获取所有市场数据
- `GET /api/gex/major-levels` - 获取 GEX 关键水平
- `GET /api/gex/profile` - 获取 GEX 配置文件

## 项目结构

```
spx-calculator-v4/
├── src/
│   ├── App.jsx              # 主应用组件
│   ├── main.jsx             # 入口文件
│   ├── index.css            # 全局样式
│   └── components/          # UI 组件库
│       └── ui/              # shadcn/ui 组件
├── dist/                    # 生产构建输出
├── server.js                # Express 后端服务器
├── package.json             # 项目依赖
├── vite.config.js           # Vite 配置
├── tailwind.config.js       # Tailwind 配置
├── start.sh                 # 启动脚本
├── PROJECT_SUMMARY.md       # 项目总结
└── README.md                # 本文件
```

## 使用说明

1. **获取实时数据**: 点击"一键获取实时数据"按钮
2. **查看 GEX 分析**: 自动显示 Gamma Exposure 关键指标
3. **选择参数**: 
   - 当前时间（自动检测）
   - 到期时间（0DTE 或 1DTE）
   - 风险等级（保守型/适中型/激进型）
4. **计算策略**: 点击"计算策略"按钮
5. **查看建议**: 
   - 波动预测区间
   - 策略建议（蝶式、铁鹰）
   - 智能推荐分析

## 风险等级说明

- **保守型**: 胜率 75-80%，行权价设在 0.75σ 以内
- **适中型**: 胜率 65-70%，行权价设在 0.85σ 以内
- **激进型**: 胜率 55-60%，行权价设在 1.0σ 以内

## 注意事项

⚠️ **重要提示**:
- 本工具仅供教育和参考用途
- 期权交易存在高风险，可能导致全部本金损失
- 使用本工具进行交易决策的风险由用户自行承担
- 建议在专业顾问指导下进行期权交易

## 版本历史

### v5.0 (2025-10-22)
- ✨ 集成 GEXbot API，实时获取 Gamma Exposure 数据
- ✨ 添加 GEX 市场分析功能
- ✨ 实现智能推荐系统，结合 VIX 和 GEX 分析
- 🐛 修复 CORS 问题，使用后端代理
- 🐛 修复 API 认证问题

### v4.0
- 基础功能实现
- 支持手动输入数据

### v3.0
- 初始版本

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交 Issue 或 Pull Request。

