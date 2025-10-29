function baseAllocation(risk){
  if(risk==="High") return { stocks:70, bonds:25, cash:5 };
  if(risk==="Low") return { stocks:45, bonds:45, cash:10 };
  return { stocks:60, bonds:35, cash:5 };
}
function adjustForBehavior(base, b){
  let {stocks,bonds,cash} = {...base};
  if(b.impulsivity>60){ const cut=10; stocks-=cut; bonds+=Math.round(cut*0.6); cash+=Math.round(cut*0.4); }
  if(b.discipline>75 && b.impulsivity<40){ stocks+=5; bonds-=3; cash-=2; }
  const sum = stocks+bonds+cash;
  stocks = Math.round((stocks/sum)*100); bonds = Math.round((bonds/sum)*100); cash = 100 - stocks - bonds;
  const rationale = `Adjusted for behavior: impulsivity=${b.impulsivity}, discipline=${b.discipline}.`;
  return { allocations:{stocks,bonds,cash}, rationale };
}
module.exports = { baseAllocation, adjustForBehavior };
