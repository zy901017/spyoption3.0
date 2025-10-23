#!/bin/bash
# SPX Calculator v5.0 启动脚本

echo "Starting SPX Options Strategy Calculator v5.0..."

# 检查依赖
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    exit 1
fi

# 检查 dist 目录
if [ ! -d "dist" ]; then
    echo "Building production version..."
    pnpm build
fi

# 启动服务器
echo "Starting server on port 3001..."
node server.js

