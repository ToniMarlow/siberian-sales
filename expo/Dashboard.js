import React, {useState, useEffect, useRef} from 'react';
import {Animated, Pressable, ScrollView, Text, View} from 'react-native';

function summarize(rows, period, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (period === 1) start.setDate(start.getDate() - (start.getDay()+6)%7);
  if (period === 2) start.setDate(1);
  const key = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  const days = new Map();
  while (key(start) <= key(now)) {
    days.set(key(start), 0);
    start.setDate(start.getDate()+1);
  }
  let revenue=0, debt=0, count=0;
  for (const [date,value,credit] of rows) {
    if (!days.has(date)) continue;
    revenue+=value;
    if (credit) debt+=value;
    count++;
    days.set(date, days.get(date)+value);
  }
  return {revenue,debt,count,values:[...days.values()]};
}

const mint='#87ffda';
const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' сум';
const glass={backgroundColor:'#112e28aa',borderWidth:1,borderColor:'#a6ffdf44',borderTopColor:'#dcfff4aa',borderRadius:26,padding:18};
function Label({children,size=16,dim=false}) {
  return <Text style={{fontSize:size,color:dim?'#b3c9c3':'#f6fffc',fontWeight:size>18?'700':'500'}}>{children}</Text>;
}
function Button({title,active,onPress}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected:!!active}} onPress={onPress}
    style={({pressed})=>({paddingHorizontal:12,paddingVertical:15,borderRadius:32,opacity:pressed ? 0.6 : 1,backgroundColor:active?mint:'transparent'})}>
    <Text style={{fontSize:16,fontWeight:'600',color:active?'#00271f':'white'}}>{title}</Text>
  </Pressable>;
}
export default function Dashboard({rows,open}) {
  const [period,select]=useState(2);
  const fade=useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    fade.setValue(0);
    const anim=Animated.timing(fade,{toValue:1,duration:210,useNativeDriver:true});
    anim.start();
    return ()=>anim.stop();
  },[period,rows]);
  const {revenue,count,debt,values}=summarize(rows||[],period);
  const max=Math.max(1,...values);
  return <View style={{position:'absolute',inset:0,backgroundColor:'#020c0a',padding:16}}>
    <ScrollView contentContainerStyle={{gap:18,paddingVertical:16}}>
      <Label size={34}>Главная</Label>
      <View style={{flexDirection:'row',justifyContent:'space-between'}}>
        {['День','Неделя','Месяц'].map((title,i)=><Button key={title} title={title} active={period===i} onPress={()=>select(i)}/>)}
      </View>
      {rows ? <Animated.View style={{opacity:fade,gap:14,transform:[{translateY:fade.interpolate({inputRange:[0,1],outputRange:[8,0]})}]}}>
        <View style={{...glass,gap:10}}>
          <Label dim>Выручка</Label><Label size={30}>{money(revenue)}</Label>
          {count>0 ? <View style={{flexDirection:'row',gap:3,height:105,alignItems:'flex-end',justifyContent:'center'}}>
            {values.map((v,i)=><View key={i} style={{flex:1,maxWidth:32,height:Math.max(2,v/max*100),backgroundColor:v?mint:'#405852',borderRadius:7}}/>)}
          </View> : <Label dim>За этот период продаж нет</Label>}
          <Label dim>Продаж за период · {count}</Label>
        </View>
        <View style={{...glass,gap:8}}><Label dim>Продано в долг за период</Label><Label size={24}>{money(debt)}</Label></View>
      </Animated.View> : <Label>Не удалось прочитать журнал</Label>}
    </ScrollView>
    <View style={{...glass,padding:5,borderRadius:40,flexDirection:'row',justifyContent:'space-around'}}>
      <Button title="Журнал" onPress={()=>open('journal')}/>
      <Button active title="+ Продажа" onPress={()=>open('sale')}/>
      <Button title="Настройки" onPress={()=>open('settings')}/>
    </View>
  </View>;
}
