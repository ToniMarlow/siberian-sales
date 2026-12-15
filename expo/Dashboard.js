import React,{useState,useEffect,useRef} from 'react';
import {Animated,Pressable,Text,View,TextInput,Image,ScrollView,Alert,BackHandler,KeyboardAvoidingView} from 'react-native';
import {stock,total,owing,checkout,overview} from './ledger';
const money=n=>n==null?'Нет себестоимости':String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' сум';
const glass={backgroundColor:'#112e2888',borderWidth:1,borderColor:'#a6ffdf44',borderTopColor:'#dcfff4aa',borderRadius:24,padding:16,gap:10};
const row={flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:6,flexWrap:'wrap'};
function T({children,s=16,color='white'}){return <Text style={{color,fontWeight:s>18?'700':'500',fontSize:s}}>{children}</Text>}
function Field({v,set,label,type='default'}){return <TextInput style={{...glass,color:'white',fontSize:17}} placeholderTextColor="#abbdb8" placeholder={label} accessibilityLabel={label} keyboardType={type} value={v} onChangeText={set}/>}
const names=['Главная','Каталог','Корзина','Клиенты','Профиль','Склад','Клиент','Оплата','Расходы'];
export default function Dashboard({db,photos,save,open,busy}) {
 const [page,go]=useState(0),[period,select]=useState(2),[cart,set]=useState({}),[q,search]=useState('');
 const [name,customer]=useState(''),[phone,number]=useState(''),[payment,pay]=useState('cash');
 const [item,pick]=useState(''),[qty,count]=useState(''),[cost,price]=useState(''),[note,write]=useState(''),[value,amount]=useState('');
 const [part,edit]=useState({}),fade=useRef(new Animated.Value(0)).current;
 const back=()=>go(({6:2,7:6,5:4,8:4,2:1})[page]??0);
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(!page)return false;back();return true});return ()=>sub.remove()},[page]);
 useEffect(()=>{fade.setValue(0);const a=Animated.timing(fade,{toValue:1,duration:185,useNativeDriver:true});a.start();return ()=>a.stop()},[page,period]);
 if(!db)return <View style={{position:'absolute',inset:0,backgroundColor:'#020d09',justifyContent:'center',padding:30}}><Pressable onPress={()=>open('settings')}><T>Открыть настройки и резервные копии</T></Pressable></View>;
 const accent=db.accent||'#84ffda',hidden=db.hidden||[];
 const btn=(label,fn,on=false,key=label)=><Pressable key={key} disabled={busy} accessibilityRole="button" onPress={()=>{try{fn()}catch(e){Alert.alert('Проверьте данные',e.message)}}} style={({pressed})=>({paddingVertical:13,paddingHorizontal:11,borderRadius:28,backgroundColor:on?accent:'#ffffff0d',opacity:pressed||busy?0.6:1,transform:[{scale:pressed?0.95:1}]})}><Text style={{textAlign:'center',fontSize:16,fontWeight:'600',color:on?'#021810':accent}}>{label}</Text></Pressable>;
 const date=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 const stats=overview(db,period),max=Math.max(...stats.values,1);
 const products=db.products, basket=products.filter(p=>cart[p.id]>0),sum=basket.reduce((a,p)=>a+p.price*cart[p.id],0);
 const low=products.filter(p=>(stock(db,p.id)?.qty??Infinity)<=2);
 const photo=(p,size)=><View style={{width:'100%',height:size,backgroundColor:'#f5f7f6',borderRadius:20,overflow:'hidden',justifyContent:'center'}}>{photos[p.id]?<Image resizeMode="contain" style={{width:'100%',height:'96%'}} source={{uri:photos[p.id]}}/>:<Text style={{textAlign:'center',fontSize:22}}>SW</Text>}</View>;
 const control=p=><View style={row}>{btn('−',()=>set({...cart,[p.id]:cart[p.id]-1}))}<T>{cart[p.id]}</T>{btn('+',()=>set({...cart,[p.id]:cart[p.id]+1}),true)}</View>;
 const labels=['Прибыль','Расходы','Долги клиентов'];
 const clients=new Map();
 for(const s of db.sales){const id=s.phone?.replace(/\D/g,'')||s.customer;if(!clients.has(id))clients.set(id,[]);clients.get(id).push(s)}
 function move(sign){
   const prev=stock(db,item);
   if(!/^\d{1,6}$/.test(qty)||+qty<1||!item)throw Error('Укажите товар и количество');
   if(sign<0&&(!prev||prev.qty<+qty))throw Error('Недостаточный остаток');
   if(sign>0&&!/^\d{1,10}$/.test(cost))throw Error('Введите закупочную цену');
   const avg=sign<0?prev.cost:Math.round(((prev?.qty||0)*(prev?.cost||0)+qty*cost)/((prev?.qty||0)+Number(qty)));
   save({...db,moves:[...(db.moves||[]),{id:item,date:date(),qty:sign*qty,cost:avg,price:sign>0?Number(cost):avg}]},()=>{count('');price('');pick('')});
 }
 return <KeyboardAvoidingView behavior="height" style={{position:'absolute',inset:0,backgroundColor:'#020c0a',padding:14}}>
 <View style={{position:'absolute',bottom:-160,left:-120,width:600,height:380,borderRadius:250,backgroundColor:accent+'0b',borderTopColor:accent+'55',borderTopWidth:1,transform:[{rotate:'-16deg'}]}}/>
 <View style={row}>{page>0&&btn('‹ Назад',back)}<T s={28}>{names[page]}</T>{page===0&&btn('Склад',()=>go(5))}</View>
 <ScrollView key={page} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingVertical:16}}>
 <Animated.View style={{gap:14,opacity:fade,transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[9,0]})}]}}>
 {page===0&&<>
 <View style={row}>{['День','Неделя','Месяц'].map((v,i)=>btn(v,()=>select(i),i===period))}</View>
 <View style={glass}><T>Выручка</T><T s={30}>{money(stats.revenue)}</T>
 <View style={{...row,flexWrap:'nowrap',alignItems:'flex-end',height:110,gap:3,justifyContent:'center'}}>{stats.values.map((v,i)=><View key={i} style={{flex:1,maxWidth:36,height:Math.max(2,v/max*107),backgroundColor:v?accent:'#34534b',borderRadius:7}}/>)}</View>
 <T color="#b0c7be">Продажи по дням</T></View>
 {labels.map((l,i)=>hidden.includes(i)?null:<Pressable key={l} style={glass} onPress={()=>i===0?open('journal'):go(i===1?8:3)}><T>{l}</T><T s={22}>{money([stats.profit,stats.expenses,stats.debt][i])}</T></Pressable>)}
 {low.map(p=><Pressable key={p.id} onPress={()=>{pick(p.id);go(5)}}><T color="#ffcc78">●  {p.name} · осталось {stock(db,p.id).qty} шт.</T></Pressable>)}
 {btn('Журнал и Excel',()=>open('journal'))}</>}
 {page===1&&<><Field v={q} set={search} label="Поиск товара"/><View style={row}>{products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).map(p=><View key={p.id} style={{width:'48%',gap:8,marginBottom:16}}>{photo(p,145)}<T>{p.name}</T><T color={accent}>{money(p.price)}</T>{cart[p.id]?control(p):btn('+ В корзину',()=>set({...cart,[p.id]:1}))}</View>)}</View></>}
 {[2,6,7].includes(page)&&<View style={row}>{[2,6,7].map((v,i)=><T key={v} color={page===v?accent:'#99aba4'}>{i+1} · {names[v]}</T>)}</View>}
 {page===2&&(basket.length?<>{basket.map(p=><View key={p.id} style={glass}><T s={18}>{p.name}</T><T>{money(p.price*cart[p.id])}</T><View style={row}>{control(p)}{btn('Удалить',()=>set({...cart,[p.id]:0}))}</View></View>)}{btn('Очистить корзину',()=>set({}))}<T s={23}>Итого · {money(sum)}</T>{btn('Далее',()=>go(6),true)}</>:btn('Выбрать товары',()=>go(1),true))}
 {page===6&&<><Field v={name} set={customer} label="Имя покупателя"/><Field v={phone} set={number} label="Телефон" type="phone-pad"/>{btn('К оплате',()=>{if(!name.trim()||phone.replace(/\D/g,'').length<7)throw Error('Укажите имя и телефон');go(7)},true)}
 {[...clients.values()].map(group=>{const s=group.at(-1);return btn(s.customer+' · '+(s.phone||''),()=>{customer(s.customer);number(s.phone||'')},false,s.id)})}</>}
 {page===7&&<><T>{name} · {phone}</T><T s={25}>{money(sum)}</T>{['cash','card','debt'].map((v,i)=>btn(['Наличными','Картой','В долг'][i],()=>pay(v),payment===v))}
 {btn('Подтвердить продажу',()=>save(checkout(db,cart,name,phone,payment,date(),String(Date.now())),()=>{set({});customer('');number('');pay('cash');go(0);Alert.alert('Продажа сохранена')}),true)}</>}
{page===3&&(clients.size?[...clients.values()].map(group=><View key={group[0].id} style={glass}><T s={21}>{group.at(-1).customer}</T><T>{group.at(-1).phone}</T>{group.slice().reverse().map(s=><View key={s.id} style={{gap:8}}><T color={accent}>{s.date} · {money(total(s))}</T><T>{s.lines.map(l=>l.name+' × '+l.qty).join(', ')}</T>{owing(s)>0&&<><T>Долг · {money(owing(s))}</T><Field v={part[s.id]||''} set={v=>edit({...part,[s.id]:v})} label="Сумма погашения" type="numeric"/>{btn('Записать оплату',()=>{const v=Number(part[s.id]);if(!Number.isSafeInteger(v)||v<=0||v>owing(s))throw Error('Проверьте сумму');save({...db,sales:db.sales.map(x=>x.id===s.id?{...x,paid:(x.paid||0)+v,receipts:[...(x.receipts||[]),{date:date(),value:v}]}:x)},()=>edit({}))})}</>}</View>)}</View>):<T>Здесь появятся покупатели после первой продажи</T>)}
 {page===4&&<>{btn('Склад',()=>go(5))}{btn('Расходы',()=>go(8))}{btn('Отчёты Excel',()=>open('journal'))}{btn('Копии, товары и обновления',()=>open('settings'))}
 <T s={21}>Цвет акцента</T><View style={row}>{['#84ffda','#91bcff','#d4b0ff','#ffffff'].map(c=><Pressable key={c} disabled={busy} onPress={()=>save({...db,accent:c})} style={{backgroundColor:c,width:50,height:50,borderRadius:26}}/>)}</View>
 <T s={21}>Виджеты</T>{labels.map((v,i)=>btn((hidden.includes(i)?'+ ':'✓ ')+v,()=>save({...db,hidden:hidden.includes(i)?hidden.filter(x=>x!==i):[...hidden,i]}),!hidden.includes(i)))}</>}
 {page===5&&<><T>Перед первой продажей внесите текущий остаток и закупочную цену. Себестоимость рассчитывается по средней цене.</T>
 {item?<><T s={21}>{products.find(p=>p.id===item)?.name}</T><T>Остаток · {stock(db,item)?.qty||0}</T><Field v={qty} set={count} label="Количество" type="numeric"/><Field v={cost} set={price} label="Закупочная цена за шт. для прихода" type="numeric"/>
 <View style={row}>{btn('Приход',()=>move(1),true)}{btn('Списание',()=>move(-1))}</View>{btn('Все товары',()=>{pick('');count('');price('')})}
 {(db.moves||[]).filter(m=>m.id===item).reverse().map((m,i)=><T key={i}>{m.date} · {m.qty>0?'+':''}{m.qty} шт. × {money(m.price)}</T>)}</>:products.map(p=>btn(p.name+' · '+(stock(db,p.id)?.qty??'—'),()=>pick(p.id),false,p.id))}</>}
 {page===8&&<><Field v={note} set={write} label="Статья расхода"/><Field v={value} set={amount} label="Сумма" type="numeric"/>{btn('Добавить расход',()=>{if(!note.trim()||!/^\d{1,12}$/.test(value)||+value<1)throw Error('Введите сумму и описание');save({...db,expenses:[...(db.expenses||[]),{date:date(),note,value:+value}]},()=>{write('');amount('')})},true)}
 {(db.expenses||[]).slice().reverse().map((e,i)=><T key={i}>{e.date} · {e.note} · {money(e.value)}</T>)}</>}
 </Animated.View></ScrollView>
 {page===1&&basket.length>0&&btn('Корзина · '+money(sum),()=>go(2),true)}
 {![6,7].includes(page)&&<View style={{...glass,...row,padding:4,borderRadius:32,gap:1}}>{['Дом','Товары','＋','Люди','Ещё'].map((v,i)=>btn(v,()=>go(i),page===i))}</View>}
 </KeyboardAvoidingView>
}
