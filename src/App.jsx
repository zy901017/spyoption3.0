import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Switch } from '@/components/ui/switch.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Calculator, TrendingUp, Target, AlertCircle, Download, Shield, Activity, Zap } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import './App.css'
import { analyzeMarketEnvironment, generateSmartStrategy, generateMarketInsights } from './smartStrategy.js'

function App() {
  const [spxPrice, setSpxPrice] = useState('')
  const [vixValue, setVixValue] = useState('')
  const [is1DTE, setIs1DTE] = useState(false)
  const [currentTime, setCurrentTime] = useState('10:30')
  const [riskLevel, setRiskLevel] = useState('')
  const [results, setResults] = useState(null)
  const [gexData, setGexData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dataTimestamp, setDataTimestamp] = useState(null)
  const [error, setError] = useState(null)
  const [smartStrategies, setSmartStrategies] = useState(null)
  const [marketInsights, setMarketInsights] = useState(null)

  // 时间选项和对应的剩余小时数
  const timeOptions = [
    { value: '9:45', label: '9:45 AM', hours: 6.25 },
    { value: '10:00', label: '10:00 AM', hours: 6.0 },
    { value: '10:30', label: '10:30 AM', hours: 5.5 },
    { value: '11:00', label: '11:00 AM', hours: 5.0 },
    { value: '11:30', label: '11:30 AM', hours: 4.5 },
    { value: '12:00', label: '12:00 PM', hours: 4.0 },
    { value: '12:30', label: '12:30 PM', hours: 3.5 },
    { value: '13:00', label: '1:00 PM', hours: 3.0 },
    { value: '13:30', label: '1:30 PM', hours: 2.5 },
    { value: '14:00', label: '2:00 PM', hours: 2.0 },
    { value: '14:30', label: '2:30 PM', hours: 1.5 },
    { value: '15:00', label: '3:00 PM', hours: 1.0 },
  ]

  // 风险等级配置
  const riskLevels = {
    conservative: {
      name: '保守型',
      factor: 1.0,
      wingWidth0DTE: 20,
      wingWidth1DTE: 30,
      winRate: '75-80%',
      premium: '$1.50-2.00',
      description: '最安全，行权价设在1σ边界外，胜率高但利润低'
    },
    moderate: {
      name: '适中型',
      factor: 0.85,
      wingWidth0DTE: 15,
      wingWidth1DTE: 20,
      winRate: '65-70%',
      premium: '$3.00-4.00',
      description: '平衡风险与收益，行权价设在0.85σ边界，推荐选择'
    },
    aggressive: {
      name: '激进型',
      factor: 0.7,
      wingWidth0DTE: 10,
      wingWidth1DTE: 15,
      winRate: '55-60%',
      premium: '$4.50-6.00',
      description: '高风险高收益，行权价设在0.7σ边界，需要经验'
    }
  }

  // 获取实时数据（包含 GEX 数据）
  const fetchRealTimeData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // 调用后端 API 获取所有数据
      const response = await fetch('/api/market/all')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '获取数据失败')
      }

      // 更新 SPX 价格
      if (data.spx) {
        setSpxPrice(data.spx.price.toFixed(2))
      }

      // 更新 VIX 价格
      if (data.vix) {
        setVixValue(data.vix.price.toFixed(2))
      }

      // 保存 GEX 数据
      if (data.gex) {
        setGexData(data.gex)
      }

      // 记录时间戳
      setDataTimestamp(new Date(data.timestamp).toLocaleString('zh-CN', { 
        timeZone: 'America/New_York',
        hour12: false 
      }))

      // 如果有错误，显示警告
      if (data.errors && data.errors.length > 0) {
        const errorMsg = data.errors.map(e => `${e.source}: ${e.error}`).join('; ')
        setError(`部分数据获取失败: ${errorMsg}`)
      }

    } catch (err) {
      console.error('获取数据失败:', err)
      setError(err.message || '获取实时数据失败，请检查网络连接或手动输入数据')
    } finally {
      setLoading(false)
    }
  }

  // 核心计算逻辑
  const calculateStrategy = () => {
    const spx = parseFloat(spxPrice)
    const vix = parseFloat(vixValue)

    if (isNaN(spx) || isNaN(vix) || spx <= 0 || vix <= 0) {
      alert('请输入有效的SPX价格和VIX指数值')
      return
    }

    if (!riskLevel) {
      alert('请选择风险等级')
      return
    }

    // 年交易日数
    const tradingDaysPerYear = 252
    
    // 获取当前选择的时间对应的剩余小时数
    const selectedTime = timeOptions.find(t => t.value === currentTime)
    const remainingHours = selectedTime ? selectedTime.hours : 5.5
    
    // 计算时间调整因子
    const fullDayHours = 6.5
    const timeAdjustmentFactor = Math.sqrt(remainingHours / fullDayHours)
    
    // 计算日化波动率
    const dailyVolatility = (vix / 100) / Math.sqrt(tradingDaysPerYear)
    
    // 计算基准波动点数（全天）
    const fullDaySigmaMove = spx * dailyVolatility
    
    // 应用时间调整
    const timeAdjustedSigmaMove = fullDaySigmaMove * timeAdjustmentFactor
    
    // 1DTE调整因子
    let dteFactor = 1.0
    let finalSigmaMove = timeAdjustedSigmaMove
    
    if (is1DTE) {
      // 1DTE需要考虑今天剩余时间+明天全天
      const totalHours = remainingHours + fullDayHours
      dteFactor = Math.sqrt(totalHours / fullDayHours)
      finalSigmaMove = fullDaySigmaMove * dteFactor
    }
    
    // 获取风险等级配置
    const riskConfig = riskLevels[riskLevel]
    const riskFactor = riskConfig.factor
    
    const oneSigmaMove = finalSigmaMove
    const twoSigmaMove = oneSigmaMove * 2
    
    // 应用风险因子调整的波动
    const adjustedSigmaMove = oneSigmaMove * riskFactor
    
    // 1σ 区间 (68%概率)
    const oneSigmaLower = spx - oneSigmaMove
    const oneSigmaUpper = spx + oneSigmaMove
    
    // 2σ 区间 (95%概率)
    const twoSigmaLower = spx - twoSigmaMove
    const twoSigmaUpper = spx + twoSigmaMove
    
    // 铁鹰策略建议（根据风险等级调整）
    const ironCondor = {
      putSellStrike: Math.round((spx - adjustedSigmaMove) / 5) * 5,
      putBuyStrike: Math.round((spx - adjustedSigmaMove - 50) / 5) * 5,
      callSellStrike: Math.round((spx + adjustedSigmaMove) / 5) * 5,
      callBuyStrike: Math.round((spx + adjustedSigmaMove + 50) / 5) * 5,
    }
    
    // 蝶式策略建议（根据风险等级调整翅膀宽度）
    const wingWidth = is1DTE ? riskConfig.wingWidth1DTE : riskConfig.wingWidth0DTE
    const butterfly = {
      centerStrike: Math.round(spx / 5) * 5,
      bullishCenterStrike: Math.round((spx + adjustedSigmaMove * 0.6) / 5) * 5,
      lowerWing: Math.round((spx - wingWidth) / 5) * 5,
      upperWing: Math.round((spx + wingWidth) / 5) * 5,
      bullishLowerWing: Math.round((spx + adjustedSigmaMove * 0.6 - wingWidth) / 5) * 5,
      bullishUpperWing: Math.round((spx + adjustedSigmaMove * 0.6 + wingWidth) / 5) * 5,
    }

    const resultsData = {
      spx,
      vix,
      is1DTE,
      riskLevel,
      riskConfig,
      currentTime: selectedTime.label,
      remainingHours: remainingHours.toFixed(1),
      timeAdjustmentFactor: timeAdjustmentFactor.toFixed(2),
      dteFactor: dteFactor.toFixed(2),
      fullDaySigmaMove: fullDaySigmaMove.toFixed(2),
      oneSigmaMove: oneSigmaMove.toFixed(2),
      adjustedSigmaMove: adjustedSigmaMove.toFixed(2),
      twoSigmaMove: twoSigmaMove.toFixed(2),
      oneSigmaLower: oneSigmaLower.toFixed(2),
      oneSigmaUpper: oneSigmaUpper.toFixed(2),
      twoSigmaLower: twoSigmaLower.toFixed(2),
      twoSigmaUpper: twoSigmaUpper.toFixed(2),
      ironCondor,
      butterfly,
      wingWidth,
    }
    
    setResults(resultsData)
    
    // 如果有 GEX 数据，生成智能策略
    if (gexData) {
      const analysis = analyzeMarketEnvironment(spx, vix, gexData, resultsData)
      const strategies = generateSmartStrategy(spx, vix, gexData, resultsData, analysis)
      const insights = generateMarketInsights(analysis)
      
      setSmartStrategies(strategies)
      setMarketInsights(insights)
    }
  }

  const handleReset = () => {
    setSpxPrice('')
    setVixValue('')
    setCurrentTime('10:30')
    setRiskLevel('')
    setResults(null)
    setGexData(null)
    setDataTimestamp(null)
    setError(null)
    setSmartStrategies(null)
    setMarketInsights(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* 标题区域 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Calculator className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
              SPX 期权策略计算器
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            基于VIX指数的波动预测与策略建议 · 支持0DTE/1DTE · 智能时间调整 · 风险等级选择 · GEX分析
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
            v5.0 - 集成 GEXbot API，提供 Gamma 墙和最大痛点分析
          </p>
        </div>

        {/* 错误提示 */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* 输入区域 */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              实时数据输入
            </CardTitle>
            <CardDescription>
              点击"获取实时数据"自动填充 SPX、VIX 和 GEX 数据，或手动输入
              {dataTimestamp && (
                <span className="block mt-1 text-xs text-green-600 dark:text-green-400">
                  数据更新时间：{dataTimestamp} (美东时间)
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* 一键获取按钮 */}
            <div className="mb-6">
              <Button 
                onClick={fetchRealTimeData} 
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                size="lg"
              >
                {loading ? (
                  <>
                    <Zap className="mr-2 h-5 w-5 animate-pulse" />
                    正在获取数据...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-5 w-5" />
                    一键获取实时数据 (SPX + VIX + GEX)
                  </>
                )}
              </Button>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
                数据来源：Yahoo Finance (SPX/VIX) + GEXbot API (Gamma 数据)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="space-y-2">
                <Label htmlFor="spx">SPX 当前价格</Label>
                <Input
                  id="spx"
                  type="number"
                  placeholder="例如: 5750.50"
                  value={spxPrice}
                  onChange={(e) => setSpxPrice(e.target.value)}
                  className="text-lg"
                  step="0.01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vix">VIX 当前值</Label>
                <Input
                  id="vix"
                  type="number"
                  placeholder="例如: 14.5"
                  value={vixValue}
                  onChange={(e) => setVixValue(e.target.value)}
                  className="text-lg"
                  step="0.01"
                />
                <p className="text-xs text-slate-500">如无法自动获取，请手动输入</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">当前时间（美东）</Label>
                <Select value={currentTime} onValueChange={setCurrentTime}>
                  <SelectTrigger id="time" className="text-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label} (剩余 {option.hours}h)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 策略选择 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <Label htmlFor="dte-switch" className="flex items-center gap-2">
                  到期时间选择
                </Label>
                <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <Switch
                    id="dte-switch"
                    checked={is1DTE}
                    onCheckedChange={setIs1DTE}
                  />
                  <Label htmlFor="dte-switch" className="cursor-pointer text-base font-medium">
                    {is1DTE ? '1DTE (明天到期)' : '0DTE (今天到期)'}
                  </Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="risk">风险等级</Label>
                <Select value={riskLevel} onValueChange={setRiskLevel}>
                  <SelectTrigger id="risk" className="text-lg">
                    <SelectValue placeholder="选择风险等级" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(riskLevels).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4" />
                          {config.name} - 胜率 {config.winRate}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {riskLevel && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {riskLevels[riskLevel].description}
                  </p>
                )}
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-4">
              <Button 
                onClick={calculateStrategy}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <Calculator className="mr-2 h-5 w-5" />
                计算策略
              </Button>
              <Button 
                onClick={handleReset}
                variant="outline"
                size="lg"
              >
                重置
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* GEX 数据显示 */}
        {gexData && (
          <Card className="mb-8 shadow-lg border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                <TrendingUp className="w-5 h-5" />
                GEX 市场分析 (Gamma Exposure)
              </CardTitle>
              <CardDescription>
                实时 Gamma 墙和市场关键水平 · 当前 SPX: {gexData.spot}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Zero Gamma (翻转点)</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                    {gexData.zero_gamma || 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">价格在此之上/之下市场行为改变</p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Gamma 支撑位 (负 GEX)</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                    {gexData.mneg_vol || 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">最大负Gamma行权价，波动放大区</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Gamma 阻力位 (正GEX)</p>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-400">
                    {gexData.mpos_vol || 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">最大正Gamma行权价，波动被抑制</p>
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">净 GEX (按成交量)</p>
                  <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
                    {gexData.net_gex_vol ? gexData.net_gex_vol.toFixed(2) : 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {gexData.net_gex_vol < 0 ? '负GEX：市场易波动' : '正GEX：市场趋稳定'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">净 GEX (按OI)</p>
                  <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
                    {gexData.net_gex_oi ? gexData.net_gex_oi.toFixed(2) : 'N/A'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {gexData.net_gex_oi < 0 ? '负GEX：市场易波动' : '正GEX：市场趋稳定'}
                  </p>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-950 rounded-lg text-sm">
                <p className="font-semibold mb-1 text-purple-700 dark:text-purple-400">ℹ️ GEX 指标解读：</p>
                <ul className="text-slate-700 dark:text-slate-300 space-y-1 text-xs">
                  <li>• <strong>Zero Gamma</strong>: 市场从正Gamma转为负Gamma的临界点，极其重要的参考价位</li>
                  <li>• <strong>负GEX区域</strong>: 做市商需要追涨杀跌，价格波动放大，通常是支撑位</li>
                  <li>• <strong>正GEX区域</strong>: 做市商提供流动性，价格波动被抑制，通常是阻力位</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 计算结果显示 */}
        {results && (
          <div className="space-y-6">
            {/* 波动预测 */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  波动预测与概率区间
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">1σ 区间 (68% 概率)</h3>
                    <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">下限</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                        {results.oneSigmaLower}
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">上限</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                        {results.oneSigmaUpper}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      波动幅度: ±{results.oneSigmaMove} 点
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">2σ 区间 (95% 概率)</h3>
                    <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">下限</p>
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                        {results.twoSigmaLower}
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <p className="text-sm text-slate-600 dark:text-slate-400">上限</p>
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                        {results.twoSigmaUpper}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      波动幅度: ±{results.twoSigmaMove} 点
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <h4 className="font-semibold mb-2">计算参数</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600 dark:text-slate-400">SPX价格</p>
                      <p className="font-bold">{results.spx}</p>
                    </div>
                    <div>
                      <p className="text-slate-600 dark:text-slate-400">VIX值</p>
                      <p className="font-bold">{results.vix}</p>
                    </div>
                    <div>
                      <p className="text-slate-600 dark:text-slate-400">剩余时间</p>
                      <p className="font-bold">{results.remainingHours}小时</p>
                    </div>
                    <div>
                      <p className="text-slate-600 dark:text-slate-400">风险等级</p>
                      <p className="font-bold">{results.riskConfig.name}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 策略建议 */}
            <Card className="shadow-lg border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <TrendingUp className="w-5 h-5" />
                  策略建议 - 看涨蝶式 (Bullish Butterfly)
                </CardTitle>
                <CardDescription>
                  适合看涨市场，目标价位在 {results.butterfly.bullishCenterStrike}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">买入 1 个 Call</p>
                      <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                        {results.butterfly.bullishLowerWing}
                      </p>
                    </div>
                    <div className="p-4 bg-green-100 dark:bg-green-900 rounded-lg text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">卖出 2 个 Call</p>
                      <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                        {results.butterfly.bullishCenterStrike}
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg text-center">
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">买入 1 个 Call</p>
                      <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                        {results.butterfly.bullishUpperWing}
                      </p>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded text-sm">
                    <p className="font-semibold mb-1">策略说明：</p>
                    <p className="text-slate-700 dark:text-slate-300">
                      翅膀宽度: {results.wingWidth} 点 · 
                      预期收益: {results.riskConfig.premium} · 
                      胜率: {results.riskConfig.winRate} · 
                      最大利润点: {results.butterfly.bullishCenterStrike}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 铁鹰策略 */}
            <Card className="shadow-lg border-blue-200 dark:border-blue-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <Shield className="w-5 h-5" />
                  铁鹰策略 (Iron Condor)
                </CardTitle>
                <CardDescription>
                  适合震荡市场，价格保持在区间内
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold">Put Spread (看跌价差)</h4>
                      <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">卖出 Put</p>
                        <p className="text-xl font-bold text-red-700 dark:text-red-400">
                          {results.ironCondor.putSellStrike}
                        </p>
                      </div>
                      <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">买入 Put</p>
                        <p className="text-xl font-bold text-red-700 dark:text-red-400">
                          {results.ironCondor.putBuyStrike}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-semibold">Call Spread (看涨价差)</h4>
                      <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">卖出 Call</p>
                        <p className="text-xl font-bold text-green-700 dark:text-green-400">
                          {results.ironCondor.callSellStrike}
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400">买入 Call</p>
                        <p className="text-xl font-bold text-green-700 dark:text-green-400">
                          {results.ironCondor.callBuyStrike}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded text-sm">
                    <p className="font-semibold mb-1">策略说明：</p>
                    <p className="text-slate-700 dark:text-slate-300">
                      盈利区间: {results.ironCondor.putSellStrike} - {results.ironCondor.callSellStrike} · 
                      预期收益: {results.riskConfig.premium} · 
                      胜率: {results.riskConfig.winRate}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 智能推荐 - 结合 GEX 数据 */}
            {gexData && (
              <Card className="shadow-lg border-yellow-200 dark:border-yellow-800 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                    <Zap className="w-5 h-5" />
                    🧠 智能推荐 - 结合 VIX 与 GEX 分析
                  </CardTitle>
                  <CardDescription>
                    基于当前市场环境的策略优化建议
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* 市场环境分析 */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border-2 border-yellow-300 dark:border-yellow-700">
                      <h4 className="font-semibold mb-3 text-lg">📊 市场环境分析</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-600 dark:text-slate-400 mb-1">波动性环境 (VIX)</p>
                          <p className="font-bold text-lg">
                            {results.vix < 15 ? '🟢 低波动' : results.vix < 20 ? '🟡 中等波动' : '🔴 高波动'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            VIX {results.vix} {results.vix < 15 ? '- 市场平静' : results.vix < 20 ? '- 正常波动' : '- 市场恐慌'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-600 dark:text-slate-400 mb-1">Gamma 环境</p>
                          <p className="font-bold text-lg">
                            {gexData.net_gex_vol < 0 ? '🔴 负 GEX 环境' : '🟢 正 GEX 环境'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {gexData.net_gex_vol < 0 ? '市场易波动，趋势放大' : '市场趋稳定，区间震荡'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* 关键价位对比 */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg">
                      <h4 className="font-semibold mb-3">🎯 关键价位对比</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center p-2 bg-blue-50 dark:bg-blue-950 rounded">
                          <span>当前 SPX 价格</span>
                          <span className="font-bold text-blue-700 dark:text-blue-400">{results.spx}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-purple-50 dark:bg-purple-950 rounded">
                          <span>Zero Gamma (翻转点)</span>
                          <span className="font-bold text-purple-700 dark:text-purple-400">{gexData.zero_gamma}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-green-50 dark:bg-green-950 rounded">
                          <span>Gamma 支撑位 (负GEX)</span>
                          <span className="font-bold text-green-700 dark:text-green-400">{gexData.mneg_vol}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-red-50 dark:bg-red-950 rounded">
                          <span>Gamma 阻力位 (正GEX)</span>
                          <span className="font-bold text-red-700 dark:text-red-400">{gexData.mpos_vol}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900 rounded">
                          <span>1σ 上限 (VIX预测)</span>
                          <span className="font-bold text-slate-700 dark:text-slate-300">{results.oneSigmaUpper}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900 rounded">
                          <span>1σ 下限 (VIX预测)</span>
                          <span className="font-bold text-slate-700 dark:text-slate-300">{results.oneSigmaLower}</span>
                        </div>
                      </div>
                    </div>

                    {/* 智能建议 */}
                    <div className="p-4 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 rounded-lg border-2 border-yellow-400 dark:border-yellow-600">
                      <h4 className="font-semibold mb-3 text-lg">✨ 智能策略建议</h4>
                      <div className="space-y-3 text-sm">
                        {/* 根据市场环境给出建议 */}
                        {gexData.net_gex_vol < 0 && results.vix > 18 && (
                          <div className="p-3 bg-red-50 dark:bg-red-950 rounded border-l-4 border-red-500">
                            <p className="font-semibold text-red-700 dark:text-red-400 mb-1">⚠️ 高波动 + 负GEX：谨慎交易</p>
                            <p className="text-slate-700 dark:text-slate-300">
                              市场处于高波动且负Gamma环境，价格波动可能被放大。建议：
                              <br />• 使用<strong>保守型</strong>风险等级
                              <br />• 考虑更宽的翼膀宽度或观望
                              <br />• 注意 Zero Gamma 点 {gexData.zero_gamma} 作为关键参考
                            </p>
                          </div>
                        )}
                        
                        {gexData.net_gex_vol > 0 && results.vix < 15 && (
                          <div className="p-3 bg-green-50 dark:bg-green-950 rounded border-l-4 border-green-500">
                            <p className="font-semibold text-green-700 dark:text-green-400 mb-1">✅ 低波动 + 正GEX：理想环境</p>
                            <p className="text-slate-700 dark:text-slate-300">
                              市场处于低波动且正Gamma环境，价格倾向区间震荡。建议：
                              <br />• <strong>铁鹰策略</strong>是最佳选择
                              <br />• 可以使用<strong>激进型</strong>风险等级提高收益
                              <br />• 卖出行权价设在 {gexData.mneg_vol} - {gexData.mpos_vol} 区间内
                            </p>
                          </div>
                        )}

                        {results.spx > gexData.zero_gamma && gexData.net_gex_vol < 0 && (
                          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded border-l-4 border-blue-500">
                            <p className="font-semibold text-blue-700 dark:text-blue-400 mb-1">👂 价格高于 Zero Gamma</p>
                            <p className="text-slate-700 dark:text-slate-300">
                              当前价格 {results.spx} 高于 Zero Gamma {gexData.zero_gamma}，处于正Gamma区域。
                              <br />• 价格上涨受阻，波动被抑制
                              <br />• <strong>看涨蝶式</strong>适合温和看涨
                              <br />• 目标价位建议不超过 Gamma 阻力位 {gexData.mpos_vol}
                            </p>
                          </div>
                        )}

                        {results.spx < gexData.zero_gamma && gexData.net_gex_vol < 0 && (
                          <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded border-l-4 border-orange-500">
                            <p className="font-semibold text-orange-700 dark:text-orange-400 mb-1">👇 价格低于 Zero Gamma</p>
                            <p className="text-slate-700 dark:text-slate-300">
                              当前价格 {results.spx} 低于 Zero Gamma {gexData.zero_gamma}，处于负Gamma区域。
                              <br />• 价格下跌可能加速，波动放大
                              <br />• 建议谨慎交易，使用<strong>保守型</strong>风险等级
                              <br />• 注意 Gamma 支撑位 {gexData.mneg_vol} 作为潜在反弹点
                            </p>
                          </div>
                        )}

                        {/* 通用建议 */}
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded">
                          <p className="font-semibold text-yellow-700 dark:text-yellow-400 mb-1">💡 通用建议</p>
                          <ul className="text-slate-700 dark:text-slate-300 space-y-1 text-xs">
                            <li>• 建议在开盘后 30-60 分钟建仓，等待市场稳定</li>
                            <li>• {is1DTE ? '1DTE 策略建议在当天收盘前平仓 50%+利润' : '0DTE 策略建议在下午 2:00 PM 前平仓'}</li>
                            <li>• 设置止损：当亏损达到最大风险的 50% 时考虑退出</li>
                            <li>• 监控 VIX 变化：VIX 突然上升 &gt; 20% 时谨慎持有</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* 新的智能策略推荐 */}
            {smartStrategies && smartStrategies.length > 0 && (
              <Card className="shadow-lg border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                    <Zap className="w-6 h-6" />
                    🤖 AI 智能策略推荐
                  </CardTitle>
                  <CardDescription>
                    深度融合 VIX 波动预测与 GEX 数据，自动生成最优策略组合
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* 市场洞察 */}
                    {marketInsights && marketInsights.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-semibold text-lg mb-3">📊 市场洞察</h4>
                        {marketInsights.map((insight, idx) => (
                          <Alert key={idx} className={
                            insight.type === 'success' ? 'bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-700' :
                            insight.type === 'warning' ? 'bg-yellow-50 border-yellow-300 dark:bg-yellow-950 dark:border-yellow-700' :
                            insight.type === 'danger' ? 'bg-red-50 border-red-300 dark:bg-red-950 dark:border-red-700' :
                            'bg-blue-50 border-blue-300 dark:bg-blue-950 dark:border-blue-700'
                          }>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                              <p className="font-semibold mb-1">{insight.title}</p>
                              <p className="text-sm mb-2">{insight.message}</p>
                              <p className="text-xs font-semibold">建议：{insight.action}</p>
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    )}
                    
                    {/* 智能策略列表 */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-lg">✨ 推荐策略（按适用性排序）</h4>
                      {smartStrategies.map((strategy, idx) => (
                        <div key={idx} className={
                          `p-4 rounded-lg border-2 ${
                            idx === 0 ? 'bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 border-purple-400 dark:border-purple-600' :
                            'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                          }`
                        }>
                          {/* 策略标题 */}
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h5 className="font-bold text-lg">
                                {idx === 0 && '⭐ '}{strategy.name}
                                {strategy.confidence && (
                                  <span className="ml-2 text-xs px-2 py-1 rounded bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200">
                                    {strategy.confidence === 'high' ? '高信心' : '中信心'}
                                  </span>
                                )}
                              </h5>
                              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{strategy.description}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                                {strategy.suitability}%
                              </div>
                              <div className="text-xs text-slate-500">适用性</div>
                            </div>
                          </div>
                          
                          {/* 行权价 */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            {strategy.strikes.putBuy && (
                              <div className="p-2 bg-red-100 dark:bg-red-900 rounded text-center">
                                <div className="text-xs text-slate-600 dark:text-slate-400">买入 Put</div>
                                <div className="font-bold text-red-700 dark:text-red-400">{strategy.strikes.putBuy}</div>
                              </div>
                            )}
                            {strategy.strikes.putSell && (
                              <div className="p-2 bg-red-50 dark:bg-red-950 rounded text-center">
                                <div className="text-xs text-slate-600 dark:text-slate-400">卖出 Put</div>
                                <div className="font-bold text-red-700 dark:text-red-400">{strategy.strikes.putSell}</div>
                              </div>
                            )}
                            {strategy.strikes.callSell && (
                              <div className="p-2 bg-green-50 dark:bg-green-950 rounded text-center">
                                <div className="text-xs text-slate-600 dark:text-slate-400">卖出 Call</div>
                                <div className="font-bold text-green-700 dark:text-green-400">{strategy.strikes.callSell}</div>
                              </div>
                            )}
                            {strategy.strikes.callBuy && (
                              <div className="p-2 bg-green-100 dark:bg-green-900 rounded text-center">
                                <div className="text-xs text-slate-600 dark:text-slate-400">买入 Call</div>
                                <div className="font-bold text-green-700 dark:text-green-400">{strategy.strikes.callBuy}</div>
                              </div>
                            )}
                            {strategy.strikes.center && (
                              <>
                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded text-center">
                                  <div className="text-xs text-slate-600 dark:text-slate-400">下翼</div>
                                  <div className="font-bold text-blue-700 dark:text-blue-400">{strategy.strikes.lower}</div>
                                </div>
                                <div className="p-2 bg-blue-50 dark:bg-blue-950 rounded text-center">
                                  <div className="text-xs text-slate-600 dark:text-slate-400">中心</div>
                                  <div className="font-bold text-blue-700 dark:text-blue-400">{strategy.strikes.center}</div>
                                </div>
                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded text-center">
                                  <div className="text-xs text-slate-600 dark:text-slate-400">上翼</div>
                                  <div className="font-bold text-blue-700 dark:text-blue-400">{strategy.strikes.upper}</div>
                                </div>
                              </>
                            )}
                          </div>
                          
                          {/* 分析数据 */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 text-sm">
                            {strategy.analysis.profitRange && (
                              <div>
                                <div className="text-xs text-slate-500">盈利区间</div>
                                <div className="font-semibold">{strategy.analysis.profitRange}</div>
                              </div>
                            )}
                            {strategy.analysis.maxProfit && (
                              <div>
                                <div className="text-xs text-slate-500">最大利润</div>
                                <div className="font-semibold text-green-600 dark:text-green-400">{strategy.analysis.maxProfit}</div>
                              </div>
                            )}
                            {strategy.analysis.maxLoss && (
                              <div>
                                <div className="text-xs text-slate-500">最大亏损</div>
                                <div className="font-semibold text-red-600 dark:text-red-400">{strategy.analysis.maxLoss}</div>
                              </div>
                            )}
                            {strategy.analysis.rewardRiskRatio && (
                              <div>
                                <div className="text-xs text-slate-500">收益风险比</div>
                                <div className="font-semibold">{strategy.analysis.rewardRiskRatio}</div>
                              </div>
                            )}
                          </div>
                          
                          {/* 策略理由 */}
                          <div className="mb-3">
                            <div className="text-sm font-semibold mb-1">📝 策略理由：</div>
                            <ul className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                              {strategy.reasoning.map((reason, i) => (
                                <li key={i}>• {reason}</li>
                              ))}
                            </ul>
                          </div>
                          
                          {/* 操作建议 */}
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded">
                            <div className="text-sm font-semibold mb-1">💡 操作建议：</div>
                            <ul className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                              {strategy.recommendations.map((rec, i) => (
                                <li key={i}>• {rec}</li>
                              ))}
                            </ul>
                          </div>
                          
                          {/* 风险标签 */}
                          <div className="mt-3 flex items-center gap-2">
                            <span className={
                              `text-xs px-2 py-1 rounded font-semibold ${
                                strategy.riskLevel === 'low' ? 'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200' :
                                strategy.riskLevel === 'medium' ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200' :
                                'bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200'
                              }`
                            }>
                              风险等级：{strategy.riskLevel === 'low' ? '低' : strategy.riskLevel === 'medium' ? '中' : '高'}
                            </span>
                            {idx === 0 && (
                              <span className="text-xs px-2 py-1 rounded font-semibold bg-purple-200 text-purple-800 dark:bg-purple-800 dark:text-purple-200">
                                ⭐ 最推荐
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App

