# Vercel 部署指南

## 🚀 快速部署步骤（5分钟）

### 方法 1: 通过 Vercel 网站部署（推荐）

1. **准备项目文件**
   - 下载项目压缩包：`spx-calculator-v5.0.tar.gz`
   - 解压到本地

2. **访问 Vercel**
   - 打开 https://vercel.com
   - 用 GitHub、GitLab 或 Email 登录（免费）

3. **导入项目**
   - 点击 "Add New..." → "Project"
   - 选择 "Import Git Repository" 或直接拖拽项目文件夹
   - 如果使用 Git，先将项目推送到 GitHub

4. **配置项目**
   - **Framework Preset**: Vite
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist`
   - **Install Command**: `pnpm install`
   
5. **部署**
   - 点击 "Deploy"
   - 等待 2-3 分钟
   - 完成！您会得到一个 `.vercel.app` 域名

### 方法 2: 使用 Vercel CLI（命令行）

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 进入项目目录
cd spx-calculator-v4

# 3. 登录 Vercel
vercel login

# 4. 部署
vercel

# 5. 生产部署
vercel --prod
```

## 📁 项目结构说明

```
spx-calculator-v4/
├── api/                      # Vercel Serverless Functions
│   ├── health.js            # 健康检查
│   ├── market-all.js        # 获取所有市场数据
│   ├── market-spx.js        # 获取 SPX 价格
│   ├── market-vix.js        # 获取 VIX 价格
│   └── gex-major-levels.js  # 获取 GEX 数据
├── src/                     # 前端源代码
├── dist/                    # 构建输出（自动生成）
├── vercel.json              # Vercel 配置文件
└── package.json             # 项目依赖
```

## ⚙️ Vercel 配置说明

### vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    }
  ],
  "routes": [
    { "src": "/api/health", "dest": "/api/health.js" },
    { "src": "/api/market/all", "dest": "/api/market-all.js" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### API 路由映射
- `/api/health` → `api/health.js`
- `/api/market/spx` → `api/market-spx.js`
- `/api/market/vix` → `api/market-vix.js`
- `/api/market/all` → `api/market-all.js`
- `/api/gex/major-levels` → `api/gex-major-levels.js`

## 🔧 环境变量（可选）

如果需要隐藏 API Key，可以在 Vercel 项目设置中添加环境变量：

1. 进入项目设置 → Environment Variables
2. 添加：
   - `GEXBOT_API_KEY` = `NmGXnEwHHbVY`

然后修改 API 文件使用环境变量：
```javascript
const GEXBOT_API_KEY = process.env.GEXBOT_API_KEY || 'NmGXnEwHHbVY';
```

## 🌐 自定义域名（可选）

部署后，Vercel 会给您一个 `.vercel.app` 域名。如果想使用自己的域名：

1. 进入项目设置 → Domains
2. 添加您的域名
3. 按照提示配置 DNS 记录

## ✅ 部署后验证

部署完成后，访问您的 Vercel 域名，测试以下功能：

1. **主页加载**: https://your-app.vercel.app
2. **API 健康检查**: https://your-app.vercel.app/api/health
3. **市场数据**: https://your-app.vercel.app/api/market/all
4. **一键获取数据**: 点击页面上的按钮测试

## 🐛 常见问题

### 问题 1: 构建失败
- 确保 `package.json` 中有 `build` 脚本
- 检查 Node.js 版本（需要 18+）

### 问题 2: API 返回 404
- 确认 `api/` 目录中的文件存在
- 检查 `vercel.json` 路由配置

### 问题 3: CORS 错误
- Vercel Functions 默认支持 CORS
- 如果需要，在函数中添加 CORS 头：
```javascript
res.setHeader('Access-Control-Allow-Origin', '*');
```

## 📊 Vercel 免费额度

- **带宽**: 100 GB/月
- **函数调用**: 100 GB-小时/月
- **构建时间**: 100 小时/月
- **域名**: 无限
- **团队成员**: 无限

对于个人项目完全够用！

## 🔄 自动部署

如果使用 Git 仓库：
1. 每次推送到主分支，Vercel 会自动部署
2. Pull Request 会创建预览部署
3. 可以在 Vercel 仪表板查看部署历史

## 📝 部署清单

- [x] 创建 `vercel.json` 配置文件
- [x] 创建 `api/` 目录和所有 API 函数
- [x] 确保 `package.json` 有正确的构建脚本
- [x] 测试本地构建：`pnpm build`
- [ ] 注册 Vercel 账号
- [ ] 导入项目到 Vercel
- [ ] 点击部署
- [ ] 测试部署的应用

## 🎉 完成！

部署成功后，您将获得：
- ✅ 永久的 HTTPS 域名
- ✅ 全球 CDN 加速
- ✅ 自动 SSL 证书
- ✅ 零配置部署
- ✅ 免费托管

享受您的 SPX 期权策略计算器吧！🚀

