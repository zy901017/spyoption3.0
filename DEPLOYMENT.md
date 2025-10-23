# SPX 期权策略计算器 v5.0 - 部署信息

## 当前部署状态

✅ **应用已成功部署并运行**

### 访问地址
- **临时访问地址**: https://3001-i4erg201r3xi0emzfl1ty-89d6a9ae.manusvm.computer
- **本地访问**: http://localhost:3001

### 服务器状态
- **状态**: 运行中
- **端口**: 3001
- **进程**: Node.js Express 服务器

## 功能验证

✅ **已测试并验证的功能**:

1. **实时数据获取**
   - SPX 价格: 6735.35
   - VIX 值: 17.87
   - GEX 数据: 正常获取
   - 数据更新时间: 2025/10/21 22:15:57 (美东时间)

2. **GEX 市场分析**
   - Zero Gamma: 6746.2
   - Gamma 支撑位: 6735
   - Gamma 阻力位: 6750
   - 净 GEX (成交量): -572400.65
   - 净 GEX (OI): 39990.67

3. **波动预测**
   - 1σ 区间: 6665.61 - 6805.09
   - 2σ 区间: 6595.86 - 6874.84

4. **策略建议**
   - 看涨蝶式策略: 正常显示
   - 铁鹰策略: 正常显示

5. **智能推荐**
   - 市场环境分析: 正常
   - 关键价位对比: 正常
   - 智能建议: 正常

## 部署架构

### 前端
- **框架**: React 19.1.0
- **构建工具**: Vite 6.0.11
- **UI**: Tailwind CSS + shadcn/ui
- **构建输出**: `/dist` 目录

### 后端
- **框架**: Express 4.21.2
- **功能**: API 代理服务器
- **静态文件**: 提供 `/dist` 目录内容

### API 集成
1. **Yahoo Finance API**
   - SPX: ^GSPC
   - VIX: ^VIX

2. **GEXbot API**
   - 端点: https://api.gexbot.com
   - 认证: Query 参数 `?key={API_KEY}`

## 启动和停止

### 启动服务器
```bash
# 方法 1: 使用启动脚本
cd /home/ubuntu/spx-calculator-v4
./start.sh

# 方法 2: 直接启动
cd /home/ubuntu/spx-calculator-v4
node server.js

# 方法 3: 后台运行
cd /home/ubuntu/spx-calculator-v4
node server.js > server.log 2>&1 &
```

### 停止服务器
```bash
# 查找进程
lsof -i :3001

# 杀死进程
kill -9 <PID>
```

### 重启服务器
```bash
# 停止旧进程
lsof -i :3001 | grep LISTEN | awk '{print $2}' | xargs kill -9

# 启动新进程
cd /home/ubuntu/spx-calculator-v4
node server.js > server.log 2>&1 &
```

## 监控和日志

### 查看服务器日志
```bash
# 查看实时日志
tail -f /home/ubuntu/spx-calculator-v4/server.log

# 查看最近日志
tail -100 /home/ubuntu/spx-calculator-v4/server.log
```

### 检查服务器状态
```bash
# 检查端口占用
lsof -i :3001

# 测试 API 健康
curl http://localhost:3001/api/health

# 测试市场数据
curl http://localhost:3001/api/market/all
```

## 性能优化建议

### 1. 数据缓存
- 实现 Redis 缓存，减少 API 调用
- 缓存 GEX 数据 5-10 分钟
- 缓存 SPX/VIX 数据 1-2 分钟

### 2. 负载均衡
- 使用 Nginx 作为反向代理
- 配置 SSL/TLS 证书
- 启用 gzip 压缩

### 3. 进程管理
- 使用 PM2 管理 Node.js 进程
- 配置自动重启和日志轮转
- 监控内存和 CPU 使用

## 安全建议

### 1. API Key 管理
- 将 API Key 移到环境变量
- 使用 `.env` 文件管理敏感信息
- 不要将 API Key 提交到版本控制

### 2. CORS 配置
- 限制允许的来源域名
- 配置适当的 CORS 头

### 3. 速率限制
- 实现 API 速率限制
- 防止滥用和 DDoS 攻击

## 故障排除

### 问题 1: 端口被占用
```bash
# 查找占用端口的进程
lsof -i :3001

# 杀死进程
kill -9 <PID>
```

### 问题 2: API 返回 404
- 检查 GEXbot API Key 是否正确
- 确认 API 端点 URL 正确
- 查看服务器日志获取详细错误

### 问题 3: 静态文件无法加载
- 确认 `dist` 目录存在
- 重新构建: `pnpm build`
- 检查 Express static 中间件配置

### 问题 4: CORS 错误
- 确认后端服务器正在运行
- 检查 CORS 中间件配置
- 验证前端 API 调用路径

## 生产环境部署

### 推荐配置
1. **Web 服务器**: Nginx
2. **进程管理**: PM2
3. **域名**: 配置自定义域名
4. **SSL**: 使用 Let's Encrypt
5. **监控**: 配置应用监控和告警

### 环境变量
```bash
NODE_ENV=production
PORT=3001
GEXBOT_API_KEY=your_api_key_here
```

### PM2 配置示例
```json
{
  "name": "spx-calculator",
  "script": "server.js",
  "instances": 2,
  "exec_mode": "cluster",
  "env": {
    "NODE_ENV": "production",
    "PORT": 3001
  }
}
```

## 备份和恢复

### 备份
```bash
# 备份整个项目
tar -czf spx-calculator-backup-$(date +%Y%m%d).tar.gz /home/ubuntu/spx-calculator-v4

# 仅备份源代码
tar -czf spx-calculator-src-$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=dist \
  /home/ubuntu/spx-calculator-v4
```

### 恢复
```bash
# 解压备份
tar -xzf spx-calculator-backup-YYYYMMDD.tar.gz

# 安装依赖
cd /home/ubuntu/spx-calculator-v4
pnpm install

# 构建并启动
pnpm build
node server.js
```

## 更新日志

### 2025-10-22
- ✅ 初始部署完成
- ✅ 所有功能测试通过
- ✅ 临时访问地址已生成
- ⏳ 待配置永久域名

## 下一步计划

1. **配置永久域名**
   - 申请域名
   - 配置 DNS
   - 设置 SSL 证书

2. **性能优化**
   - 实现数据缓存
   - 配置 CDN
   - 优化资源加载

3. **监控和告警**
   - 配置应用监控
   - 设置错误告警
   - 实现日志分析

4. **功能增强**
   - 添加用户反馈功能
   - 实现数据可视化
   - 支持更多策略类型

