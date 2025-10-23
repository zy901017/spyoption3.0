/**
 * 智能策略推荐引擎 - V6.0 扩展版
 * 深度融合 VIX 波动预测和 GEX 数据，生成最优策略组合
 * 新增：8-10种策略，智能推荐3-5个最适合的策略
 */

/**
 * 分析市场环境
 */
export function analyzeMarketEnvironment(spx, vix, gexData, results) {
  const zeroGamma = parseFloat(gexData.zero_gamma)
  const gammaSupport = parseFloat(gexData.mneg_vol)
  const gammaResistance = parseFloat(gexData.mpos_vol)
  const netGexVol = parseFloat(gexData.net_gex_vol)
  const netGexOI = parseFloat(gexData.net_gex_oi)
  
  const oneSigmaLower = parseFloat(results.oneSigmaLower)
  const oneSigmaUpper = parseFloat(results.oneSigmaUpper)
  const twoSigmaLower = parseFloat(results.twoSigmaLower)
  const twoSigmaUpper = parseFloat(results.twoSigmaUpper)

  // 1. 波动性评估
  const volatilityLevel = vix < 15 ? 'low' : vix < 20 ? 'medium' : vix < 25 ? 'high' : 'extreme'
  
  // 2. Gamma 环境评估
  const gammaEnvironment = netGexVol < 0 ? 'negative' : 'positive'
  const gammaStrength = Math.abs(netGexVol) > 500000 ? 'strong' : Math.abs(netGexVol) > 200000 ? 'moderate' : 'weak'
  
  // 3. 价格位置分析（相对于 Zero Gamma）
  const priceVsZeroGamma = spx > zeroGamma ? 'above' : spx < zeroGamma ? 'below' : 'at'
  const distanceToZeroGamma = Math.abs(spx - zeroGamma)
  const distancePercent = (distanceToZeroGamma / spx * 100).toFixed(2)
  
  // 4. GEX 边界与 VIX 预测的关系
  const supportWithinSigma = gammaSupport >= oneSigmaLower && gammaSupport <= oneSigmaUpper
  const resistanceWithinSigma = gammaResistance >= oneSigmaLower && gammaResistance <= oneSigmaUpper
  
  // 5. 市场方向倾向
  let marketBias = 'neutral'
  if (priceVsZeroGamma === 'above' && gammaEnvironment === 'positive') {
    marketBias = 'bullish-suppressed' // 上方但受正Gamma压制
  } else if (priceVsZeroGamma === 'below' && gammaEnvironment === 'negative') {
    marketBias = 'bearish-amplified' // 下方且负Gamma放大
  } else if (priceVsZeroGamma === 'above' && gammaEnvironment === 'negative') {
    marketBias = 'bullish-volatile' // 上方且负Gamma，波动大
  } else if (priceVsZeroGamma === 'below' && gammaEnvironment === 'positive') {
    marketBias = 'bearish-supported' // 下方但有正Gamma支撑
  }
  
  // 6. 风险等级评估
  let riskScore = 0
  if (volatilityLevel === 'extreme') riskScore += 3
  else if (volatilityLevel === 'high') riskScore += 2
  else if (volatilityLevel === 'medium') riskScore += 1
  
  if (gammaEnvironment === 'negative') riskScore += 2
  if (gammaStrength === 'strong') riskScore += 1
  if (distancePercent < 0.1) riskScore += 1 // 接近 Zero Gamma
  
  const overallRisk = riskScore >= 5 ? 'high' : riskScore >= 3 ? 'medium' : 'low'

  return {
    volatilityLevel,
    gammaEnvironment,
    gammaStrength,
    priceVsZeroGamma,
    distanceToZeroGamma,
    distancePercent,
    supportWithinSigma,
    resistanceWithinSigma,
    marketBias,
    overallRisk,
    riskScore,
    // 关键价位
    keyLevels: {
      zeroGamma,
      gammaSupport,
      gammaResistance,
      oneSigmaLower,
      oneSigmaUpper,
      twoSigmaLower,
      twoSigmaUpper
    }
  }
}

/**
 * 生成智能策略建议 - V6.0 扩展版
 * 生成8-10种策略，智能推荐3-5个最适合的
 */
export function generateSmartStrategy(spx, vix, gexData, results, analysis) {
  const allStrategies = []
  
  // 策略 1: 基于 GEX 边界的铁鹰策略
  const ironCondorGEX = generateGEXBasedIronCondor(spx, analysis, results)
  if (ironCondorGEX) allStrategies.push(ironCondorGEX)
  
  // 策略 2: 混合策略（VIX + GEX 融合）
  const hybridStrategy = generateHybridStrategy(spx, analysis, results)
  if (hybridStrategy) allStrategies.push(hybridStrategy)
  
  // 策略 3: 看涨蝶式策略
  const bullishButterfly = generateBullishButterfly(spx, analysis, results)
  if (bullishButterfly) allStrategies.push(bullishButterfly)
  
  // 策略 4: 看跌蝶式策略
  const bearishButterfly = generateBearishButterfly(spx, analysis, results)
  if (bearishButterfly) allStrategies.push(bearishButterfly)
  
  // 策略 5: 中性蝶式策略
  const neutralButterfly = generateNeutralButterfly(spx, analysis, results)
  if (neutralButterfly) allStrategies.push(neutralButterfly)
  
  // 策略 6: 看涨价差策略 (Bull Call Spread)
  const bullCallSpread = generateBullCallSpread(spx, analysis, results)
  if (bullCallSpread) allStrategies.push(bullCallSpread)
  
  // 策略 7: 看跌价差策略 (Bear Put Spread)
  const bearPutSpread = generateBearPutSpread(spx, analysis, results)
  if (bearPutSpread) allStrategies.push(bearPutSpread)
  
  // 策略 8: 跨式策略 (Straddle) - 高波动环境
  const straddle = generateStraddle(spx, analysis, results)
  if (straddle) allStrategies.push(straddle)
  
  // 策略 9: 宽跨式策略 (Strangle) - 中等波动环境
  const strangle = generateStrangle(spx, analysis, results)
  if (strangle) allStrategies.push(strangle)
  
  // 策略 10: 反向铁鹰策略 (Reverse Iron Condor) - 突破策略
  const reverseIronCondor = generateReverseIronCondor(spx, analysis, results)
  if (reverseIronCondor) allStrategies.push(reverseIronCondor)
  
  // 根据适用性评分排序
  allStrategies.sort((a, b) => {
    // 优先推荐适合当前市场环境的策略
    if (a.suitability !== b.suitability) {
      return b.suitability - a.suitability
    }
    // 其次按风险收益比
    return parseFloat(b.rewardRiskRatio || 0) - parseFloat(a.rewardRiskRatio || 0)
  })
  
  // 返回前3-5个最适合的策略
  const topCount = analysis.overallRisk === 'high' ? 3 : analysis.overallRisk === 'medium' ? 4 : 5
  return allStrategies.slice(0, topCount)
}

/**
 * 策略 1: 基于 GEX 边界的铁鹰策略
 */
function generateGEXBasedIronCondor(spx, analysis, results) {
  const { keyLevels, gammaEnvironment, volatilityLevel, overallRisk } = analysis
  
  // 使用 GEX 支撑位和阻力位作为卖出行权价
  const putSellStrike = Math.round(keyLevels.gammaSupport / 5) * 5
  const callSellStrike = Math.round(keyLevels.gammaResistance / 5) * 5
  
  // 根据风险等级调整买入行权价的距离
  const wingWidth = overallRisk === 'high' ? 75 : overallRisk === 'medium' ? 50 : 35
  
  const putBuyStrike = Math.round((putSellStrike - wingWidth) / 5) * 5
  const callBuyStrike = Math.round((callSellStrike + wingWidth) / 5) * 5
  
  // 计算盈利区间
  const profitRange = callSellStrike - putSellStrike
  const profitRangePercent = (profitRange / spx * 100).toFixed(2)
  
  // 评估适用性
  let suitability = 50 // 基础分
  
  // 正 GEX 环境更适合铁鹰
  if (gammaEnvironment === 'positive') suitability += 20
  
  // 低到中等波动更适合
  if (volatilityLevel === 'low') suitability += 15
  else if (volatilityLevel === 'medium') suitability += 10
  
  // 价格在 GEX 边界内
  if (spx > keyLevels.gammaSupport && spx < keyLevels.gammaResistance) {
    suitability += 15
  }
  
  // 预期收益和风险
  const maxProfit = 350 // 假设平均权利金
  const maxLoss = wingWidth * 100 - maxProfit
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: 'GEX 边界铁鹰策略',
    type: 'iron_condor',
    description: '利用 Gamma 支撑位和阻力位作为卖出边界，适合震荡市场',
    suitability,
    strikes: {
      putBuy: putBuyStrike,
      putSell: putSellStrike,
      callSell: callSellStrike,
      callBuy: callBuyStrike
    },
    analysis: {
      profitRange: `${putSellStrike} - ${callSellStrike}`,
      profitRangePercent: `${profitRangePercent}%`,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakevens: {
        lower: putSellStrike + (maxProfit / 100),
        upper: callSellStrike - (maxProfit / 100)
      }
    },
    reasoning: [
      `Gamma 支撑位 ${keyLevels.gammaSupport} 作为下方卖出边界`,
      `Gamma 阻力位 ${keyLevels.gammaResistance} 作为上方卖出边界`,
      `${gammaEnvironment === 'positive' ? '正 GEX 环境有利于价格区间震荡' : '负 GEX 环境需要更宽的保护'}`,
      `盈利区间 ${profitRangePercent}%，覆盖当前价格`
    ],
    recommendations: [
      `入场时机：开盘后 30-60 分钟，等待市场稳定`,
      `止损：单边触及买入行权价时考虑平仓`,
      `目标：收取 ${(maxProfit * 0.5).toFixed(0)}-${maxProfit} 美元权利金`,
      `监控：密切关注价格是否突破 Zero Gamma ${keyLevels.zeroGamma}`
    ],
    riskLevel: overallRisk,
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 2: 混合策略（VIX + GEX 深度融合）
 */
function generateHybridStrategy(spx, analysis, results) {
  const { keyLevels, supportWithinSigma, resistanceWithinSigma, gammaEnvironment, volatilityLevel } = analysis
  
  // 融合 VIX 预测和 GEX 边界
  // 使用更保守的边界（VIX 和 GEX 的交集）
  
  let putSellStrike, callSellStrike
  
  // 下方边界：取 VIX 1σ 下限和 GEX 支撑位中较高者
  if (supportWithinSigma) {
    putSellStrike = Math.max(keyLevels.oneSigmaLower, keyLevels.gammaSupport)
  } else {
    putSellStrike = keyLevels.oneSigmaLower
  }
  
  // 上方边界：取 VIX 1σ 上限和 GEX 阻力位中较低者
  if (resistanceWithinSigma) {
    callSellStrike = Math.min(keyLevels.oneSigmaUpper, keyLevels.gammaResistance)
  } else {
    callSellStrike = keyLevels.oneSigmaUpper
  }
  
  putSellStrike = Math.round(putSellStrike / 5) * 5
  callSellStrike = Math.round(callSellStrike / 5) * 5
  
  // 买入行权价：根据波动性调整
  const wingWidth = volatilityLevel === 'high' ? 60 : volatilityLevel === 'medium' ? 45 : 30
  
  const putBuyStrike = Math.round((putSellStrike - wingWidth) / 5) * 5
  const callBuyStrike = Math.round((callSellStrike + wingWidth) / 5) * 5
  
  // 适用性评分
  let suitability = 70 // 混合策略基础分较高
  
  if (supportWithinSigma && resistanceWithinSigma) suitability += 20 // VIX 和 GEX 高度吻合
  if (gammaEnvironment === 'positive' && volatilityLevel !== 'high') suitability += 10
  
  const profitRange = callSellStrike - putSellStrike
  const profitRangePercent = (profitRange / spx * 100).toFixed(2)
  
  const maxProfit = 400
  const maxLoss = wingWidth * 100 - maxProfit
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: 'VIX-GEX 融合智能策略',
    type: 'hybrid_iron_condor',
    description: '结合 VIX 波动预测和 GEX 边界，使用更保守的交集区间',
    suitability,
    strikes: {
      putBuy: putBuyStrike,
      putSell: putSellStrike,
      callSell: callSellStrike,
      callBuy: callBuyStrike
    },
    analysis: {
      profitRange: `${putSellStrike} - ${callSellStrike}`,
      profitRangePercent: `${profitRangePercent}%`,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakevens: {
        lower: putSellStrike + (maxProfit / 100),
        upper: callSellStrike - (maxProfit / 100)
      }
    },
    reasoning: [
      `VIX 1σ 下限 ${keyLevels.oneSigmaLower.toFixed(0)} ${supportWithinSigma ? '与 GEX 支撑位吻合' : ''}`,
      `VIX 1σ 上限 ${keyLevels.oneSigmaUpper.toFixed(0)} ${resistanceWithinSigma ? '与 GEX 阻力位吻合' : ''}`,
      `使用更保守的边界，提高成功率`,
      `盈利区间 ${profitRangePercent}%，覆盖 68% 概率范围`
    ],
    recommendations: [
      `最佳入场：VIX 和 GEX 数据高度吻合时`,
      `持仓管理：达到 50% 最大利润时考虑平仓`,
      `风险控制：单边突破时调整为价差策略`,
      `时间选择：${results.is1DTE ? '1DTE 有更多时间价值衰减' : '0DTE 需要快速决策'}`
    ],
    riskLevel: analysis.overallRisk === 'high' ? 'medium' : 'low',
    confidence: supportWithinSigma && resistanceWithinSigma ? 'high' : 'medium',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 3: 看涨蝶式策略 (Bullish Butterfly)
 */
function generateBullishButterfly(spx, analysis, results) {
  const { keyLevels, priceVsZeroGamma, marketBias, volatilityLevel } = analysis
  
  // 目标价：Zero Gamma 或 1σ 上限之间
  let targetPrice
  if (priceVsZeroGamma === 'below') {
    targetPrice = keyLevels.zeroGamma
  } else {
    targetPrice = (spx + keyLevels.oneSigmaUpper) / 2
  }
  
  targetPrice = Math.round(targetPrice / 5) * 5
  
  // 翼宽：根据波动性调整
  const wingWidth = volatilityLevel === 'high' ? 25 : volatilityLevel === 'medium' ? 20 : 15
  
  const lowerWing = Math.round((targetPrice - wingWidth) / 5) * 5
  const centerStrike = targetPrice
  const upperWing = Math.round((targetPrice + wingWidth) / 5) * 5
  
  // 适用性评分
  let suitability = 40
  if (marketBias.includes('bullish')) suitability += 25
  if (priceVsZeroGamma === 'below' && targetPrice > spx) suitability += 20
  if (volatilityLevel === 'medium') suitability += 10
  
  const maxProfit = 150
  const maxLoss = wingWidth * 100 - maxProfit
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '看涨蝶式策略',
    type: 'bullish_butterfly',
    direction: 'bullish',
    description: '预期价格温和上涨至目标价位，适合看涨但不激进的市场',
    suitability,
    strikes: {
      lower: lowerWing,
      center: centerStrike,
      upper: upperWing
    },
    analysis: {
      targetPrice: centerStrike,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      profitRange: `${lowerWing} - ${upperWing}`,
      breakevens: {
        lower: lowerWing + (maxLoss / 100),
        upper: upperWing - (maxLoss / 100)
      }
    },
    reasoning: [
      `目标价 ${centerStrike}，${priceVsZeroGamma === 'below' ? '向 Zero Gamma 回归' : '温和上涨'}`,
      `当前价格 ${spx}，上涨空间 ${(centerStrike - spx).toFixed(0)} 点`,
      `${marketBias.includes('bullish') ? '市场偏向看涨' : '中性偏多环境'}`,
      `最大利润在价格到达 ${centerStrike} 时实现`
    ],
    recommendations: [
      `入场：价格在 ${lowerWing} 附近，显示上涨动能时`,
      `止损：价格跌破 ${lowerWing - 10} 时平仓`,
      `目标：价格到达 ${centerStrike} ± 5 点时平仓`,
      `时间：${results.is1DTE ? '1DTE 给价格更多时间到达目标' : '0DTE 需要快速上涨'}`
    ],
    riskLevel: analysis.overallRisk,
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 4: 看跌蝶式策略 (Bearish Butterfly)
 */
function generateBearishButterfly(spx, analysis, results) {
  const { keyLevels, priceVsZeroGamma, marketBias, volatilityLevel } = analysis
  
  // 目标价：Zero Gamma 或 1σ 下限之间
  let targetPrice
  if (priceVsZeroGamma === 'above') {
    targetPrice = keyLevels.zeroGamma
  } else {
    targetPrice = (spx + keyLevels.oneSigmaLower) / 2
  }
  
  targetPrice = Math.round(targetPrice / 5) * 5
  
  // 翼宽
  const wingWidth = volatilityLevel === 'high' ? 25 : volatilityLevel === 'medium' ? 20 : 15
  
  const lowerWing = Math.round((targetPrice - wingWidth) / 5) * 5
  const centerStrike = targetPrice
  const upperWing = Math.round((targetPrice + wingWidth) / 5) * 5
  
  // 适用性评分
  let suitability = 35
  if (marketBias.includes('bearish')) suitability += 25
  if (priceVsZeroGamma === 'above' && targetPrice < spx) suitability += 20
  if (volatilityLevel === 'medium' || volatilityLevel === 'high') suitability += 10
  
  const maxProfit = 150
  const maxLoss = wingWidth * 100 - maxProfit
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '看跌蝶式策略',
    type: 'bearish_butterfly',
    direction: 'bearish',
    description: '预期价格温和下跌至目标价位，适合看跌但不激进的市场',
    suitability,
    strikes: {
      lower: lowerWing,
      center: centerStrike,
      upper: upperWing
    },
    analysis: {
      targetPrice: centerStrike,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      profitRange: `${lowerWing} - ${upperWing}`,
      breakevens: {
        lower: lowerWing + (maxLoss / 100),
        upper: upperWing - (maxLoss / 100)
      }
    },
    reasoning: [
      `目标价 ${centerStrike}，${priceVsZeroGamma === 'above' ? '向 Zero Gamma 回归' : '温和下跌'}`,
      `当前价格 ${spx}，下跌空间 ${(spx - centerStrike).toFixed(0)} 点`,
      `${marketBias.includes('bearish') ? '市场偏向看跌' : '中性偏空环境'}`,
      `最大利润在价格到达 ${centerStrike} 时实现`
    ],
    recommendations: [
      `入场：价格在 ${upperWing} 附近，显示下跌动能时`,
      `止损：价格突破 ${upperWing + 10} 时平仓`,
      `目标：价格到达 ${centerStrike} ± 5 点时平仓`,
      `风险：负 Gamma 环境下跌可能加速，注意止损`
    ],
    riskLevel: analysis.overallRisk,
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 5: 中性蝶式策略 (Neutral Butterfly)
 */
function generateNeutralButterfly(spx, analysis, results) {
  const { volatilityLevel, gammaEnvironment } = analysis
  
  // 目标价：当前价格（ATM）
  const centerStrike = Math.round(spx / 5) * 5
  
  // 翼宽
  const wingWidth = volatilityLevel === 'high' ? 20 : volatilityLevel === 'medium' ? 15 : 10
  
  const lowerWing = Math.round((centerStrike - wingWidth) / 5) * 5
  const upperWing = Math.round((centerStrike + wingWidth) / 5) * 5
  
  // 适用性评分
  let suitability = 45
  if (volatilityLevel === 'low') suitability += 20
  if (gammaEnvironment === 'positive') suitability += 15
  if (analysis.marketBias === 'neutral') suitability += 15
  
  const maxProfit = 120
  const maxLoss = wingWidth * 100 - maxProfit
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '中性蝶式策略',
    type: 'neutral_butterfly',
    direction: 'neutral',
    description: '预期价格在当前水平附近小幅震荡，适合低波动市场',
    suitability,
    strikes: {
      lower: lowerWing,
      center: centerStrike,
      upper: upperWing
    },
    analysis: {
      targetPrice: centerStrike,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      profitRange: `${lowerWing} - ${upperWing}`,
      breakevens: {
        lower: lowerWing + (maxLoss / 100),
        upper: upperWing - (maxLoss / 100)
      }
    },
    reasoning: [
      `目标价 ${centerStrike}，即当前价格水平`,
      `预期价格在 ±${wingWidth} 点范围内震荡`,
      `${gammaEnvironment === 'positive' ? '正 Gamma 环境抑制波动' : '负 Gamma 环境风险较高'}`,
      `适合低波动、方向不明的市场`
    ],
    recommendations: [
      `入场：开盘后确认无重大方向性突破`,
      `止损：价格突破 ${lowerWing} 或 ${upperWing} 时平仓`,
      `目标：收盘前价格在 ${centerStrike} ± 5 点范围内`,
      `注意：0DTE 时间价值衰减快，适合早盘入场`
    ],
    riskLevel: analysis.overallRisk,
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 6: 看涨价差策略 (Bull Call Spread)
 */
function generateBullCallSpread(spx, analysis, results) {
  const { keyLevels, marketBias, volatilityLevel } = analysis
  
  // 买入行权价：当前价格或略低
  const buyStrike = Math.round(spx / 5) * 5
  
  // 卖出行权价：目标价（必须高于买入价）
  const targetPrice = Math.max(
    keyLevels.zeroGamma, 
    keyLevels.oneSigmaUpper * 0.7,
    spx + 20  // 确保至少高于当前价格 20 点
  )
  const sellStrike = Math.max(
    Math.round(targetPrice / 5) * 5,
    buyStrike + 25  // 确保价差至少 25 点
  )
  
  // 适用性评分
  let suitability = 35
  if (marketBias.includes('bullish')) suitability += 30
  if (analysis.priceVsZeroGamma === 'below') suitability += 20
  if (volatilityLevel === 'medium' || volatilityLevel === 'high') suitability += 10
  
  const spreadWidth = sellStrike - buyStrike
  const maxLoss = 200 // 假设净借方
  const maxProfit = spreadWidth * 100 - maxLoss
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '看涨价差策略',
    type: 'vertical_spread',
    direction: 'bullish',
    description: '有限风险的看涨策略，适合明确看涨但控制成本',
    suitability,
    strikes: {
      buy: buyStrike,
      sell: sellStrike
    },
    analysis: {
      spreadWidth: `${spreadWidth} 点`,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakeven: buyStrike + (maxLoss / 100)
    },
    reasoning: [
      `买入 ${buyStrike} Call，卖出 ${sellStrike} Call`,
      `目标价 ${sellStrike}，上涨空间 ${spreadWidth} 点`,
      `${marketBias.includes('bullish') ? '市场偏向看涨' : '中性偏多'}`,
      `有限风险 $${maxLoss}，最大收益 $${maxProfit}`
    ],
    recommendations: [
      `入场：价格显示上涨动能，突破关键阻力位时`,
      `止损：价格跌破 ${buyStrike - 15} 时平仓`,
      `目标：价格到达 ${sellStrike} 时实现最大利润`,
      `优势：成本低于单独买入 Call，适合方向性交易`
    ],
    riskLevel: analysis.overallRisk === 'high' ? 'medium' : 'low',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 7: 看跌价差策略 (Bear Put Spread)
 */
function generateBearPutSpread(spx, analysis, results) {
  const { keyLevels, marketBias, volatilityLevel } = analysis
  
  // 买入行权价：当前价格或略高
  const buyStrike = Math.round(spx / 5) * 5
  
  // 卖出行权价：目标价（必须低于买入价）
  const targetPrice = Math.min(
    keyLevels.zeroGamma, 
    keyLevels.oneSigmaLower * 1.3,
    spx - 20  // 确保至少低于当前价格 20 点
  )
  const sellStrike = Math.min(
    Math.round(targetPrice / 5) * 5,
    buyStrike - 25  // 确保价差至少 25 点
  )
  
  // 适用性评分
  let suitability = 30
  if (marketBias.includes('bearish')) suitability += 30
  if (analysis.priceVsZeroGamma === 'above') suitability += 20
  if (volatilityLevel === 'high') suitability += 15
  
  const spreadWidth = buyStrike - sellStrike
  const maxLoss = 200 // 假设净借方
  const maxProfit = spreadWidth * 100 - maxLoss
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '看跌价差策略',
    type: 'vertical_spread',
    direction: 'bearish',
    description: '有限风险的看跌策略，适合明确看跌但控制成本',
    suitability,
    strikes: {
      buy: buyStrike,
      sell: sellStrike
    },
    analysis: {
      spreadWidth: `${spreadWidth} 点`,
      maxProfit: `$${maxProfit}`,
      maxLoss: `$${maxLoss}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakeven: buyStrike - (maxLoss / 100)
    },
    reasoning: [
      `买入 ${buyStrike} Put，卖出 ${sellStrike} Put`,
      `目标价 ${sellStrike}，下跌空间 ${spreadWidth} 点`,
      `${marketBias.includes('bearish') ? '市场偏向看跌' : '中性偏空'}`,
      `有限风险 $${maxLoss}，最大收益 $${maxProfit}`
    ],
    recommendations: [
      `入场：价格显示下跌动能，跌破关键支撑位时`,
      `止损：价格突破 ${buyStrike + 15} 时平仓`,
      `目标：价格到达 ${sellStrike} 时实现最大利润`,
      `风险：负 Gamma 环境下跌可能加速，及时止盈`
    ],
    riskLevel: analysis.overallRisk === 'high' ? 'medium' : 'low',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 8: 跨式策略 (Straddle)
 */
function generateStraddle(spx, analysis, results) {
  const { volatilityLevel, gammaEnvironment } = analysis
  
  // 行权价：ATM
  const strike = Math.round(spx / 5) * 5
  
  // 适用性评分
  let suitability = 25
  if (volatilityLevel === 'low' && analysis.riskScore >= 3) suitability += 25 // 低 VIX 但预期波动
  if (gammaEnvironment === 'negative') suitability += 20 // 负 Gamma 放大波动
  if (Math.abs(spx - analysis.keyLevels.zeroGamma) < 20) suitability += 15 // 接近 Zero Gamma
  
  const maxLoss = 500 // 买入 Call + Put 成本
  const rewardRiskRatio = 2.0 // 假设大幅波动
  
  return {
    name: '跨式策略',
    type: 'straddle',
    direction: 'volatility',
    description: '预期大幅波动但方向不明，买入 ATM Call 和 Put',
    suitability,
    strikes: {
      strike: strike
    },
    analysis: {
      maxLoss: `$${maxLoss}`,
      maxProfit: '无限（理论上）',
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakevens: {
        lower: strike - (maxLoss / 100),
        upper: strike + (maxLoss / 100)
      }
    },
    reasoning: [
      `买入 ${strike} Call 和 ${strike} Put`,
      `预期价格大幅波动超过 ±${(maxLoss / 100).toFixed(0)} 点`,
      `${gammaEnvironment === 'negative' ? '负 Gamma 环境可能放大波动' : '正 Gamma 环境抑制波动，风险较高'}`,
      `适合重大事件前或接近 Zero Gamma 时`
    ],
    recommendations: [
      `入场：预期重大消息或技术突破时`,
      `止损：价格在 ${strike} ± 10 点范围内长时间震荡时平仓`,
      `目标：价格突破 ${strike + (maxLoss / 100)} 或 ${strike - (maxLoss / 100)} 后继续持有`,
      `风险：时间价值衰减快，不适合长期持有`
    ],
    riskLevel: 'high',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 9: 宽跨式策略 (Strangle)
 */
function generateStrangle(spx, analysis, results) {
  const { volatilityLevel, gammaEnvironment, keyLevels } = analysis
  
  // 行权价：OTM
  const putStrike = Math.round((spx - 20) / 5) * 5
  const callStrike = Math.round((spx + 20) / 5) * 5
  
  // 适用性评分
  let suitability = 30
  if (volatilityLevel === 'medium') suitability += 20
  if (gammaEnvironment === 'negative') suitability += 15
  if (analysis.marketBias === 'neutral') suitability += 10
  
  const maxLoss = 350 // 买入 OTM Call + Put 成本
  const rewardRiskRatio = 2.5
  
  return {
    name: '宽跨式策略',
    type: 'strangle',
    direction: 'volatility',
    description: '预期中等波动但方向不明，成本低于 Straddle',
    suitability,
    strikes: {
      putStrike: putStrike,
      callStrike: callStrike
    },
    analysis: {
      maxLoss: `$${maxLoss}`,
      maxProfit: '无限（理论上）',
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakevens: {
        lower: putStrike - (maxLoss / 100),
        upper: callStrike + (maxLoss / 100)
      }
    },
    reasoning: [
      `买入 ${putStrike} Put 和 ${callStrike} Call`,
      `预期价格波动超过 ±${(20 + maxLoss / 100).toFixed(0)} 点`,
      `成本低于 Straddle，适合中等波动预期`,
      `${gammaEnvironment === 'negative' ? '负 Gamma 可能放大波动' : '正 Gamma 抑制波动'}`
    ],
    recommendations: [
      `入场：预期波动但不确定方向时`,
      `止损：价格在 ${putStrike} - ${callStrike} 范围内长时间震荡`,
      `目标：价格突破盈亏平衡点后继续持有`,
      `优势：成本低于 Straddle，适合预算有限的交易者`
    ],
    riskLevel: 'medium',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 策略 10: 反向铁鹰策略 (Reverse Iron Condor)
 */
function generateReverseIronCondor(spx, analysis, results) {
  const { keyLevels, volatilityLevel, gammaEnvironment } = analysis
  
  // 反向铁鹰：买入 Put Spread + 买入 Call Spread
  // 预期突破当前区间
  
  const putBuyStrike = Math.round((spx - 30) / 5) * 5
  const putSellStrike = Math.round((spx - 50) / 5) * 5
  const callBuyStrike = Math.round((spx + 30) / 5) * 5
  const callSellStrike = Math.round((spx + 50) / 5) * 5
  
  // 适用性评分
  let suitability = 20
  if (volatilityLevel === 'low' && analysis.riskScore >= 4) suitability += 25
  if (gammaEnvironment === 'negative') suitability += 20
  if (Math.abs(spx - keyLevels.zeroGamma) < 15) suitability += 20
  
  const maxLoss = 300
  const maxProfit = 700
  const rewardRiskRatio = maxProfit / maxLoss
  
  return {
    name: '反向铁鹰策略',
    type: 'reverse_iron_condor',
    direction: 'breakout',
    description: '预期价格突破当前区间，适合低波动但预期突破的市场',
    suitability,
    strikes: {
      putBuy: putBuyStrike,
      putSell: putSellStrike,
      callBuy: callBuyStrike,
      callSell: callSellStrike
    },
    analysis: {
      maxLoss: `$${maxLoss}`,
      maxProfit: `$${maxProfit}`,
      rewardRiskRatio: rewardRiskRatio.toFixed(2),
      breakoutRange: `< ${putBuyStrike} 或 > ${callBuyStrike}`
    },
    reasoning: [
      `买入 ${putBuyStrike}/${putSellStrike} Put Spread`,
      `买入 ${callBuyStrike}/${callSellStrike} Call Spread`,
      `预期价格突破 ${putBuyStrike} 或 ${callBuyStrike}`,
      `${gammaEnvironment === 'negative' ? '负 Gamma 环境有利于突破' : '正 Gamma 环境不利，风险较高'}`
    ],
    recommendations: [
      `入场：价格接近 Zero Gamma，预期突破时`,
      `止损：价格在 ${putBuyStrike} - ${callBuyStrike} 范围内震荡时平仓`,
      `目标：价格突破后实现最大利润`,
      `风险：价格不突破则损失全部成本`
    ],
    riskLevel: 'high',
    rewardRiskRatio: rewardRiskRatio.toFixed(2)
  }
}

/**
 * 生成市场洞察
 */
export function generateMarketInsights(analysis) {
  const insights = []
  
  // 洞察 1: 价格与 Zero Gamma 的关系
  if (analysis.priceVsZeroGamma === 'below') {
    insights.push({
      type: 'warning',
      title: '价格低于 Zero Gamma',
      message: `当前价格在 Zero Gamma (${analysis.keyLevels.zeroGamma}) 下方 ${analysis.distanceToZeroGamma.toFixed(0)} 点。在负 Gamma 区域，做市商需要追涨杀跌，价格下跌可能加速。`,
      action: '建议使用保守型策略，或等待价格回到 Zero Gamma 上方'
    })
  } else if (analysis.priceVsZeroGamma === 'above' && analysis.distancePercent < 0.5) {
    insights.push({
      type: 'info',
      title: '价格接近 Zero Gamma',
      message: `当前价格在 Zero Gamma (${analysis.keyLevels.zeroGamma}) 上方仅 ${analysis.distanceToZeroGamma.toFixed(0)} 点 (${analysis.distancePercent}%)。这是关键转折点。`,
      action: '密切监控，价格可能在此附近震荡或突破'
    })
  }
  
  // 洞察 2: VIX 和 GEX 的一致性
  if (analysis.supportWithinSigma && analysis.resistanceWithinSigma) {
    insights.push({
      type: 'success',
      title: 'VIX 预测与 GEX 边界高度吻合',
      message: `Gamma 支撑位 (${analysis.keyLevels.gammaSupport}) 和阻力位 (${analysis.keyLevels.gammaResistance}) 都在 VIX 预测的 1σ 区间内。`,
      action: '这是高概率交易机会，推荐使用融合策略'
    })
  } else {
    insights.push({
      type: 'warning',
      title: 'VIX 预测与 GEX 边界存在差异',
      message: `GEX 边界与 VIX 预测不完全一致，市场可能存在不确定性。`,
      action: '使用更保守的边界，增加安全边际'
    })
  }
  
  // 洞察 3: 整体风险评估
  if (analysis.overallRisk === 'high') {
    insights.push({
      type: 'danger',
      title: '高风险市场环境',
      message: `风险评分 ${analysis.riskScore}/7。${analysis.volatilityLevel === 'high' || analysis.volatilityLevel === 'extreme' ? 'VIX 高企' : ''}${analysis.gammaEnvironment === 'negative' ? '，负 Gamma 环境' : ''}。`,
      action: '建议减少仓位，使用保守型策略，或观望等待更好时机'
    })
  } else if (analysis.overallRisk === 'low') {
    insights.push({
      type: 'success',
      title: '低风险市场环境',
      message: `风险评分 ${analysis.riskScore}/7。市场相对平静，适合期权卖方策略。`,
      action: '可以考虑适中型或激进型策略，提高收益'
    })
  }
  
  return insights
}

