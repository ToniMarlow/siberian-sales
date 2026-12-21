import React,{useState,useEffect,useRef} from 'react';
import {AccessibilityInfo,Animated,Pressable,Text,View,TextInput,Image,ScrollView,Alert,BackHandler,KeyboardAvoidingView} from 'react-native';
import {stock,total,owing,checkout,overview,saleAmount,priced} from './ledger';
const money=n=>n==null?'Нет себестоимости':String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' сум';
const glass={backgroundColor:'#071b18',experimental_backgroundImage:'linear-gradient(145deg, #203b36 0%, #091916 36%, #041411 69%, #104338 100%)',borderWidth:0.8,borderColor:'#99cfc14d',borderTopColor:'#cefff3aa',borderRadius:21,padding:15,gap:7};
const icons=[{"uri":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAOhSURBVHhe7d2hchRBEAbgyEgkMhIZiYzkEZCRSB6BN+AxkDwCEolEIpFIXDc1VZuqq5+52e79p/d2dvqripv9e3aO7a66S467u5RSSiklD1V9parPIvJFRD6o6mtck4Ko6pOI/NELIvJXRN7j2tSZiHy8PHgkIp/xmtSBqt6XdoMHXiMi30qLwoy0kao+iMgPPOgWEfmlqo+YlZxq/d4q5wJprd9b5Vxw8vR7q5wLRp5+v6x7XA53Vc6FFZ5+vzwh9y/XljaDa2pyLlzh6fdlLV5flIMtB4zra3IuLDz9fnk6njDj0tKSSqtZNf1c2NDvHzCjphxqzoUVTL+3yrlwRY9+b5Vz4ULvfm+VcyGw31tNPRf26PdW082FPfu91RRz4Vb93urUc+HW/d7qlHPhSP3e6jRz4Yj93mrouXD0fm815FwYpd9bDTUXRuz3VoefCyP3e6tDzoWz9HurQ82Fs/V7q0PMhTP3e6ubzYUZ+r3VrnNhtn5vtctcmLXfW4XOhSXc+gqfst9bOeZC6RC2f6Sq+gkDas7e762sc0FEvuK1VSLyHS++NFO/t7LMhXJueF1VK2jGfm9lmQt4TVXrBZi531uJyG88tBe4tqr1AuDa9D/6/OiAydHnRwdMjj4/OmBy9PnRAZOjz48OmBx9fnTA5OjzowMmR58fHTA5+vzogMnR50cHbFDeRynvwpb3Unb4KW8hv8E99EKfHx3gVL5sqVUzwvK57VvcSw+te8G1VXSAk/VDjd7K04B76YE+PzrAyfrRZ2/lKcC99ECfHx3g1KoXDffSQ+t+cG0VHeDUqhcN99JD635wbRUd4NSqFw330kPrfnBtFR3gFF0vOh/R9egAp+h60fmIrkcHOEXXi85HdD06wCm6XnQ+ouvRAU7R9aLzEV2PDnCKrhedj+h6dIBTdL3ofETXowOcoutF5yO6Hh3gFF0vOh/R9egAp+h60fmIrkcHOEXXi85HdD06wCm6XnQ+ouvRAU7R9aLzEV2PDnCKrhedj+h6dIBTdL3ofETXowOcoutF5yO6Hh3gFF0vOh/R9egAp+h60fmIrkcHOEXXi85HdD06wCm6XnQ+ouvRAU7R9aLzEV2vFVD5PcseP1f/yhz3tsVw99Pa8N5wb1sMdz/DbXjFcPcjIj/xwlvBvW0x3P1Yv6QpWjk43NsWw91P+b15vPhGnnFvWwx5PyLy7laPbvmyi/K/ZOOeGGe7n5RSSimllNK4/gF2zTHfVD4aKAAAAABJRU5ErkJggg=="},{"uri":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAALcSURBVHhe7dyxbVVREEVRl0BICZRACZRBSBl0QBmUQQmEhIQuwdlc9CWQrKOrNx7tf3w9YpbkjPP3PLAz8x4exhhjjDHGGGO8TWutd2utrxHx48DXt7XWB73pSrd7L6213kfE73VQRDxFxEe9bafbvam//6LH3b679LadbvemIuKnfvgJt+8qvW2n272p0z/Oz+ltO93uTXV7oG73pro9ULd7U1cPpH/2HmiP7qvsPXtA0B7dV9l79oCgPbqvsvfsAUF7dF9l79kDgvbovsreswcE7dF9lb1nDwjao/sqe88eELRH91X2nj0gaI/uq+w9e0DQHt1X2Xv2gKA9uq+y9+wBQXt0X2Xv2QOC9ui+yt6zBwTt0X2VvWcPCNqj+yp7zx4QtEf3VfaePSBoj+6r7D17QNAe3VfZe/aAoD26r7L37AFBe3RfZe/ZA4L26L7K3rsKbH4v8h5fT9r5R2/b6XZv6uqBXpvettPt3lS3B+p2byoifukHn6K37XS7NxUR3/WDT7j9xeptO93uTd1+z10//JDPettOt3tfJCI+nfrRjojHiPiiN13pdu8YY4wxxhhjjLem27sXut17qdu7F7rdm+r27oVu96a6vXuh272p0z/Oz+ltO93uTXV7oG73pro9ULd7U1cPpH/2HmiP7qvsPXtA0B7dV9l79oCgPbqvsvfsAUF7dF9l79kDgvbovsreswcE7dF9lb1nDwjao/sqe88eELRH91X2nj0gaI/uq+w9e0DQHt1X2Xv2gKA9uq+y9+wBQXt0X2Xv2QOC9ui+yt6zBwTt0X2VvWcPCNqj+yp7zx4QtEf3VfaePSBoj+6r7D17QNAe3VfZe/aAoD26r7L37AFBe3RfZe/ZA4L26L7K3rsKbH4v8h5f6N0L3e5NXT3Qa9Pbdrrdm+r2QN3uTZ36D887ettOt3tT3d690O3eVLd3L3S790W6vXuh271jjDHGGGOM/8cf5xkeUa2gaEUAAAAASUVORK5CYII="},{"uri":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAGaSURBVHhe7ds/SkNBFEbxlC7FJbgUS5dhmc7SJVi6DEtLS0uXYfeNjH9IvBoj8uYdYc4P0mV4MCdGAvduNpIkSZIkSdI/11o7ba1tk9wluUpyVt+jQVprF0me21fb+l4trH/yD1z+qyTn9YwWlOS6Xvq+/pVUz2hBSR7qpe/rfx31jBaU5KleelXPaEEGgBkAZgCYAWAGgBkAZgCYAWAGgBkAZgCYAWAGgBkAZgCYAWAGgBkAZgCYAWAGgBkAZgCYAWAGgBngXZnPX/N1cDL6wzdnRr/W3U/4YT5/duP3E47N589u+H7Csfn82fWvpHpni0pyXx+qneH7CUlu6kO10xdI6p0tqn/H1Yfqk/H/iJPc1qfq7dPfWjup9zVEa+3y2L7WLJI89t8Cq10+yV/CMAPADAAzAMwAMAPADAAzAMwAMAPADAAzAMwAMAPADAAzAMwAMAPADAAzAMwAMAPADAAzAMwAMAPADADrc5j1wqt6Rgs6tp8wfD5/dr/YTxg/nz+7Q/sJq87nz25/P2Gq+XxJkiRJkqS/ewEqR7PSzSPw0QAAAABJRU5ErkJggg=="},{"uri":"data:image/png;base64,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"},{"uri":"data:image/png;base64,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"}];
function Dock({page,go,accent}){
 const [width,resize]=useState(0);
 const active=page>=9?0:page===5||page===8?4:page;
 const shine=useRef(new Animated.Value(0)).current;
 const previous=useRef(active);
 const reduced=useRef(false);
 useEffect(()=>{
  let mounted=true;
  const change=value=>{if(mounted){reduced.current=value;if(value)shine.setValue(0)}};
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',change);
  AccessibilityInfo.isReduceMotionEnabled().then(change).catch(()=>{});
  return ()=>{mounted=false;sub.remove()};
 },[shine]);
 const pos=useRef(new Animated.Value(active)).current;
 useEffect(()=>{
  if(reduced.current){pos.setValue(active);previous.current=active;return}
  if(previous.current!==active){
   previous.current=active;
   shine.setValue(0);
   Animated.timing(shine,{toValue:1,duration:480,useNativeDriver:true}).start();
  }
  const motion=Animated.spring(pos,{toValue:active,damping:24,stiffness:270,mass:0.8,useNativeDriver:true});
  motion.start();return ()=>{motion.stop();shine.stopAnimation()};
 },[active,pos]);
 return <View style={{marginTop:9,marginHorizontal:5,borderRadius:34,overflow:'hidden',backgroundColor:'#061914',borderWidth:0.8,borderColor:'#bcffe742',borderTopColor:'#dcfff68c',paddingHorizontal:6,experimental_backgroundImage:'linear-gradient(150deg, #22433d 0%, #071a16 35%, #061312 70%, #11332d 100%)'}}>
  <View onLayout={e=>resize(e.nativeEvent.layout.width)} style={{height:60,flexDirection:'row',alignItems:'center'}}>
   {width>0&&<Animated.View pointerEvents="none" style={{
    position:'absolute',top:0,left:width/10-49,width:98,height:60,
    opacity:shine.interpolate({inputRange:[0,0.2,0.52,1],outputRange:[0,1,0.7,0]}),
    transform:[{translateX:Animated.multiply(pos,width/5)},{scaleX:shine.interpolate({inputRange:[0,0.32,1],outputRange:[0.58,1.34,0.68]})}],
    experimental_backgroundImage:'linear-gradient(110deg, '+accent+'00 16%, '+accent+'24 40%, #ffffff42 49%, '+accent+'30 55%, '+accent+'00 84%)'
   }}>
    {[0,1].map(edge=><View key={edge} style={{position:'absolute',top:edge?58:0,left:edge?9:29,width:60,height:2,experimental_backgroundImage:'linear-gradient(90deg, #ffffff00 0%, #ffffffcc 50%, #ffffff00 100%)'}}/>)}
   </Animated.View>}
   {width>0&&<Animated.View pointerEvents="none" style={{position:'absolute',left:width/10-9,bottom:5,width:18,height:3,borderRadius:2,backgroundColor:accent,opacity:pos.interpolate({inputRange:[1,2,3],outputRange:[1,0,1],extrapolate:'clamp'}),transform:[{translateX:Animated.multiply(pos,width/5)}]}}/>}
   {names.slice(0,5).map((name,i)=><Pressable key={name} accessibilityLabel={name} accessibilityRole="tab" accessibilityState={{selected:active===i}} onPress={()=>go(i)} style={({pressed})=>({flex:1,height:60,alignItems:'center',justifyContent:'center',transform:[{scale:pressed?0.88:1}]})}>
    <View style={{alignItems:'center',justifyContent:'center',width:42,height:42,...(i===2?{backgroundColor:accent,borderRadius:21,overflow:'hidden'}:{})}}>
     <Image source={icons[i]} fadeDuration={0} style={{width:24,height:24,tintColor:i===2?'#041f18':active===i?accent:'#d5e5e1'}}/>
    </View>
   </Pressable>)}
  </View>
 </View>
}
function Chart({values,accent}){
 const [width,measure]=useState(0);
 const min=Math.min(0,...values),max=Math.max(1,Math.max(0,...values)-min);
 const step=width/Math.max(1,values.length-1);
 return <View accessible accessibilityLabel="Суммы по дням" onLayout={e=>measure(e.nativeEvent.layout.width)} style={{height:84,marginHorizontal:0}}>
 {width>0&&values.map((v,i)=>{
 const y=78-71*(v-min)/max,dy=71*(v-(values[i+1]??v))/max;
 const len=Math.hypot(step,dy);
 return i===values.length-1?<View key={i} style={{position:'absolute',top:y-4,left:i*step-4,width:9,height:9,borderRadius:5,backgroundColor:accent}}/>:<View key={i} style={{position:'absolute',top:y+dy/2-1.3,left:i*step+(step-len)/2,height:2.6,width:len+1,borderRadius:2,backgroundColor:accent,transform:[{rotate:Math.atan2(dy,step)+'rad'}]}}/>
 })}
 </View>
}
const row={flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:6,flexWrap:'wrap'};
function T({children,s=16,color='white'}){return <Text style={{color,fontWeight:s>18?'700':'500',fontSize:s}}>{children}</Text>}
function SaleTotal({base,value,change,btn}){
 const amount=saleAmount(value,base);
 return <View style={{...glass,gap:10}}>
 <T color="#bed3ce">По позициям · {money(base)}</T>
 <T s={18}>Сумма продажи, сум</T>
 <Field label={money(base)} type="number-pad" v={value} set={change}/>
 {amount==null?<T color="#ffb9ae">Введите целую сумму больше нуля</T>:<T s={22}>Итого · {money(amount)}</T>}
 {!!value&&btn('Вернуть сумму по позициям',()=>change(''))}
 </View>
}
function Field({v,set,label,type='default'}){return <TextInput style={{...glass,color:'white',fontSize:17}} placeholderTextColor="#abbdb8" placeholder={label} accessibilityLabel={label} keyboardType={type} value={v} onChangeText={set}/>}
const names=['Главная','Каталог','Корзина','Клиенты','Профиль','Склад','Клиент','Оплата','Расходы','Прибыль','Журнал'];
export default function Dashboard({db,photos,save,open,busy}) {
 const [page,go]=useState(0),[period,select]=useState(2),[manual,setManual]=useState(""),[cart,setCart]=useState({}),[q,search]=useState('');
 const [name,customer]=useState(''),[phone,number]=useState(''),[payment,pay]=useState('cash');
 const [item,pick]=useState(''),[qty,count]=useState(''),[cost,price]=useState(''),[note,write]=useState(''),[value,amount]=useState('');
 const [part,edit]=useState({}),fade=useRef(new Animated.Value(0)).current;
 const [focus,setFocus]=useState({});
 function journal(f){setFocus(f);go(10)}
 const day=d=>journal({mode:0,offset:Math.round((Date.parse(d)-Date.parse(date()))/86400000)});
 const back=()=>{if(page===10&&focus.from){go(focus.from);return}go(({6:2,7:6,5:4,8:4,2:1})[page]??0)};
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(!page)return false;back();return true});return ()=>sub.remove()},[page,focus]);
 useEffect(()=>{fade.setValue(0);const a=Animated.timing(fade,{toValue:1,duration:185,useNativeDriver:true});a.start();return ()=>a.stop()},[page,period]);
 if(!db)return <View style={{position:'absolute',inset:0,backgroundColor:'#020d09',justifyContent:'center',padding:30}}><Pressable onPress={()=>open('settings')}><T>Открыть настройки и резервные копии</T></Pressable></View>;
 const accent=db.accent||'#84ffda',hidden=db.hidden||[];
 const btn=(label,fn,on=false,key=label)=><Pressable key={key} disabled={busy} accessibilityRole="button" onPress={()=>{try{fn()}catch(e){Alert.alert('Проверьте данные',e.message)}}} style={({pressed})=>({paddingVertical:13,paddingHorizontal:11,borderRadius:28,backgroundColor:on?accent:'#ffffff0d',opacity:pressed||busy?0.6:1,transform:[{scale:pressed?0.95:1}]})}><Text style={{textAlign:'center',fontSize:16,fontWeight:'600',color:on?'#021810':accent}}>{label}</Text></Pressable>;
 const date=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 const stats=overview(db,period),max=Math.max(...stats.values,1);
 const first=rangeFor(period,0)[0],dates=stats.values.map((_,i)=>new Date(Date.parse(first)+86400000*i).toISOString().slice(0,10));
 const current=db.sales.filter(s=>s.date>=first&&s.date<=dates.at(-1));
 const products=db.products, basket=products.filter(p=>cart[p.id]>0),sum=basket.reduce((a,p)=>a+p.price*cart[p.id],0);
 const low=products.filter(p=>(stock(db,p.id)?.qty??Infinity)<=2);
 const photo=(p,size)=><View style={{width:'100%',height:size,backgroundColor:'#f5f7f6',borderRadius:20,overflow:'hidden',justifyContent:'center'}}>{photos[p.id]?<Image resizeMode="contain" style={{width:'100%',height:'96%'}} source={{uri:photos[p.id]}}/>:<Text style={{textAlign:'center',fontSize:22}}>SW</Text>}</View>;
 const set=next=>{setCart(next);setManual('')};
 const actual=saleAmount(manual,sum);
 const control=p=><View style={row}>{btn('−',()=>set({...cart,[p.id]:cart[p.id]-1}))}<T>{cart[p.id]}</T>{btn('+',()=>set({...cart,[p.id]:cart[p.id]+1}),true)}</View>;
 const labels=['Прибыль','Расходы','Долги клиентов'];
 const clients=new Map();
 for(const s of db.sales){if(page===3&&focus.debts&&owing(s)<=0)continue;const id=s.phone?.replace(/\D/g,'')||s.customer;if(!clients.has(id))clients.set(id,[]);clients.get(id).push(s)}
 function move(sign){
   const prev=stock(db,item);
   if(!/^\d{1,6}$/.test(qty)||+qty<1||!item)throw Error('Укажите товар и количество');
   if(sign<0&&(!prev||prev.qty<+qty))throw Error('Недостаточный остаток');
   if(sign>0&&!/^\d{1,10}$/.test(cost))throw Error('Введите закупочную цену');
   const avg=sign<0?prev.cost:Math.round(((prev?.qty||0)*(prev?.cost||0)+qty*cost)/((prev?.qty||0)+Number(qty)));
   save({...db,moves:[...(db.moves||[]),{id:item,date:date(),qty:sign*qty,cost:avg,price:sign>0?Number(cost):avg}]},()=>{count('');price('');pick('')});
 }
 return <KeyboardAvoidingView behavior="height" style={{position:'absolute',inset:0,backgroundColor:'#020c0a',paddingHorizontal:17,paddingVertical:10,experimental_backgroundImage:'linear-gradient(162deg, #010504 45%, #001e19 72%, #034436 79%, #01100d 84%, #010605 100%)'}}>

 <View style={row}>{page>=5&&btn('‹ Назад',back)}<T s={29}>{names[page]}</T>{page===0&&<Pressable onPress={()=>go(5)} style={{padding:12}}><T color={accent}>Склад  ›</T></Pressable>}</View>
 <ScrollView key={page} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingVertical:16}}>
 <Animated.View style={{gap:14,opacity:fade,transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[9,0]})}]}}>
 {(page===9||page===10)&&<Reports focus={focus} jump={journal} day={day} key={page} db={db} save={save} open={open} period={period} profit={page===9} accent={accent} btn={btn}/>}
 {page===0&&<>
 <View style={{flexDirection:'row',borderBottomWidth:1,borderColor:'#ffffff28'}}>{['День','Неделя','Месяц'].map((v,i)=><Pressable key={v} onPress={()=>select(i)} style={{flex:1,alignItems:'center',paddingVertical:11,borderBottomWidth:2,borderColor:period===i?accent:'transparent'}}><T color={period===i?'white':'#a5b5b1'}>{v}</T></Pressable>)}</View>
 <View style={glass}><T>Выручка</T><T s={30}>{money(stats.revenue)}</T>
 {current.length?<Trends key={period} dates={dates} values={stats.values} accent={accent} jump={day}/>:<View style={row}><T color="#b3c7c1">Пока нет продаж</T><Pressable onPress={()=>go(1)} style={{paddingVertical:12}}><T color={accent}>К товарам  →</T></Pressable></View>}</View>

 <View style={{flexDirection:'row',gap:10}}>{labels.slice(0,2).map((v,i)=>hidden.includes(i)?null:<Pressable key={v} style={{...glass,flex:1,padding:13}} onPress={()=>i?go(8):go(9)}><T color="#c5d8d1">{v}</T><Text adjustsFontSizeToFit numberOfLines={1} style={{fontSize:21,fontWeight:'700',color:'white'}}>{money(i?stats.expenses:stats.profit)}</Text></Pressable>)}</View>
 {!hidden.includes(2)&&<Pressable onPress={()=>{setFocus({debts:true});go(3)}} style={{...glass,...row}}><View style={{gap:4}}><T color="#c5d8d1">Долги клиентов</T><T s={22}>{money(stats.debt)}</T></View><T s={23} color={accent}>›</T></Pressable>}
 {low.map(p=><Pressable key={p.id} onPress={()=>{pick(p.id);go(5)}}><T color="#ffcc78">●  {p.name} · осталось {stock(db,p.id).qty} шт.</T></Pressable>)}
 <Pressable onPress={()=>journal({})} style={{...row,padding:10}}><T>Журнал и отчёты Excel</T><T color={accent}>›</T></Pressable><Payments sales={current} jump={method=>journal({method})}/></>}
 {page===1&&<><Field v={q} set={search} label="Поиск товара"/><View style={row}>{products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).map(p=><View key={p.id} style={{width:'48%',gap:8,marginBottom:16}}><Pressable accessibilityLabel={'Статистика · '+p.name} onPress={()=>journal({mode:4,product:p,from:1})}>{photo(p,145)}<T>{p.name} ›</T></Pressable><T color={accent}>{money(p.price)}</T>{cart[p.id]?control(p):btn('+ В корзину',()=>set({...cart,[p.id]:1}))}</View>)}</View></>}
 {[2,6,7].includes(page)&&<View style={row}>{[2,6,7].map((v,i)=><T key={v} color={page===v?accent:'#99aba4'}>{i+1} · {names[v]}</T>)}</View>}
 {page===2&&(basket.length?<>{basket.map(p=><View key={p.id} style={glass}><T s={18}>{p.name}</T><T>{money(p.price*cart[p.id])}</T><View style={row}>{control(p)}{btn('Удалить',()=>set({...cart,[p.id]:0}))}</View></View>)}{btn('Очистить корзину',()=>set({}))}<SaleTotal base={sum} value={manual} change={setManual} btn={btn}/>{actual!==null&&btn('Далее',()=>go(6),true)}</>:btn('Выбрать товары',()=>go(1),true))}
 {page===6&&<><Field v={name} set={customer} label="Имя покупателя"/><Field v={phone} set={number} label="Телефон" type="phone-pad"/>{btn('К оплате',()=>{if(!name.trim()||phone.replace(/\D/g,'').length<7)throw Error('Укажите имя и телефон');go(7)},true)}
 {[...clients.values()].map(group=>{const s=group.at(-1);return btn(s.customer+' · '+(s.phone||''),()=>{customer(s.customer);number(s.phone||'')},false,s.id)})}</>}
 {page===7&&<><T>{name} · {phone}</T><T s={25}>{money(actual)}</T>{['cash','card','debt'].map((v,i)=>btn(['Наличными','Картой','В долг'][i],()=>pay(v),payment===v))}
 {btn('Подтвердить продажу',()=>save(checkout(db,cart,name,phone,payment,date(),String(Date.now()),manual),()=>{set({});customer('');number('');pay('cash');go(0);Alert.alert('Продажа сохранена')}),true)}</>}
{page===3&&<>{btn(focus.debts?"Показать всех":"Только должники",()=>setFocus({debts:!focus.debts}),!!focus.debts)}{(clients.size?[...clients.values()].map(group=><View key={group[0].id} style={glass}><T s={21}>{group.at(-1).customer}</T><T>{group.at(-1).phone}</T><T color={accent}>Долг · {money(group.reduce((n,s)=>n+owing(s),0))}</T>{group.slice().reverse().map(s=><View key={s.id} style={{gap:8}}><T color={accent}>{s.date} · {money(total(s))}</T><T>{s.lines.map(l=>l.name+' × '+l.qty).join(', ')}</T>{owing(s)>0&&<><T>Долг · {money(owing(s))}</T><Field v={part[s.id]||''} set={v=>edit({...part,[s.id]:v})} label="Сумма погашения" type="numeric"/>{btn('Записать оплату',()=>{const v=Number(part[s.id]);if(!Number.isSafeInteger(v)||v<=0||v>owing(s))throw Error('Проверьте сумму');save({...db,sales:db.sales.map(x=>x.id===s.id?{...x,paid:(x.paid||0)+v,receipts:[...(x.receipts||[]),{date:date(),value:v}]}:x)},()=>edit({}))})}</>}</View>)}</View>):<T>{focus.debts?'Нет непогашенных долгов':'Здесь появятся покупатели после первой продажи'}</T>)}</>}
 {page===4&&<>{btn('Склад',()=>go(5))}{btn('Расходы',()=>go(8))}{btn('Отчёты Excel',()=>journal({}))}{btn('Копии, товары и обновления',()=>open('settings'))}
 <T s={21}>Цвет акцента</T><View style={row}>{['#84ffda','#91bcff','#d4b0ff','#ffffff'].map(c=><Pressable key={c} disabled={busy} onPress={()=>save({...db,accent:c})} style={{backgroundColor:c,width:50,height:50,borderRadius:26}}/>)}</View>
 <T s={21}>Виджеты</T>{labels.map((v,i)=>btn((hidden.includes(i)?'+ ':'✓ ')+v,()=>save({...db,hidden:hidden.includes(i)?hidden.filter(x=>x!==i):[...hidden,i]}),!hidden.includes(i)))}</>}
 {page===5&&<><T>Перед первой продажей внесите текущий остаток и закупочную цену. Себестоимость рассчитывается по средней цене.</T>
 {item?<><T s={21}>{products.find(p=>p.id===item)?.name}</T><T>Остаток · {stock(db,item)?.qty||0}</T><Field v={qty} set={count} label="Количество" type="numeric"/><Field v={cost} set={price} label="Закупочная цена за шт. для прихода" type="numeric"/>
 <View style={row}>{btn('Приход',()=>move(1),true)}{btn('Списание',()=>move(-1))}</View>{btn('Все товары',()=>{pick('');count('');price('')})}
 {(db.moves||[]).filter(m=>m.id===item).reverse().map((m,i)=><T key={i}>{m.date} · {m.qty>0?'+':''}{m.qty} шт. × {money(m.price)}</T>)}</>:products.map(p=>btn(p.name+' · '+(stock(db,p.id)?.qty??'—'),()=>pick(p.id),false,p.id))}</>}
 {page===8&&<><Field v={note} set={write} label="Статья расхода"/><Field v={value} set={amount} label="Сумма" type="numeric"/>{btn('Добавить расход',()=>{if(!note.trim()||!/^\d{1,12}$/.test(value)||+value<1)throw Error('Введите сумму и описание');save({...db,expenses:[...(db.expenses||[]),{date:date(),note,value:+value}]},()=>{write('');amount('')})},true)}
 {(db.expenses||[]).slice().reverse().map((e,i)=><T key={i}>{e.date} · {e.note} · {money(e.value)}</T>)}</>}
 </Animated.View></ScrollView>
 {page===1&&basket.length>0&&btn('Корзина · '+money(actual??sum),()=>go(2),true)}
 {![6,7].includes(page)&&<Dock page={page} go={i=>{setFocus({});go(i)}} accent={accent}/>}
 </KeyboardAvoidingView>
}

function rangeFor(mode,offset,now=new Date()){
 const d=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
 const iso=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');
 if(mode===4)return ['0001-01-01','9999-12-31'];
 if(mode===0)d.setDate(d.getDate()+offset);
 if(mode===1)d.setDate(d.getDate()-(d.getDay()+6)%7+7*offset);
 if(mode>=2){d.setDate(1);d.setMonth(mode===2?d.getMonth()+offset:3*(Math.floor(d.getMonth()/3)+offset))}
 const start=iso(d);
 if(mode===1)d.setDate(d.getDate()+6);
 if(mode>=2)d.setMonth(d.getMonth()+(mode===2?1:3),0);
 return [start,iso(d)];
}
function Reports({focus,jump,day,db,save,open,period,profit,accent,btn}){
 const [mode,choose]=useState(profit?period:focus.mode??period),[offset,shift]=useState(profit?0:focus.offset??0),[query,find]=useState(''),[method,filter]=useState(profit?'':focus.method||''),[draft,edit]=useState(null);
 const [start,end]=rangeFor(mode,offset);
 const pretty=x=>x.split('-').reverse().join('.');
 const within=s=>s.date>=start&&s.date<=end;
 const methods={'':'Все',cash:'Наличные',card:'Карта',debt:'Долг'};
 const sales=db.sales.filter(s=>within(s)&&(profit||((!focus.product||s.lines.some(l=>l.productId===focus.product.id))&&(!method||(s.payment||'other')===method)&&[s.customer,s.phone,...s.lines.map(l=>l.name)].join(' ').toLowerCase().includes(query.toLowerCase().trim())))).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 const days=new Map();
 let revenue=0,cost=0,expenses=0,known=true;
 function add(d,v){days.set(d,(days.get(d)||0)+v)}
 for(const s of sales){
  revenue+=total(s);add(s.date,total(s));
  for(const l of s.lines){if(l.cost==null)known=false;else{cost+=l.cost*l.qty;add(s.date,-l.cost*l.qty)}}
 }
 for(const e of (db.expenses||[]).filter(within)){expenses+=e.value;add(e.date,-e.value)}
 const dates=[...days.keys()].sort(),values=dates.map(d=>days.get(d));
 const payment=(v,fn,all)=><View style={row}>{Object.entries(methods).filter(([k])=>all||k).map(([k,t])=>btn(t,()=>fn(k),v===k))}</View>;
 function commit(){
  const lines=draft.lines.map(l=>{
   if(!/^\d{1,5}$/.test(l.qty)||+l.qty<1||!/^\d{1,9}$/.test(l.price))throw Error('Проверьте количество и цену');
   return {...l,qty:+l.qty,price:+l.price}
  });
  const {manualTotal,...original}=draft;
  const s={...original,customer:draft.customer.trim(),lines:priced(lines,manualTotal)};
  if(!s.customer||!/^\d{7,15}$/.test((s.phone||'').replace(/\D/g,''))||!methods[s.payment]||!s.payment)throw Error('Укажите покупателя, телефон и оплату');
  if(s.paid&&(s.payment!=='debt'||total(s)<s.paid))throw Error('Уже есть частичная оплата');
  const next={...db,sales:db.sales.map(x=>x.id===s.id?s:x)};
  for(const l of lines)if(l.cost!=null&&stock(next,l.productId)?.qty<0)throw Error('Недостаточно товара на складе');
  save(next,()=>edit(null))
 }
 if(draft)return <View style={glass}><T s={20}>Изменить продажу</T>
 <Field label="Имя" v={draft.customer} set={customer=>edit({...draft,customer})}/>
 <Field label="Телефон" v={draft.phone||''} set={phone=>edit({...draft,phone})} type="phone-pad"/>
 {payment(draft.payment,payment=>edit({...draft,payment}),false)}
 {draft.lines.map((l,i)=><View key={i} style={{gap:6}}><T>{l.name}</T>
 {['qty','price'].map(k=><View key={k}><T color="#bed3ce">{k==='qty'?'Количество':'Цена за единицу'}</T><Field label={k==='qty'?'Шт.':'Сум'} type="numeric" v={String(l[k])} set={v=>edit({...draft,manualTotal:"",lines:draft.lines.map((x,j)=>j===i?{...x,[k]:v}:x)})}/></View>)}</View>)}
 <SaleTotal base={total(draft)} value={draft.manualTotal||''} change={manualTotal=>edit({...draft,manualTotal})} btn={btn}/>
 {btn('Сохранить',commit,true)}{btn('Отмена',()=>edit(null))}</View>;
 return <>
 <View style={row}>{['День','Неделя','Месяц','Квартал','Всё время'].slice(0,profit?4:5).map((v,i)=>btn(v,()=>{choose(i);shift(0)},mode===i))}</View>
 {mode!==4&&<View style={row}>{btn('‹',()=>shift(offset-1))}<T s={14}>{pretty(start)}{start!==end?' – '+pretty(end):''}</T>{btn('›',()=>shift(Math.min(0,offset+1)))}</View>}
 {profit?<><View style={glass}><T>Чистая прибыль</T><T s={26} color={accent}>{known?money(revenue-cost-expenses):'Нет себестоимости'}</T>
 {known&&values.length>0&&<Trends key={start} dates={dates} values={values} accent={accent} jump={day}/>}</View>
 {['Выручка','Себестоимость','Расходы'].map((v,i)=><View key={v} style={{...glass,...row}}><T>{v}</T><T>{money([revenue,known?cost:null,expenses][i])}</T></View>)}
 <T color="#b4c9c2">Выручка включает продажи в долг. Прибыль рассчитана после вычета себестоимости и расходов.</T>
 {sales.length>0&&<View style={glass}><T s={19}>Прибыль по товарам</T><T s={13}>До вычета общих расходов</T>{categories(sales).map(p=><Pressable key={p.id} style={{paddingVertical:10,gap:5}} onPress={()=>jump({mode,offset,product:{id:p.id,name:p.name},from:9})}><T>{p.name}</T><T color={accent}>{p.qty} шт. · {money(p.margin)}  ›</T></Pressable>)}</View>}
  {dates.reverse().map(d=><Pressable onPress={()=>day(d)} key={d} style={row}><T>{pretty(d)}</T><T>{known?money(days.get(d)):'—'}</T></Pressable>)}</>:<>
 <Field v={query} set={find} label="Покупатель, телефон или товар"/>{payment(method,filter,true)}
 {focus.product&&<View style={glass}><T s={19}>{focus.product.name}</T>{categories(sales).filter(p=>p.id===focus.product.id).map(p=><View key={p.id} style={{gap:6}}><T>Покупок · {p.orders.size}  /  {p.qty} шт.</T><T>Выручка · {money(p.revenue)}</T><T color={accent}>Валовая прибыль · {money(p.margin)}</T></View>)}<T s={13}>Ниже полные продажи с этим товаром</T></View>}
 <View style={glass}><T>Продаж · {sales.length}</T><T s={24}>{money(revenue)}</T>
 {sales.length>0&&btn('Экспорт в Excel',()=>open('xlsx',{start:mode===4?sales.at(-1).date:start,end:mode===4?sales[0].date:end,ids:sales.map(s=>s.id)}),true)}</View>
 {!sales.length&&<T>По этим условиям продаж нет</T>}
 {sales.map(s=><View key={s.id} style={glass}><T s={20}>{s.customer}</T><T>{s.phone}</T><T color={accent}>{pretty(s.date)} · {methods[s.payment]||'Без способа оплаты'}</T>
 {s.lines.map((l,i)=><T key={i}>{l.name} · {l.qty} × {money(l.price)}</T>)}<T s={19}>{money(total(s))}</T>
 <View style={row}>{btn('Изменить',()=>edit(s))}{btn('Удалить',()=>Alert.alert('Удалить продажу?',s.customer+' · '+money(total(s))+'\nИзменятся остатки и долги. Связанные оплаты также удалятся.',[{text:'Отмена',style:'cancel'},{text:'Удалить',style:'destructive',onPress:()=>save({...db,sales:db.sales.filter(x=>x.id!==s.id)})}]))}</View></View>)}</>}
 </>
}

function categories(sales){
 const map=new Map();
 for(const s of sales)for(const l of s.lines){
  const p=map.get(l.productId)||{id:l.productId,name:l.name,qty:0,margin:0,orders:new Set(),revenue:0};
  p.orders.add(s.id);p.qty+=l.qty;p.revenue+=l.qty*l.price;
  if(l.cost==null)p.margin=null;else if(p.margin!=null)p.margin+=l.qty*(l.price-l.cost);
  map.set(p.id,p)
 }
 return [...map.values()].sort((a,b)=>(b.margin??-Infinity)-(a.margin??-Infinity))
}
function Trends({dates,values,accent,jump}){
 const [width,size]=useState(0),[index,pick]=useState(null);
 const i=Math.min(index??values.length-1,values.length-1);
 const drag=useRef({}).current;
 function update(e){const x=e.nativeEvent.pageX-drag.origin;pick(Math.max(0,Math.min(values.length-1,Math.round(x*(values.length-1)/Math.max(1,width)))))}
 return <>
 {values.length>1&&<View onLayout={e=>size(e.nativeEvent.layout.width)} style={{marginHorizontal:4}} onStartShouldSetResponder={()=>true}
 onResponderGrant={e=>{drag.origin=e.nativeEvent.pageX-e.nativeEvent.locationX;drag.x=e.nativeEvent.pageX;drag.moved=false;update(e)}}
 onResponderMove={e=>{if(Math.abs(e.nativeEvent.pageX-drag.x)>4)drag.moved=true;update(e)}}
 onResponderRelease={e=>{if(!drag.moved)jump(dates[Math.max(0,Math.min(values.length-1,Math.round((drag.x-drag.origin)*(values.length-1)/Math.max(1,width))))])}}>
 <View pointerEvents="none"><Chart values={values} accent={accent}/>
 <View style={{position:'absolute',left:i*width/(values.length-1),height:84,width:1,backgroundColor:accent+'99'}}/></View></View>}
 <Pressable onPress={()=>jump(dates[i])} style={{...row,paddingVertical:10}}><T>{dates[i].split('-').reverse().join('.')}</T><T color={accent}>{money(values[i])}  ›</T></Pressable>
 </>
}
function breakdown(sales){
 const methods=[['card','Карта','#8ebcff'],['cash','Наличные','#76f9c7'],['debt','В долг','#ffc978'],['other','Без способа','#cdb5ff']];
 let end=0;
 return methods.map(([key,label,color])=>{
 const value=sales.reduce((n,s)=>n+((s.payment||'other')===key?total(s):0),0);
 end+=value;return {key,label,value,color,end}
 }).filter(x=>x.value>0)
}
function Payments({sales,jump}){
 const groups=breakdown(sales),sum=groups.at(-1)?.end;
 if(!sum)return null;
 const part=t=>groups.find(g=>g.end>t*sum)||groups.at(-1);
 return <View style={glass}><T s={19}>Способы оплаты</T>
 <Pressable style={{width:132,height:132,alignSelf:'center'}} onPress={e=>{
 const x=e.nativeEvent.locationX-66,y=e.nativeEvent.locationY-66;
 if(Math.hypot(x,y)>32)jump(part((Math.atan2(x,-y)/(2*Math.PI)+1)%1).key)
 }}>
 <View pointerEvents="none" style={{position:'absolute',inset:0}}>
 {Array.from({length:120},(_,i)=>{const a=i*Math.PI/60;return <View key={i} style={{position:'absolute',width:4.3,height:22,backgroundColor:part(i/120).color,left:64+52*Math.sin(a),top:55-52*Math.cos(a),transform:[{rotate:a+'rad'}]}}/>})}
 </View></Pressable>
 {groups.map(g=><Pressable key={g.key} style={{...row,paddingVertical:9}} onPress={()=>jump(g.key)}><T color={g.color}>{g.label} · {+(g.value*100/sum).toFixed(1)}%</T><T>{money(g.value)}  ›</T></Pressable>)}</View>
}
