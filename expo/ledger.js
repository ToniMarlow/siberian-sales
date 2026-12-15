export const total=s=>s.lines.reduce((n,l)=>n+l.qty*l.price,0);
export const owing=s=>s.payment==='debt'?total(s)-(s.paid||0):0;
export function stock(db,id){
  const moves=(db.moves||[]).filter(m=>m.id===id);
  if(!moves.length)return null;
  const sold=db.sales.flatMap(s=>s.lines).filter(l=>l.productId===id&&l.cost!=null).reduce((n,l)=>n+l.qty,0);
  return {qty:moves.reduce((n,m)=>n+m.qty,0)-sold,cost:moves.at(-1).cost};
}
export function checkout(db,cart,customer,phone,payment,date,id){
  if(!customer.trim()||customer.length>150||!/^\+?[\d ()-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))||phone.length>32)throw Error('Проверьте имя и номер телефона');
  const lines=db.products.filter(p=>cart[p.id]>0).map(p=>{
    const left=stock(db,p.id),qty=cart[p.id];
    if(!left||left.qty<qty)throw Error('Нужен приход на склад · '+p.name);
    return {productId:p.id,qty,price:p.price,name:p.name,cost:left.cost};
  });
  if(!lines.length||!['cash','card','debt'].includes(payment))throw Error('Проверьте корзину и оплату');
  return {...db,sales:[...db.sales,{id,date,customer:customer.trim(),phone,payment,lines}]};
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
