# 如何上传项目到 GitHub

## 📝 准备工作

### 1. 注册 GitHub 账号
如果还没有 GitHub 账号：
- 访问 https://github.com
- 点击 "Sign up" 注册（免费）

### 2. 创建新仓库
1. 登录 GitHub
2. 点击右上角的 "+" → "New repository"
3. 填写信息：
   - **Repository name**: `spx-calculator`
   - **Description**: SPX 期权策略计算器 v5.0
   - **Public** 或 **Private**（选择 Public 可以免费使用 Vercel）
   - ✅ 不要勾选 "Add a README file"（我们已经有了）
4. 点击 "Create repository"

## 🚀 方法 1: 使用 GitHub 网页上传（最简单）

### 步骤：
1. 在新创建的仓库页面，点击 "uploading an existing file"
2. 下载我给您的 `spx-calculator-v5.0-vercel.tar.gz`
3. 解压到本地文件夹
4. 将文件夹中的**所有文件**拖拽到 GitHub 页面
5. 在底部填写提交信息：`Initial commit - v5.0`
6. 点击 "Commit changes"

**注意**：一次可能上传不了所有文件，可以分批上传：
- 第一批：`src/`, `api/`, `package.json`, `README.md`
- 第二批：其他配置文件

## 🚀 方法 2: 使用 Git 命令行（推荐）

### 前提条件：
- 安装 Git（从 https://git-scm.com 下载）

### 步骤：

```bash
# 1. 解压项目文件
tar -xzf spx-calculator-v5.0-vercel.tar.gz
cd spx-calculator-v4

# 2. 初始化 Git 仓库
git init

# 3. 添加所有文件
git add .

# 4. 提交
git commit -m "Initial commit - SPX Calculator v5.0"

# 5. 连接到 GitHub（替换成您的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/spx-calculator.git

# 6. 推送到 GitHub
git branch -M main
git push -u origin main
```

**提示**：第一次推送时，Git 会要求您登录 GitHub。

## 🚀 方法 3: 使用 GitHub Desktop（最友好）

### 步骤：
1. 下载并安装 GitHub Desktop：https://desktop.github.com
2. 登录您的 GitHub 账号
3. 点击 "File" → "Add Local Repository"
4. 选择解压后的项目文件夹
5. 如果提示 "not a git repository"，点击 "create a repository"
6. 填写信息后点击 "Create Repository"
7. 点击 "Publish repository" 上传到 GitHub

## ✅ 验证上传成功

上传完成后，访问您的 GitHub 仓库页面，应该能看到：
- ✅ `src/` 目录（前端代码）
- ✅ `api/` 目录（Vercel API 函数）
- ✅ `package.json`
- ✅ `vercel.json`
- ✅ `README.md`
- ✅ 其他配置文件

## 🎯 下一步：部署到 Vercel

上传到 GitHub 后：
1. 访问 https://vercel.com
2. 用 GitHub 账号登录
3. 点击 "Add New..." → "Project"
4. 选择 "Import Git Repository"
5. 找到您的 `spx-calculator` 仓库
6. 点击 "Import"
7. 点击 "Deploy"
8. 等待 2-3 分钟，完成！

## 🐛 常见问题

### Q1: Git 命令提示 "not found"
**解决**：需要先安装 Git
- Windows: https://git-scm.com/download/win
- Mac: `brew install git` 或从官网下载
- Linux: `sudo apt install git`

### Q2: 推送时要求输入用户名密码
**解决**：GitHub 现在使用 Personal Access Token
1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 勾选 "repo" 权限
4. 生成 token 并保存
5. 推送时，用户名填 GitHub 用户名，密码填 token

### Q3: 文件太多无法通过网页上传
**解决**：使用方法 2（Git 命令行）或方法 3（GitHub Desktop）

### Q4: 不想公开代码
**解决**：创建仓库时选择 "Private"，Vercel 仍然可以访问私有仓库

## 💡 推荐方案

**如果您是新手**：使用方法 3（GitHub Desktop）最简单
**如果熟悉命令行**：使用方法 2（Git 命令行）最快
**如果只有几个文件**：使用方法 1（网页上传）最直接

选择最适合您的方法即可！

