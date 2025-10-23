# Vercel 部署故障排除

## 🐛 问题：页面空白，JavaScript 模块加载失败

### 错误信息：
```
Failed to load module script: Expected a JavaScript module script 
but the server responded with a MIME type of "text/html"
```

## ✅ 解决方案

### 方案 1: 检查 Vercel 构建设置

1. **登录 Vercel 控制台**
   - 访问 https://vercel.com
   - 进入您的项目：spx-mu

2. **检查构建设置**
   - 点击项目 → Settings → General
   - 找到 "Build & Development Settings"
   - 确认以下设置：

   ```
   Framework Preset: Vite
   Build Command: pnpm build
   Output Directory: dist
   Install Command: pnpm install
   ```

3. **如果设置不对，修改后重新部署**
   - 点击 Deployments
   - 点击最新的部署旁边的 "..." 
   - 选择 "Redeploy"

### 方案 2: 检查 package.json

确保 `package.json` 中有正确的构建脚本：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### 方案 3: 检查 vercel.json

确保 `vercel.json` 配置正确：

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/health",
      "dest": "/api/health.js"
    },
    {
      "src": "/api/market/all",
      "dest": "/api/market-all.js"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

### 方案 4: 查看构建日志

1. 在 Vercel 项目页面，点击 "Deployments"
2. 点击最新的部署
3. 查看 "Build Logs"
4. 检查是否有错误信息

常见错误：
- ❌ `pnpm: command not found` → 改用 `npm run build`
- ❌ `dist directory not found` → 检查构建是否成功
- ❌ `Module not found` → 检查依赖是否安装

### 方案 5: 简化 vercel.json（推荐）

有时候过于复杂的配置会导致问题。尝试使用简化版本：

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## 🔧 快速修复步骤

### 步骤 1: 更新 vercel.json

将 `vercel.json` 替换为以下内容：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 步骤 2: 确保 package.json 正确

```json
{
  "name": "spx-calculator",
  "version": "5.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "axios": "^1.7.9"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.11",
    "tailwindcss": "^3.4.17"
  }
}
```

### 步骤 3: 重新部署

1. 更新 GitHub 仓库中的文件
2. Vercel 会自动重新部署
3. 或者在 Vercel 控制台手动触发重新部署

## 🎯 终极解决方案

如果以上方案都不行，尝试完全重新部署：

### 方法 A: 从 Vercel 删除项目重新导入

1. 在 Vercel 删除当前项目
2. 重新导入 GitHub 仓库
3. 让 Vercel 自动检测配置
4. 不要手动修改任何设置
5. 直接部署

### 方法 B: 使用 Vercel CLI

```bash
# 安装 Vercel CLI
npm install -g vercel

# 进入项目目录
cd spx-calculator-v4

# 登录
vercel login

# 部署
vercel --prod
```

## 📊 检查清单

部署前确认：
- [ ] `package.json` 存在且有 `build` 脚本
- [ ] `vite.config.js` 配置正确
- [ ] `dist/` 目录在 `.gitignore` 中（不要提交构建文件）
- [ ] 所有依赖都在 `package.json` 中
- [ ] `api/` 目录中的函数使用 ES6 模块语法
- [ ] `vercel.json` 配置正确

## 🆘 如果还是不行

请提供以下信息：
1. Vercel 构建日志的完整内容
2. `package.json` 的内容
3. `vercel.json` 的内容
4. 部署方式（GitHub 还是直接上传）

我可以根据这些信息提供更具体的解决方案！

