/**
 * Black-Scholes 期权定价模型
 * 用于计算欧式期权的理论价格
 */

/**
 * 标准正态分布的累积分布函数 (CDF)
 */
function normalCDF(x) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x))
  const d = 0.3989423 * Math.exp(-x * x / 2)
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return x > 0 ? 1 - prob : prob
}

/**
 * Black-Scholes 期权定价公式
 * @param {number} S - 标的资产当前价格 (SPX)
 * @param {number} K - 行权价
 * @param {number} T - 到期时间（年）
 * @param {number} r - 无风险利率（年化）
 * @param {number} sigma - 波动率（年化）
 * @param {string} type - 期权类型 'call' 或 'put'
 * @returns {number} 期权价格
 */
export function blackScholes(S, K, T, r, sigma, type = 'call') {
  if (T <= 0) return Math.max(type === 'call' ? S - K : K - S, 0)
  
  const d1 = (Math.log(S / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T))
  const d2 = d1 - sigma * Math.sqrt(T)
  
  if (type === 'call') {
    return S * normalCDF(d1) - K * Math.exp(-r * T) * normalCDF(d2)
  } else {
    return K * Math.exp(-r * T) * normalCDF(-d2) - S * normalCDF(-d1)
  }
}

/**
 * 根据 VIX 计算隐含波动率
 * @param {number} vix - VIX 指数值
 * @param {number} daysToExpiry - 到期天数 (0 for 0DTE, 1 for 1DTE)
 * @returns {number} 年化波动率
 */
export function vixToSigma(vix, daysToExpiry = 0) {
  // VIX 是 30 天的年化波动率
  const annualizedVol = vix / 100
  
  // 对于 0DTE 和 1DTE，需要调整
  if (daysToExpiry === 0) {
    // 0DTE: 使用当天剩余时间的波动率，通常更高
    return annualizedVol * 1.2 // 增加 20% 反映日内波动
  } else if (daysToExpiry === 1) {
    // 1DTE: 使用 1 天的波动率
    return annualizedVol * 1.1 // 增加 10%
  }
  
  return annualizedVol
}

/**
 * 计算到期时间（年）
 * @param {number} hoursRemaining - 剩余小时数
 * @returns {number} 年化时间
 */
export function hoursToYears(hoursRemaining) {
  // 一年约 252 个交易日，每天 6.5 小时
  const tradingHoursPerYear = 252 * 6.5
  return hoursRemaining / tradingHoursPerYear
}

/**
 * 计算期权价差策略的价格
 * @param {Object} strategy - 策略配置
 * @param {number} spx - SPX 当前价格
 * @param {number} vix - VIX 值
 * @param {number} hoursRemaining - 剩余小时数
 * @param {number} daysToExpiry - 到期天数
 * @returns {Object} 策略价格分析
 */
export function calculateStrategyPricing(strategy, spx, vix, hoursRemaining, daysToExpiry = 0) {
  const T = hoursToYears(hoursRemaining)
  const sigma = vixToSigma(vix, daysToExpiry)
  const r = 0.05 // 假设无风险利率 5%
  
  let totalCredit = 0
  let totalDebit = 0
  let maxProfit = 0
  let maxLoss = 0
  
  // 根据策略类型计算
  if (strategy.type === 'iron_condor') {
    // 铁鹰策略：卖出 Put Spread + 卖出 Call Spread
    const { putBuy, putSell, callSell, callBuy } = strategy.strikes
    
    // Put Spread
    const putSellPrice = blackScholes(spx, putSell, T, r, sigma, 'put')
    const putBuyPrice = blackScholes(spx, putBuy, T, r, sigma, 'put')
    const putSpreadCredit = putSellPrice - putBuyPrice
    
    // Call Spread
    const callSellPrice = blackScholes(spx, callSell, T, r, sigma, 'call')
    const callBuyPrice = blackScholes(spx, callBuy, T, r, sigma, 'call')
    const callSpreadCredit = callSellPrice - callBuyPrice
    
    totalCredit = (putSpreadCredit + callSpreadCredit) * 100
    maxProfit = totalCredit
    maxLoss = Math.max((putSell - putBuy), (callBuy - callSell)) * 100 - totalCredit
    
  } else if (strategy.type === 'butterfly' || strategy.type === 'bullish_butterfly' || strategy.type === 'bearish_butterfly' || strategy.type === 'neutral_butterfly') {
    // 蝶式策略：买入 1 下翼 + 卖出 2 中心 + 买入 1 上翼
    const { lower, center, upper } = strategy.strikes
    const optionType = strategy.direction === 'bearish' ? 'put' : 'call'
    
    const lowerPrice = blackScholes(spx, lower, T, r, sigma, optionType)
    const centerPrice = blackScholes(spx, center, T, r, sigma, optionType)
    const upperPrice = blackScholes(spx, upper, T, r, sigma, optionType)
    
    totalDebit = (lowerPrice - 2 * centerPrice + upperPrice) * 100
    maxLoss = totalDebit
    maxProfit = (center - lower) * 100 - totalDebit
    
  } else if (strategy.type === 'vertical_spread') {
    // 垂直价差：买入 1 + 卖出 1
    const { buy, sell } = strategy.strikes
    const optionType = strategy.direction === 'bullish' ? 'call' : 'put'
    
    const buyPrice = blackScholes(spx, buy, T, r, sigma, optionType)
    const sellPrice = blackScholes(spx, sell, T, r, sigma, optionType)
    
    if (strategy.direction === 'bullish') {
      // Bull Call Spread: 买低卖高
      totalDebit = (buyPrice - sellPrice) * 100
      maxLoss = totalDebit
      maxProfit = (sell - buy) * 100 - totalDebit
    } else {
      // Bear Put Spread: 买高卖低
      totalDebit = (buyPrice - sellPrice) * 100
      maxLoss = totalDebit
      maxProfit = (buy - sell) * 100 - totalDebit
    }
    
  } else if (strategy.type === 'straddle') {
    // 跨式策略：买入 ATM Call + 买入 ATM Put
    const { strike } = strategy.strikes
    
    const callPrice = blackScholes(spx, strike, T, r, sigma, 'call')
    const putPrice = blackScholes(spx, strike, T, r, sigma, 'put')
    
    totalDebit = (callPrice + putPrice) * 100
    maxLoss = totalDebit
    maxProfit = Infinity // 理论上无限
    
  } else if (strategy.type === 'strangle') {
    // 宽跨式策略：买入 OTM Call + 买入 OTM Put
    const { putStrike, callStrike } = strategy.strikes
    
    const callPrice = blackScholes(spx, callStrike, T, r, sigma, 'call')
    const putPrice = blackScholes(spx, putStrike, T, r, sigma, 'put')
    
    totalDebit = (callPrice + putPrice) * 100
    maxLoss = totalDebit
    maxProfit = Infinity // 理论上无限
  }
  
  const rewardRiskRatio = maxLoss > 0 ? maxProfit / maxLoss : 0
  
  return {
    totalCredit: Math.round(totalCredit),
    totalDebit: Math.round(totalDebit),
    maxProfit: Math.round(maxProfit),
    maxLoss: Math.round(maxLoss),
    rewardRiskRatio: rewardRiskRatio.toFixed(2),
    netCost: Math.round(totalDebit - totalCredit),
    pricing: {
      volatility: (sigma * 100).toFixed(2) + '%',
      timeToExpiry: T.toFixed(4) + ' years',
      riskFreeRate: (r * 100).toFixed(2) + '%'
    }
  }
}

/**
 * 计算单个期权的希腊字母
 * @param {number} S - 标的资产价格
 * @param {number} K - 行权价
 * @param {number} T - 到期时间（年）
 * @param {number} r - 无风险利率
 * @param {number} sigma - 波动率
 * @param {string} type - 'call' 或 'put'
 * @returns {Object} 希腊字母
 */
export function calculateGreeks(S, K, T, r, sigma, type = 'call') {
  if (T <= 0) return { delta: 0, gamma: 0, theta: 0, vega: 0 }
  
  const d1 = (Math.log(S / K) + (r + sigma * sigma / 2) * T) / (sigma * Math.sqrt(T))
  const d2 = d1 - sigma * Math.sqrt(T)
  
  // Delta
  const delta = type === 'call' ? normalCDF(d1) : normalCDF(d1) - 1
  
  // Gamma (相同对于 call 和 put)
  const gamma = Math.exp(-d1 * d1 / 2) / (S * sigma * Math.sqrt(2 * Math.PI * T))
  
  // Theta (每天的时间衰减)
  const theta = type === 'call'
    ? -(S * Math.exp(-d1 * d1 / 2) * sigma) / (2 * Math.sqrt(2 * Math.PI * T)) - r * K * Math.exp(-r * T) * normalCDF(d2)
    : -(S * Math.exp(-d1 * d1 / 2) * sigma) / (2 * Math.sqrt(2 * Math.PI * T)) + r * K * Math.exp(-r * T) * normalCDF(-d2)
  
  // Vega (波动率变化 1% 的影响)
  const vega = S * Math.sqrt(T) * Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI)
  
  return {
    delta: delta.toFixed(4),
    gamma: gamma.toFixed(6),
    theta: (theta / 365).toFixed(4), // 转换为每天
    vega: (vega / 100).toFixed(4) // 转换为 1% 变化
  }
}

