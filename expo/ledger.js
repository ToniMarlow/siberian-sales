export const total=s=>s.lines.reduce((n,l)=>n+l.qty*l.price,0);
export const owing=s=>s.payment==='debt'?total(s)-(s.paid||0):0;
export function stock(db,id){
  const moves=(db.moves||[]).filter(m=>m.id===id);
  if(!moves.length)return null;
  const sold=db.sales.flatMap(s=>s.lines).filter(l=>l.productId===id&&l.cost!=null).reduce((n,l)=>n+l.qty,0);
  return {qty:moves.reduce((n,m)=>n+m.qty,0)-sold,cost:moves.at(-1).cost};
}
export function saleAmount(input,base){
  if(!input)return base;
  if(!/^(?:\d+|\d{1,3}(?:[ ,\u00a0\u202f]\d{3})+)$/.test(input))return null;
  const n=Number(input.replace(/\D/g,''));
  return Number.isSafeInteger(n)&&n>0?n:null;
}
export function priced(lines,input){
  const base=total({lines}),target=saleAmount(input,base);
  if(target===null)throw Error('Введите сумму продажи в целых сумах больше нуля');
  if(target===base)return lines;
  const weight=base||lines.reduce((n,l)=>n+l.qty,0);
  if(!Number.isSafeInteger(weight)||!Number.isSafeInteger(base))throw Error('Слишком большая сумма');
  // Round cumulative shares so that all line totals add up exactly.
  const divisor=BigInt(weight);
  let cumulative=0,previous=0;
  return lines.flatMap(l=>{
    cumulative+=l.qty*(base?l.price:1);
    const through=Number((BigInt(cumulative)*BigInt(target)+divisor/BigInt(2))/divisor);
    const share=through-previous;
    previous=through;
    const price=Math.floor(share/l.qty),extra=share%l.qty;
    if(price+(extra?1:0)>999999999)throw Error('Цена за единицу превышает 999 999 999 сум');
    const parts=[{...l,price,qty:l.qty-extra}];
    if(extra)parts.push({...l,qty:extra,price:price+1});
    return parts;
  });
}
export function checkout(db,cart,customer,phone,payment,date,id,input=''){
  if(!customer.trim()||customer.length>150||!/^\+?[\d ()-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))||phone.length>32)throw Error('Проверьте имя и номер телефона');
  const lines=db.products.filter(p=>cart[p.id]>0).map(p=>{
    const left=stock(db,p.id),qty=cart[p.id];
    if(!left||left.qty<qty)throw Error('Нужен приход на склад · '+p.name);
    return {productId:p.id,qty,price:p.price,name:p.name,cost:left.cost};
  });
  if(!lines.length||!['cash','card','debt'].includes(payment))throw Error('Проверьте корзину и оплату');
  return {...db,sales:[...db.sales,{id,date,customer:customer.trim(),phone,payment,lines:priced(lines,input)}]};
}
export function overview(db,period,now=new Date()){
  const start=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
  if(period===1)start.setDate(start.getDate()-(start.getDay()+6)%7);
  if(period===2)start.setDate(1);
  const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const days=new Map();
  while(key(start)<=key(now)){days.set(key(start),0);start.setDate(start.getDate()+1)}
  const expenses=(db.expenses||[]).filter(e=>days.has(e.date)).reduce((n,e)=>n+e.value,0);
  let debt=0,revenue=0,cost=0,unknown=false;
  for(const s of db.sales){
    debt+=owing(s);
    if(!days.has(s.date))continue;
    revenue+=total(s);
    days.set(s.date,days.get(s.date)+total(s));
    for(const l of s.lines){if(l.cost==null)unknown=true;else cost+=l.qty*l.cost}
  }
  return {debt,revenue,expenses,profit:unknown?null:revenue-cost-expenses,values:[...days.values()]};
}
