'use strict';

function normalizePricingSettings(input={}) {
  const mode=input.mode==='percentage'?'percentage':'normal';
  const raw=Number(input.markupPercent);
  const markupPercent=Number.isFinite(raw)?Math.min(500,Math.max(0,raw)):0;
  return {mode,markupPercent:Number(markupPercent.toFixed(2))};
}

function calculateCustomerPrice(basePrice, settings={}) {
  if(basePrice===null||basePrice===undefined||basePrice==='')return null;
  const base=Number(basePrice);
  if(!Number.isFinite(base)||base<=0)return null;
  const config=normalizePricingSettings(settings);
  const result=config.mode==='percentage'?base*(1+config.markupPercent/100):base;
  return Number(result.toFixed(2));
}

module.exports={normalizePricingSettings,calculateCustomerPrice};
