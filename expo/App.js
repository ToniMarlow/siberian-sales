import ribbons from './ribbons';
import {Image,AccessibilityInfo} from 'react-native';
import Dashboard from './Dashboard';
import {Pressable, Text} from 'react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Alert, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { File, Paths } from 'expo-file-system';
import * as Picker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import * as Updates from 'expo-updates';
import { Linking } from 'react-native';
import { salesHtml, photoSources } from './sales-ui';

const origin = 'https://sales.internal.invalid/';
const jpegPrefix = 'data:image/jpeg;base64,';
const photoHost = 'static.siberianhealth.com';
const shopHost = 'uz.siberianhealth.com';
const source = { html: salesHtml.replace('</style>', 'header,nav,[data-edit],[data-delete]{display:none!important}body,html{background:#020d0b!important;color:white}body:before,body:after{display:none!important}main{padding:12px!important}section{background:linear-gradient(135deg,#142e28,#051412 65%,#10332c)!important;border:1px solid #ffffff30!important;border-radius:22px!important;box-shadow:none!important}input,select,button.light{background:#041411!important;color:#bcffeb!important}button:not(.light){background:#87ffda!important;color:#021810!important}h2{font-size:19px!important}</style>').replace('Версия 1.5.', 'Siberian Sales 2.0.'), baseUrl: origin };
const permittedExport = /^(?:sales_\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}\.xlsx|siberian-backup-\d{4}-\d{2}-\d{2}\.json)$/;

async function loadPhoto(address, id) {
  const file = new File(Paths.document, 'product-photo-' + id);
  if (file.exists && file.size > 8) return file;
  if (!address) {
    const response = await fetch('https://' + shopHost + '/ru/shop/catalog/product/500967/');
    if (!response.ok) throw Error('Photo page unavailable');
    const html = (await response.text()).replaceAll('\\/', '/');
    const match = html.match(/(?:https:)?\/\/static\.siberianhealth\.com\/public\/[^\s"'<>]*500967_[a-zA-Z0-9_.-]+\.(?:jpg|jpeg|png|webp)/);
    if (!match) throw Error('Photo unavailable');
    address = match[0].startsWith('//') ? 'https:' + match[0] : match[0];
  }
  const url = new URL(address);
  if (url.protocol !== 'https:' || url.hostname !== photoHost) throw Error('Invalid image origin');
  if (file.exists) file.delete();
  return File.downloadFileAsync(url.href, file, { idempotent: true });
}

function Intro({ready}){
 const time=useRef(new Animated.Value(0)).current;
 const fade=useRef(new Animated.Value(1)).current;
 const [done,finish]=React.useState(false);
 const [played,complete]=React.useState(false);
 useEffect(()=>{
  let live=true;
  const anim=Animated.timing(time,{toValue:1,duration:1080,useNativeDriver:true});
  AccessibilityInfo.isReduceMotionEnabled().catch(()=>false).then(reduce=>{
   if(!live)return;
   if(reduce){time.setValue(1);complete(true)}
   else anim.start(({finished})=>{if(live&&finished)complete(true)});
  });
  const timer=setTimeout(()=>finish(true),4500);
  return ()=>{live=false;clearTimeout(timer);anim.stop()};
 },[time]);
 useEffect(()=>{
  if(!ready||!played)return;
  const anim=Animated.timing(fade,{toValue:0,duration:230,useNativeDriver:true});
  anim.start(({finished})=>{if(finished)finish(true)});
  return ()=>anim.stop();
 },[ready,played,fade]);
 if(done)return null;
 const tween=(start,end,a,b)=>time.interpolate({inputRange:[start,end],outputRange:[a,b],extrapolate:'clamp'});
 return <Animated.View style={{position:'absolute',inset:0,backgroundColor:'#020d0b',experimental_backgroundImage:'linear-gradient(155deg, #010807 12%, #08322c 48%, #031210 70%, #010807 100%)',alignItems:'center',justifyContent:'center',opacity:fade}}>
 <View style={{width:204,height:204}}>
 {ribbons.map((source,i)=><Animated.Image key={i} source={source} fadeDuration={0} style={{position:'absolute',width:204,height:204,opacity:tween(i*.13,i*.13+.35,0,1),transform:[{translateX:tween(i*.13,i*.13+.42,[32,-24,-32][i],0)},{translateY:tween(i*.13,i*.13+.42,[14,0,-14][i],0)}]}}/>)}
 </View>
 <Animated.Text style={{opacity:tween(.49,.87,0,1),transform:[{translateY:tween(.49,.9,10,0)}],color:'#f1fffc',fontWeight:'700',letterSpacing:-.7,fontSize:28,marginTop:-30}}>Siberian Sales</Animated.Text>
 </Animated.View>
}
export default function App() {
  const [home,setHome]=React.useState(true);
  const [db,setDb]=React.useState(null);
  const [photos,setPhotos]=React.useState({});
  const pending=useRef(null);
  const [busy,lock]=React.useState(false);
  function save(next,done){
    if(pending.current)return;
    pending.current={next,done};
    lock(true);
    web.current.injectJavaScript(`(function(){
      let ok=false;
      try{
        const next=JSON.parse(${JSON.stringify(JSON.stringify(next))});
        ok=valid(next)&&persist(next);
        if(ok) {resetSale();refreshCatalog();render()}
      }finally{window.ReactNativeWebView.postMessage(JSON.stringify({action:'saved',ok}))}
    })();true;`);
  }
  function refreshHome(){
    web.current?.injectJavaScript(`(function(){
      window.ReactNativeWebView.postMessage(JSON.stringify({action:'overview',db:blocked?null:data}));
      for(const [id,uri] of Object.entries(productPhotos))window.ReactNativeWebView.postMessage(JSON.stringify({action:'image',id,uri}));
    })();true;`);
  }
  function open(tab,report){
    if(tab==='xlsx'){
      web.current.injectJavaScript(`(function(){
        const {start,end,ids}=JSON.parse(${JSON.stringify(JSON.stringify(report))});
        const selected=new Set(ids);
        download('sales_'+start+'_'+end+'.xlsx',workbook(start,end,data.sales.filter(s=>selected.has(s.id))),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      })();true;`);
      return;
    }
    web.current?.injectJavaScript(`document.querySelector('[data-tab="${tab}"]').click();true;`);
    setHome(false);
  }
  const web = useRef(null);
  const updating = useRef(false);
  const syncing = useRef(false);
  const active = useRef(true);
  const js = (name, ...args) => {
    if (active.current) {
      web.current?.injectJavaScript(name + '(' + args.map(arg => JSON.stringify(arg)).join(',') + ');true;');
    }
  };

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  async function syncPhotos() {
    if (syncing.current) return;
    syncing.current = true;
    let failures = 0;
    try {
      for (const [id, address] of Object.entries(photoSources)) {
        try {
          const file = await loadPhoto(address, id);
          if (file.size > 5_000_000) {
            file.delete();
            throw Error('Photo too large');
          }
          const body = await file.base64();
          const type = body.startsWith('/9j/') ? 'jpeg'
            : body.startsWith('iVBOR') ? 'png'
            : body.startsWith('UklGR') ? 'webp' : null;
          if (!type) {
            file.delete();
            throw Error('Invalid photo');
          }
          setPhotos(p=>({...p,[id]:file.uri}));
          js('acceptProductPhoto', id, type === 'jpeg' ? jpegPrefix + body : 'data:image/' + type + ';base64,' + body);
        } catch {
          failures++;
        }
      }
    } finally {
      syncing.current = false;
      js('photoSyncDone', failures);
    }
  }

  async function update() {
    if (updating.current) return;
    if (!Updates.isEnabled) {
      Alert.alert('Обновление', 'Доступно в сборке, подключённой к Expo Update.');
      return;
    }
    updating.current = true;
    try {
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        Alert.alert('Обновление', 'Установлена последняя версия для этой сборки.');
        return;
      }
      const update = await Updates.fetchUpdateAsync();
      if (!update.isNew && !update.isRollBackToEmbedded) return;
      Alert.alert('Обновление готово', 'Применить его и перезапустить приложение?', [
        { text: 'Позже', style: 'cancel' },
        { text: 'Перезапустить', onPress: () => Updates.reloadAsync().catch(() => Alert.alert('Не удалось перезапустить приложение.')) },
      ]);
    } catch {
      Alert.alert('Обновление', 'Не удалось проверить обновление. Проверьте интернет и повторите попытку.');
    } finally {
      updating.current = false;
    }
  }

  async function handleMessage(event) {
    let data;
    try {
      data = JSON.parse(event.nativeEvent.data);
      if(data.action==='overview'){
        setDb(data.db);
        setHome(true);
      } else if(data.action==='image'){
        setPhotos(p=>({...p,[data.id]:data.uri}));
      } else if(data.action==='saved'){
        const task=pending.current;
        pending.current=null;
        lock(false);
        if(data.ok&&task){setDb(task.next);task.done?.()}
        else Alert.alert('Запись не сохранена','Проверьте данные и свободное место.');
      } else if (data.action === 'syncPhotos') {
        await syncPhotos();
      } else if (data.action === 'update') {
        await update();
      } else if (data.action === 'manufacturer') {
        await Linking.openURL('https://www.siberianwellness.com/');
      } else if (data.action === 'export') {
        if (!permittedExport.test(data.name) || typeof data.encoded !== 'string' || data.encoded.length > 40_000_000) throw Error();
        const file = new File(Paths.cache, data.name);
        file.create({ overwrite: true });
        file.write(data.encoded, { encoding: 'base64' });
        const mimeType = data.name.endsWith('.xlsx')
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/json';
        await Sharing.shareAsync(file.uri, { mimeType });
      } else if (data.action === 'restore') {
        const result = await Picker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
        if (result.canceled) return;
        const file = new File(result.assets[0].uri);
        if (file.size > 25_000_000) throw Error();
        js('restoreBackup', await file.text());
      }
    } catch {
      Alert.alert('Не удалось выполнить действие', 'Проверьте выбранный файл или попробуйте ещё раз.');
    }
  }

  return (
    <SafeAreaProvider style={{ backgroundColor: '#020d0b' }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#020d0b' }}>
        <View style={{ flex: 1 }}>
          {!home && <Pressable accessibilityRole="button" style={{padding:14}} onPress={refreshHome}><Text style={{color:'#87ffda'}}>‹  Главная</Text></Pressable>}
          <WebView
            ref={web}
            source={source}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={({ url }) => url === origin || url === 'about:blank'}
            onLoadEnd={()=>{refreshHome();syncPhotos();}}
            onMessage={handleMessage}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess={false}
            mixedContentMode="never"
            setSupportMultipleWindows={false}
            style={{ backgroundColor: '#020d0b' }}
          />
          {home && <Dashboard db={db} busy={busy} photos={photos} save={save} open={open}/>}
          <Intro ready={!!db}/>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

