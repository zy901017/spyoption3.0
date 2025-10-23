/**
 * 策略定价集成模块 - V6.0
 * 将 Black-Scholes 定价与智能策略生成器集成
 * 提供准确的期权价格和盈亏计算
 */

import { 
  blackScholes, 
  vixToSigma, 
  hoursToYears, 
  calculateStrategyPricing,
  calculateGreeks 
} from './blackScholes.js';

/**
 * 为策略添加 Black-Scholes 定价
 * @param {Object} strategy - 策略对象
 * @param {number} spx - SPX 当前价格
 * @param {number} vix - VIX 指数
 * @param {number} hoursRemaining - 剩余交易小时数
 * @param {boolean} is1DTE - 是否为 1DTE
 * @returns {Object} 包含定价信息的策略对象
 */
export function addPricingToStrategy(strategy, spx, vix, hoursRemaining, is1DTE = false) {
  const daysToExpiry = is1DTE ? 1 : 0;
  
  try {
    // 使用 Black-Scholes 计算策略定价
    const pricing = calculateStrategyPricing(
      strategy,
      spx,
      vix,
      hoursRemaining,
      daysToExpiry
    );
    
    // 计算希腊字母（针对主要行权价）
    const greeks = calculateStrategyGreeks(strategy, spx, vix, hoursRemaining, daysToExpiry);
    
    // 更新策略对象
    return {
      ...strategy,
      pricing: {
        ...pricing,
        greeks,
        calculationMethod: 'Black-Scholes',
        timestamp: new Date().toISOString()
      },
      // 更新 analysis 中的价格信息
      analysis: {
        ...strategy.analysis,
        maxProfit: `$${pricing.maxProfit}`,
        maxLoss: `$${pricing.maxLoss}`,
        rewardRiskRatio: pricing.rewardRiskRatio,
        netCost: `$${Math.abs(pricing.netCost)}`,
        costType: pricing.netCost > 0 ? 'debit' : 'credit'
      }
    };
  } catch (error) {
    console.error('Error calculating pricing for strategy:', strategy.name, error);
    
    // 如果定价失败，返回原策略（使用估算值）
    return {
      ...strategy,
      pricing: {
        error: error.message,
        calculationMethod: 'Estimated',
        timestamp: new Date().toISOString()
      }
    };
  }
}

/**
 * 批量为多个策略添加定价
 */
export function addPricingToStrategies(strategies, spx, vix, hoursRemaining, is1DTE = false) {
  return strategies.map(strategy => 
    addPricingToStrategy(strategy, spx, vix, hoursRemaining, is1DTE)
  );
}

/**
 * 计算策略的希腊字母
 */
function calculateStrategyGreeks(strategy, spx, vix, hoursRemaining, daysToExpiry) {
  const T = hoursToYears(hoursRemaining);
  const sigma = vixToSigma(vix, daysToExpiry);
  const r = 0.05;
  
  let totalDelta = 0;
  let totalGamma = 0;
  let totalTheta = 0;
  let totalVega = 0;
  
  try {
    switch (strategy.type) {
      case 'iron_condor':
      case 'hybrid_iron_condor':
        // 铁鹰：卖出 Put Spread + 卖出 Call Spread
        const { putBuy, putSell, callSell, callBuy } = strategy.strikes;
        
        // Put Spread Greeks
        const putSellGreeks = calculateGreeks(spx, putSell, T, r, sigma, 'put');
        const putBuyGreeks = calculateGreeks(spx, putBuy, T, r, sigma, 'put');
        
        totalDelta += -parseFloat(putSellGreeks.delta) + parseFloat(putBuyGreeks.delta);
        totalGamma += -parseFloat(putSellGreeks.gamma) + parseFloat(putBuyGreeks.gamma);
        totalTheta += -parseFloat(putSellGreeks.theta) + parseFloat(putBuyGreeks.theta);
        totalVega += -parseFloat(putSellGreeks.vega) + parseFloat(putBuyGreeks.vega);
        
        // Call Spread Greeks
        const callSellGreeks = calculateGreeks(spx, callSell, T, r, sigma, 'call');
        const callBuyGreeks = calculateGreeks(spx, callBuy, T, r, sigma, 'call');
        
        totalDelta += -parseFloat(callSellGreeks.delta) + parseFloat(callBuyGreeks.delta);
        totalGamma += -parseFloat(callSellGreeks.gamma) + parseFloat(callBuyGreeks.gamma);
        totalTheta += -parseFloat(callSellGreeks.theta) + parseFloat(callBuyGreeks.theta);
        totalVega += -parseFloat(callSellGreeks.vega) + parseFloat(callBuyGreeks.vega);
        break;
        
      case 'bullish_butterfly':
      case 'bearish_butterfly':
      case 'neutral_butterfly':
        // 蝶式：买入 1 下翼 + 卖出 2 中心 + 买入 1 上翼
        const { lower, center, upper } = strategy.strikes;
        const optionType = strategy.direction === 'bearish' ? 'put' : 'call';
        
        const lowerGreeks = calculateGreeks(spx, lower, T, r, sigma, optionType);
        const centerGreeks = calculateGreeks(spx, center, T, r, sigma, optionType);
        const upperGreeks = calculateGreeks(spx, upper, T, r, sigma, optionType);
        
        totalDelta = parseFloat(lowerGreeks.delta) - 2 * parseFloat(centerGreeks.delta) + parseFloat(upperGreeks.delta);
        totalGamma = parseFloat(lowerGreeks.gamma) - 2 * parseFloat(centerGreeks.gamma) + parseFloat(upperGreeks.gamma);
        totalTheta = parseFloat(lowerGreeks.theta) - 2 * parseFloat(centerGreeks.theta) + parseFloat(upperGreeks.theta);
        totalVega = parseFloat(lowerGreeks.vega) - 2 * parseFloat(centerGreeks.vega) + parseFloat(upperGreeks.vega);
        break;
        
      case 'vertical_spread':
        // 价差：买入 1 + 卖出 1
        const { buy, sell } = strategy.strikes;
        const spreadType = strategy.direction === 'bullish' ? 'call' : 'put';
        
        const buyGreeks = calculateGreeks(spx, buy, T, r, sigma, spreadType);
        const sellGreeks = calculateGreeks(spx, sell, T, r, sigma, spreadType);
        
        totalDelta = parseFloat(buyGreeks.delta) - parseFloat(sellGreeks.delta);
        totalGamma = parseFloat(buyGreeks.gamma) - parseFloat(sellGreeks.gamma);
        totalTheta = parseFloat(buyGreeks.theta) - parseFloat(sellGreeks.theta);
        totalVega = parseFloat(buyGreeks.vega) - parseFloat(sellGreeks.vega);
        break;
        
      case 'straddle':
        // 跨式：买入 ATM Call + 买入 ATM Put
        const { strike } = strategy.strikes;
        
        const callGreeks = calculateGreeks(spx, strike, T, r, sigma, 'call');
        const putGreeks = calculateGreeks(spx, strike, T, r, sigma, 'put');
        
        totalDelta = parseFloat(callGreeks.delta) + parseFloat(putGreeks.delta);
        totalGamma = parseFloat(callGreeks.gamma) + parseFloat(putGreeks.gamma);
        totalTheta = parseFloat(callGreeks.theta) + parseFloat(putGreeks.theta);
        totalVega = parseFloat(callGreeks.vega) + parseFloat(putGreeks.vega);
        break;
        
      case 'strangle':
        // 宽跨式：买入 OTM Call + 买入 OTM Put
        const { putStrike, callStrike } = strategy.strikes;
        
        const strangleCallGreeks = calculateGreeks(spx, callStrike, T, r, sigma, 'call');
        const stranglePutGreeks = calculateGreeks(spx, putStrike, T, r, sigma, 'put');
        
        totalDelta = parseFloat(strangleCallGreeks.delta) + parseFloat(stranglePutGreeks.delta);
        totalGamma = parseFloat(strangleCallGreeks.gamma) + parseFloat(stranglePutGreeks.gamma);
        totalTheta = parseFloat(strangleCallGreeks.theta) + parseFloat(stranglePutGreeks.theta);
        totalVega = parseFloat(strangleCallGreeks.vega) + parseFloat(stranglePutGreeks.vega);
        break;
        
      default:
        // 未知策略类型，返回零值
        break;
    }
    
    return {
      delta: totalDelta.toFixed(4),
      gamma: totalGamma.toFixed(6),
      theta: totalTheta.toFixed(4),
      vega: totalVega.toFixed(4),
      description: {
        delta: 'Delta: 价格变动 $1 时策略价值变化',
        gamma: 'Gamma: Delta 的变化率',
        theta: 'Theta: 每天时间衰减',
        vega: 'Vega: 波动率变化 1% 时策略价值变化'
      }
    };
  } catch (error) {
    console.error('Error calculating Greeks:', error);
    return {
      delta: '0.0000',
      gamma: '0.000000',
      theta: '0.0000',
      vega: '0.0000',
      error: error.message
    };
  }
}

/**
 * 计算单个期权的价格
 */
export function calculateOptionPrice(spx, strike, vix, hoursRemaining, optionType = 'call', is1DTE = false) {
  const daysToExpiry = is1DTE ? 1 : 0;
  const T = hoursToYears(hoursRemaining);
  const sigma = vixToSigma(vix, daysToExpiry);
  const r = 0.05;
  
  const price = blackScholes(spx, strike, T, r, sigma, optionType);
  const greeks = calculateGreeks(spx, strike, T, r, sigma, optionType);
  
  return {
    price: price.toFixed(2),
    greeks,
    parameters: {
      underlyingPrice: spx,
      strike,
      timeToExpiry: T.toFixed(4) + ' years',
      volatility: (sigma * 100).toFixed(2) + '%',
      riskFreeRate: (r * 100).toFixed(2) + '%',
      optionType
    }
  };
}

/**
 * 比较策略的盈亏平衡点
 */
export function calculateBreakevens(strategy, spx, vix, hoursRemaining, is1DTE = false) {
  const pricedStrategy = addPricingToStrategy(strategy, spx, vix, hoursRemaining, is1DTE);
  
  let breakevens = [];
  
  switch (strategy.type) {
    case 'iron_condor':
    case 'hybrid_iron_condor':
      const { putSell, callSell } = strategy.strikes;
      const credit = pricedStrategy.pricing.totalCredit / 100;
      
      breakevens = [
        { point: putSell - credit, type: 'lower' },
        { point: callSell + credit, type: 'upper' }
      ];
      break;
      
    case 'bullish_butterfly':
    case 'bearish_butterfly':
    case 'neutral_butterfly':
      const { lower, upper } = strategy.strikes;
      const debit = pricedStrategy.pricing.totalDebit / 100;
      
      breakevens = [
        { point: lower + debit, type: 'lower' },
        { point: upper - debit, type: 'upper' }
      ];
      break;
      
    case 'vertical_spread':
      const spreadDebit = pricedStrategy.pricing.totalDebit / 100;
      
      if (strategy.direction === 'bullish') {
        breakevens = [{ point: strategy.strikes.buy + spreadDebit, type: 'single' }];
      } else {
        breakevens = [{ point: strategy.strikes.buy - spreadDebit, type: 'single' }];
      }
      break;
      
    case 'straddle':
    case 'strangle':
      const straddleDebit = pricedStrategy.pricing.totalDebit / 100;
      const centerPoint = strategy.type === 'straddle' 
        ? strategy.strikes.strike 
        : (strategy.strikes.putStrike + strategy.strikes.callStrike) / 2;
      
      breakevens = [
        { point: centerPoint - straddleDebit, type: 'lower' },
        { point: centerPoint + straddleDebit, type: 'upper' }
      ];
      break;
  }
  
  return breakevens.map(be => ({
    ...be,
    point: Math.round(be.point * 100) / 100,
    distance: Math.abs(be.point - spx).toFixed(2),
    percentage: ((Math.abs(be.point - spx) / spx) * 100).toFixed(2) + '%'
  }));
}

/**
 * 生成策略的盈亏图数据
 */
export function generateProfitLossChart(strategy, spx, vix, hoursRemaining, is1DTE = false) {
  const pricedStrategy = addPricingToStrategy(strategy, spx, vix, hoursRemaining, is1DTE);
  const priceRange = [];
  const profitLoss = [];
  
  // 生成价格范围（当前价格 ±10%）
  const minPrice = spx * 0.9;
  const maxPrice = spx * 1.1;
  const step = (maxPrice - minPrice) / 100;
  
  for (let price = minPrice; price <= maxPrice; price += step) {
    priceRange.push(Math.round(price));
    
    // 计算该价格下的盈亏
    const pl = calculateProfitLossAtPrice(strategy, price, pricedStrategy.pricing);
    profitLoss.push(pl);
  }
  
  return {
    priceRange,
    profitLoss,
    currentPrice: spx,
    maxProfit: pricedStrategy.pricing.maxProfit,
    maxLoss: pricedStrategy.pricing.maxLoss
  };
}

/**
 * 计算特定价格下的盈亏
 */
function calculateProfitLossAtPrice(strategy, price, pricing) {
  // 简化计算：基于策略类型和行权价
  // 实际应用中可以更精确地计算每个期权的内在价值
  
  switch (strategy.type) {
    case 'iron_condor':
    case 'hybrid_iron_condor':
      const { putBuy, putSell, callSell, callBuy } = strategy.strikes;
      
      if (price <= putBuy) {
        return -pricing.maxLoss;
      } else if (price >= callBuy) {
        return -pricing.maxLoss;
      } else if (price >= putSell && price <= callSell) {
        return pricing.maxProfit;
      } else {
        // 在盈亏平衡点之间线性插值
        if (price < putSell) {
          const ratio = (price - putBuy) / (putSell - putBuy);
          return -pricing.maxLoss + ratio * (pricing.maxProfit + pricing.maxLoss);
        } else {
          const ratio = (callBuy - price) / (callBuy - callSell);
          return -pricing.maxLoss + ratio * (pricing.maxProfit + pricing.maxLoss);
        }
      }
      
    case 'bullish_butterfly':
    case 'bearish_butterfly':
    case 'neutral_butterfly':
      const { lower, center, upper } = strategy.strikes;
      
      if (price <= lower || price >= upper) {
        return -pricing.maxLoss;
      } else if (price === center) {
        return pricing.maxProfit;
      } else {
        // 线性插值
        if (price < center) {
          const ratio = (price - lower) / (center - lower);
          return -pricing.maxLoss + ratio * (pricing.maxProfit + pricing.maxLoss);
        } else {
          const ratio = (upper - price) / (upper - center);
          return -pricing.maxLoss + ratio * (pricing.maxProfit + pricing.maxLoss);
        }
      }
      
    default:
      return 0;
  }
}

