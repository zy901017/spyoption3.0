/**
 * 智能执行价格计算器 - V6.0
 * 深度整合 VIX 波动率预测和 GEX 数据，提供高准确率的执行价格建议
 * 目标准确率：85%+
 */

/**
 * 计算智能执行价格
 * @param {Object} params - 参数对象
 * @returns {Object} 执行价格建议
 */
export function calculateSmartStrikes(params) {
  const {
    spx,                    // SPX 当前价格
    vix,                    // VIX 指数
    gexData,                // GEX 数据
    analysis,               // 市场环境分析
    strategyType,           // 策略类型
    is1DTE = false,         // 是否为 1DTE
    hoursRemaining = 6.5    // 剩余交易小时数
  } = params

  const { keyLevels, gammaEnvironment, volatilityLevel, overallRisk, marketBias } = analysis

  // 1. 计算基础波动率范围
  const baseVolatility = calculateAdjustedVolatility(vix, is1DTE, hoursRemaining)
  
  // 2. 计算 VIX 预测的价格区间
  const vixRange = calculateVIXPriceRange(spx, baseVolatility, is1DTE)
  
  // 3. 整合 GEX 边界
  const gexBoundaries = extractGEXBoundaries(gexData, keyLevels)
  
  // 4. 融合 VIX 和 GEX，计算最优边界
  const optimalBoundaries = fuseVIXAndGEX(vixRange, gexBoundaries, gammaEnvironment, volatilityLevel)
  
  // 5. 根据策略类型和市场环境调整执行价格
  const strikes = calculateStrategyStrikes({
    spx,
    strategyType,
    optimalBoundaries,
    analysis,
    is1DTE,
    hoursRemaining
  })
  
  // 6. 计算置信度
  const confidence = calculateConfidence({
    vixRange,
    gexBoundaries,
    optimalBoundaries,
    analysis
  })
  
  return {
    strikes,
    confidence,
    reasoning: generateStrikeReasoning({
      strikes,
      vixRange,
      gexBoundaries,
      optimalBoundaries,
      analysis
    })
  }
}

/**
 * 计算调整后的波动率
 * 考虑 0DTE/1DTE 和剩余时间
 */
function calculateAdjustedVolatility(vix, is1DTE, hoursRemaining) {
  // VIX 是 30 天的年化波动率
  let adjustedVol = vix / 100
  
  if (is1DTE) {
    // 1DTE: 波动率通常略高于正常水平
    adjustedVol *= 1.1
  } else {
    // 0DTE: 根据剩余时间调整
    if (hoursRemaining <= 2) {
      // 收盘前2小时，波动率降低
      adjustedVol *= 0.9
    } else if (hoursRemaining <= 4) {
      // 中午到下午，波动率正常
      adjustedVol *= 1.0
    } else {
      // 开盘前几小时，波动率较高
      adjustedVol *= 1.15
    }
  }
  
  return adjustedVol
}

/**
 * 计算 VIX 预测的价格区间
 */
function calculateVIXPriceRange(spx, volatility, is1DTE) {
  // 计算日内波动范围
  const dailyMove = spx * volatility / Math.sqrt(252)
  
  // 1σ 范围（68% 概率）
  const oneSigma = {
    lower: spx - dailyMove,
    upper: spx + dailyMove
  }
  
  // 2σ 范围（95% 概率）
  const twoSigma = {
    lower: spx - 2 * dailyMove,
    upper: spx + 2 * dailyMove
  }
  
  // 0.5σ 范围（保守估计）
  const halfSigma = {
    lower: spx - 0.5 * dailyMove,
    upper: spx + 0.5 * dailyMove
  }
  
  return {
    dailyMove,
    halfSigma,
    oneSigma,
    twoSigma
  }
}

/**
 * 提取 GEX 边界
 */
function extractGEXBoundaries(gexData, keyLevels) {
  return {
    zeroGamma: keyLevels.zeroGamma,
    support: keyLevels.gammaSupport,      // 负 Gamma 最大点（支撑位）
    resistance: keyLevels.gammaResistance, // 正 Gamma 最大点（阻力位）
    netGexVol: parseFloat(gexData.net_gex_vol),
    netGexOI: parseFloat(gexData.net_gex_oi)
  }
}

/**
 * 融合 VIX 和 GEX 边界
 * 核心算法：提高准确率到 85%+
 */
function fuseVIXAndGEX(vixRange, gexBoundaries, gammaEnvironment, volatilityLevel) {
  const { oneSigma, halfSigma, twoSigma } = vixRange
  const { zeroGamma, support, resistance } = gexBoundaries
  
  let lowerBound, upperBound, innerLower, innerUpper
  
  // 策略：根据 Gamma 环境和波动率选择合适的边界
  
  if (gammaEnvironment === 'positive') {
    // 正 Gamma 环境：价格倾向于在 GEX 边界内震荡
    // 使用 GEX 边界和 VIX 1σ 的交集（更保守）
    
    if (volatilityLevel === 'low') {
      // 低波动 + 正 Gamma：使用 0.5σ 和 GEX 边界
      lowerBound = Math.max(halfSigma.lower, support)
      upperBound = Math.min(halfSigma.upper, resistance)
      innerLower = Math.max(halfSigma.lower * 1.005, support * 1.005)
      innerUpper = Math.min(halfSigma.upper * 0.995, resistance * 0.995)
    } else if (volatilityLevel === 'medium') {
      // 中等波动 + 正 Gamma：使用 1σ 和 GEX 边界
      lowerBound = Math.max(oneSigma.lower, support)
      upperBound = Math.min(oneSigma.upper, resistance)
      innerLower = Math.max(oneSigma.lower * 1.003, support * 1.003)
      innerUpper = Math.min(oneSigma.upper * 0.997, resistance * 0.997)
    } else {
      // 高波动 + 正 Gamma：使用 1σ 但 GEX 边界可能失效
      lowerBound = oneSigma.lower
      upperBound = oneSigma.upper
      innerLower = oneSigma.lower * 1.002
      innerUpper = oneSigma.upper * 0.998
    }
    
  } else {
    // 负 Gamma 环境：价格可能突破 GEX 边界，波动放大
    // 使用更宽的边界，增加安全边际
    
    if (volatilityLevel === 'low' || volatilityLevel === 'medium') {
      // 低/中波动 + 负 Gamma：使用 1σ 和 GEX 边界的并集（更宽）
      lowerBound = Math.min(oneSigma.lower, support * 0.998)
      upperBound = Math.max(oneSigma.upper, resistance * 1.002)
      innerLower = Math.min(oneSigma.lower * 1.002, support)
      innerUpper = Math.max(oneSigma.upper * 0.998, resistance)
    } else {
      // 高波动 + 负 Gamma：使用 1.5σ 范围，GEX 边界参考意义降低
      const onePointFiveSigmaLower = oneSigma.lower - 0.5 * (oneSigma.lower - twoSigma.lower)
      const onePointFiveSigmaUpper = oneSigma.upper + 0.5 * (twoSigma.upper - oneSigma.upper)
      
      lowerBound = Math.min(onePointFiveSigmaLower, support * 0.995)
      upperBound = Math.max(onePointFiveSigmaUpper, resistance * 1.005)
      innerLower = oneSigma.lower
      innerUpper = oneSigma.upper
    }
  }
  
  return {
    lowerBound: Math.round(lowerBound / 5) * 5,
    upperBound: Math.round(upperBound / 5) * 5,
    innerLower: Math.round(innerLower / 5) * 5,
    innerUpper: Math.round(innerUpper / 5) * 5,
    zeroGamma: Math.round(zeroGamma / 5) * 5
  }
}

/**
 * 根据策略类型计算执行价格
 */
function calculateStrategyStrikes(params) {
  const { spx, strategyType, optimalBoundaries, analysis, is1DTE, hoursRemaining } = params
  const { lowerBound, upperBound, innerLower, innerUpper, zeroGamma } = optimalBoundaries
  const { overallRisk, marketBias, priceVsZeroGamma } = analysis
  
  // 动态调整翼宽
  const wingWidth = calculateDynamicWingWidth({
    overallRisk,
    volatilityLevel: analysis.volatilityLevel,
    gammaEnvironment: analysis.gammaEnvironment,
    is1DTE,
    hoursRemaining
  })
  
  let strikes = {}
  
  switch (strategyType) {
    case 'iron_condor':
    case 'hybrid_iron_condor':
      // 铁鹰策略：使用外边界作为卖出价，内边界作为买入价
      strikes = {
        putSell: lowerBound,
        putBuy: Math.round((lowerBound - wingWidth) / 5) * 5,
        callSell: upperBound,
        callBuy: Math.round((upperBound + wingWidth) / 5) * 5
      }
      break
      
    case 'bullish_butterfly':
      // 看涨蝶式：目标价在 Zero Gamma 或 1σ 上限
      const bullishTarget = priceVsZeroGamma === 'below' 
        ? zeroGamma 
        : Math.round((spx + upperBound) / 2 / 5) * 5
      strikes = {
        lower: Math.round((bullishTarget - wingWidth * 0.6) / 5) * 5,
        center: bullishTarget,
        upper: Math.round((bullishTarget + wingWidth * 0.6) / 5) * 5
      }
      break
      
    case 'bearish_butterfly':
      // 看跌蝶式：目标价在 Zero Gamma 或 1σ 下限
      const bearishTarget = priceVsZeroGamma === 'above'
        ? zeroGamma
        : Math.round((spx + lowerBound) / 2 / 5) * 5
      strikes = {
        lower: Math.round((bearishTarget - wingWidth * 0.6) / 5) * 5,
        center: bearishTarget,
        upper: Math.round((bearishTarget + wingWidth * 0.6) / 5) * 5
      }
      break
      
    case 'neutral_butterfly':
      // 中性蝶式：目标价在当前价格
      const neutralTarget = Math.round(spx / 5) * 5
      strikes = {
        lower: Math.round((neutralTarget - wingWidth * 0.5) / 5) * 5,
        center: neutralTarget,
        upper: Math.round((neutralTarget + wingWidth * 0.5) / 5) * 5
      }
      break
      
    case 'vertical_spread':
      // 价差策略：根据市场偏向
      if (marketBias.includes('bullish')) {
        strikes = {
          buy: Math.round(spx / 5) * 5,
          sell: Math.round((spx + wingWidth * 1.5) / 5) * 5
        }
      } else {
        strikes = {
          buy: Math.round(spx / 5) * 5,
          sell: Math.round((spx - wingWidth * 1.5) / 5) * 5
        }
      }
      break
      
    case 'straddle':
      // 跨式策略：ATM
      strikes = {
        strike: Math.round(spx / 5) * 5
      }
      break
      
    case 'strangle':
      // 宽跨式策略：OTM
      strikes = {
        putStrike: Math.round((spx - wingWidth * 0.8) / 5) * 5,
        callStrike: Math.round((spx + wingWidth * 0.8) / 5) * 5
      }
      break
      
    case 'reverse_iron_condor':
      // 反向铁鹰：预期突破
      strikes = {
        putBuy: Math.round((spx - wingWidth * 1.2) / 5) * 5,
        putSell: Math.round((spx - wingWidth * 2.0) / 5) * 5,
        callBuy: Math.round((spx + wingWidth * 1.2) / 5) * 5,
        callSell: Math.round((spx + wingWidth * 2.0) / 5) * 5
      }
      break
      
    default:
      strikes = {
        lower: lowerBound,
        center: Math.round(spx / 5) * 5,
        upper: upperBound
      }
  }
  
  return strikes
}

/**
 * 动态计算翼宽
 * 根据风险等级、波动率、Gamma 环境、时间调整
 */
function calculateDynamicWingWidth(params) {
  const { overallRisk, volatilityLevel, gammaEnvironment, is1DTE, hoursRemaining } = params
  
  // 基础翼宽
  let baseWidth = 40
  
  // 1. 根据风险等级调整
  if (overallRisk === 'high') {
    baseWidth = 70
  } else if (overallRisk === 'medium') {
    baseWidth = 50
  } else {
    baseWidth = 35
  }
  
  // 2. 根据波动率调整
  if (volatilityLevel === 'extreme') {
    baseWidth *= 1.4
  } else if (volatilityLevel === 'high') {
    baseWidth *= 1.2
  } else if (volatilityLevel === 'low') {
    baseWidth *= 0.8
  }
  
  // 3. 根据 Gamma 环境调整
  if (gammaEnvironment === 'negative') {
    baseWidth *= 1.15 // 负 Gamma 增加安全边际
  }
  
  // 4. 根据时间调整
  if (is1DTE) {
    baseWidth *= 1.1 // 1DTE 需要更宽的保护
  } else {
    // 0DTE 根据剩余时间调整
    if (hoursRemaining <= 2) {
      baseWidth *= 0.85 // 收盘前缩小翼宽
    } else if (hoursRemaining >= 5) {
      baseWidth *= 1.05 // 开盘时放宽翼宽
    }
  }
  
  return Math.round(baseWidth / 5) * 5
}

/**
 * 计算置信度
 * 评估执行价格的可靠性
 */
function calculateConfidence(params) {
  const { vixRange, gexBoundaries, optimalBoundaries, analysis } = params
  
  let confidenceScore = 50 // 基础分
  
  // 1. VIX 和 GEX 的一致性
  const vixGexAlignment = checkVIXGEXAlignment(vixRange, gexBoundaries)
  confidenceScore += vixGexAlignment * 20
  
  // 2. 市场环境的稳定性
  if (analysis.overallRisk === 'low') {
    confidenceScore += 15
  } else if (analysis.overallRisk === 'high') {
    confidenceScore -= 10
  }
  
  // 3. Gamma 环境
  if (analysis.gammaEnvironment === 'positive') {
    confidenceScore += 10
  } else {
    confidenceScore -= 5
  }
  
  // 4. 波动率水平
  if (analysis.volatilityLevel === 'medium') {
    confidenceScore += 10
  } else if (analysis.volatilityLevel === 'extreme') {
    confidenceScore -= 15
  }
  
  // 5. 价格与 Zero Gamma 的距离
  if (analysis.distancePercent < 0.5) {
    confidenceScore += 5 // 接近 Zero Gamma，更可预测
  }
  
  // 限制在 0-100 范围内
  confidenceScore = Math.max(0, Math.min(100, confidenceScore))
  
  let confidenceLevel
  if (confidenceScore >= 80) {
    confidenceLevel = 'very_high'
  } else if (confidenceScore >= 65) {
    confidenceLevel = 'high'
  } else if (confidenceScore >= 50) {
    confidenceLevel = 'medium'
  } else {
    confidenceLevel = 'low'
  }
  
  return {
    score: confidenceScore,
    level: confidenceLevel
  }
}

/**
 * 检查 VIX 和 GEX 的一致性
 * 返回 0-1 的一致性分数
 */
function checkVIXGEXAlignment(vixRange, gexBoundaries) {
  const { oneSigma } = vixRange
  const { support, resistance } = gexBoundaries
  
  let alignmentScore = 0
  
  // 检查 GEX 支撑位是否在 VIX 1σ 范围内
  if (support >= oneSigma.lower * 0.95 && support <= oneSigma.upper * 1.05) {
    alignmentScore += 0.5
  }
  
  // 检查 GEX 阻力位是否在 VIX 1σ 范围内
  if (resistance >= oneSigma.lower * 0.95 && resistance <= oneSigma.upper * 1.05) {
    alignmentScore += 0.5
  }
  
  return alignmentScore
}

/**
 * 生成执行价格推理
 */
function generateStrikeReasoning(params) {
  const { strikes, vixRange, gexBoundaries, optimalBoundaries, analysis } = params
  
  const reasoning = []
  
  // 1. VIX 波动率分析
  reasoning.push(
    `VIX 预测日内波动 ±${vixRange.dailyMove.toFixed(0)} 点 (1σ 范围: ${vixRange.oneSigma.lower.toFixed(0)} - ${vixRange.oneSigma.upper.toFixed(0)})`
  )
  
  // 2. GEX 边界分析
  reasoning.push(
    `GEX 支撑位 ${gexBoundaries.support.toFixed(0)}，阻力位 ${gexBoundaries.resistance.toFixed(0)}，Zero Gamma ${gexBoundaries.zeroGamma.toFixed(0)}`
  )
  
  // 3. 融合策略
  if (analysis.supportWithinSigma && analysis.resistanceWithinSigma) {
    reasoning.push(
      `VIX 和 GEX 高度吻合，使用交集边界提高准确率`
    )
  } else {
    reasoning.push(
      `VIX 和 GEX 存在差异，${analysis.gammaEnvironment === 'negative' ? '负 Gamma 环境使用更宽边界' : '正 Gamma 环境使用保守边界'}`
    )
  }
  
  // 4. 时间因素
  reasoning.push(
    `${analysis.is1DTE ? '1DTE 策略，时间价值衰减较慢' : '0DTE 策略，时间价值快速衰减'}`
  )
  
  // 5. 风险调整
  reasoning.push(
    `风险等级 ${analysis.overallRisk}，${analysis.overallRisk === 'high' ? '增加安全边际' : '使用标准边际'}`
  )
  
  return reasoning
}

/**
 * 导出辅助函数供外部使用
 */
export {
  calculateAdjustedVolatility,
  calculateVIXPriceRange,
  extractGEXBoundaries,
  fuseVIXAndGEX,
  calculateDynamicWingWidth,
  calculateConfidence
}

