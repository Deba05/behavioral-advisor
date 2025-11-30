function engineerFeatures(txns, income){
  const months = new Map();
  for(const t of txns){
    const d = new Date(t.timestamp);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()+1}`;
    const b = months.get(key) || { expense:0, invest:0, equityInvest:0, lastInvest:undefined, gaps:[] };
    if(t.type==="expense") b.expense += t.amount;
    if(t.type==="invest"){
      b.invest += t.amount;
      if(t.assetClass==="equity") b.equityInvest += t.amount;
      if(b.lastInvest){ b.gaps.push((d.getTime()-b.lastInvest.getTime())/86400000); }
      b.lastInvest = d;
    }
    months.set(key,b);
  }
  const arr = Array.from(months.values());
  const avgExpense = arr.reduce((s,m)=>s+m.expense,0)/Math.max(1,arr.length);
  const overspendRatio = income>0 ? +(avgExpense/income).toFixed(2) : 0;
  const invests = arr.map(m=>m.invest);
  const mean = invests.reduce((s,x)=>s+x,0)/Math.max(1,invests.length);
  const variance = invests.reduce((s,x)=>s+(x-mean)**2,0)/Math.max(1,invests.length);
  const txnVolatility = +Math.sqrt(variance).toFixed(2);
  const gaps = arr.flatMap(m=>m.gaps);
  const meanInvestGapDays = +(gaps.reduce((s,x)=>s+x,0)/Math.max(1,gaps.length)).toFixed(1);
  const equityBias = +(arr.reduce((s,m)=>s+(m.invest>0?m.equityInvest/m.invest:0),0)/Math.max(1,arr.length)).toFixed(2);
  const dipBuying = 0;
  return { overspendRatio, txnVolatility, meanInvestGapDays, equityBias, dipBuying };
}

function scoreBehavior(f) {
  // Cap volatility into a reasonable range before using it
  const cappedVolatility = Math.min(f.txnVolatility, 50); // anything above 50 treated as 50

  const impulsivity = Math.min(
    100,
    Math.round(
      25 * f.overspendRatio +
        0.5 * cappedVolatility +              // MUCH smaller weight than before
        Math.max(0, 15 - f.meanInvestGapDays) // shorter gaps -> more impulsive
    )
  );

  const discipline = Math.max(
    0,
    Math.min(
      100,
      90 - Math.round(0.6 * impulsivity) +   // base from 90, subtract part of impulsivity
        (10 * Math.max(0, f.meanInvestGapDays - 7)) / 7 // longer gaps slightly reduce impulsivity effect
    )
  );

  const riskDrift = Math.round(100 * (f.equityBias - 0.6));

  const tags = [
    impulsivity > 60 ? "Impulsive" : undefined,
    discipline > 65 ? "Disciplined" : undefined,
    Math.abs(riskDrift) > 10 ? "Risk Drift" : undefined,
  ].filter(Boolean);

  console.log("scoreBehavior features:", f);
  console.log("scoreBehavior result:", { impulsivity, discipline, riskDrift, tags });

  return { impulsivity, discipline, riskDrift, tags };
}






module.exports = { engineerFeatures, scoreBehavior };


