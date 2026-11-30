/* Shared helpers for the live judging screen and the judge phones.
   Messages travel through a free public MQTT broker (no accounts).
   Topics: maqar-riyada/live1/<ROOM>/state | vote/<n> | hello/<n> */
(function(){
  const BROKERS=[
    {n:'HiveMQ',u:'wss://broker.hivemq.com:8884/mqtt'},
    {n:'EMQX',u:'wss://broker.emqx.io:8084/mqtt'}
  ];
  const NS='maqar-riyada/live1/';
  const PRESETS=[
    {k:'i1',n:'ضربة السرعة',r:['أقل من شبر من الحافة القريبة = 10','شبر لشبرين = 8 · شبرين لـ 3 = 6','أبعد = 4 · ما لمست البعيدة أو دخلت جيب = 2']},
    {k:'i2',n:'الهدف',r:['الدائرة الصغيرة = 10','الوسطى = 7 · الكبيرة = 4','برّا الدوائر أو لمست البعيدة = 2']},
    {k:'i3',n:'الجول',r:['لكل محاولة: نظيفة 5 · لمست عمود ومرقت 3 · ما مرقت 1','العلامة = مجموع المحاولتين']},
    {k:'i4',n:'الضربة المستقيمة',r:['كل كرة بتدخل = 3','وزيد نقطة مشاركة = 1']},
    {k:'i5',n:'سباق الجيوب',r:['3 كرات = 10 · كرتين = 7','كرة وحدة = 4 · ولا كرة = 2']},
    {k:'i6',n:'الفرملة السهلة',r:['لكل محاولة: دخلت 3، ووقفت البيضاء بالدائرة 2 زيادة','إذا ما دخلت ولا كرة = 1']},
    {k:'i7',n:'ضربة الحافة',r:['لكل محاولة: لمست الهدف بعد الحافة 5','غير هيك 1']},
    {k:'a1',n:'الخط المستقيم (ليفل أعلى)',r:['النتيجة: كل كرة بتدخل 2 (من 6)','الأسلوب: 1 + ✓ وقفة، ضربة، تركيز (من 4)']},
    {k:'a2',n:'الفرملة (ليفل أعلى)',r:['لكل ضربة: دخلت 1، ووقفت البيضاء 1 (من 6)','الأسلوب: 1 + ✓ وقفة، ضربة، تركيز (من 4)']},
    {k:'a3',n:'الزوايا (ليفل أعلى)',r:['النتيجة: كل كرة بتدخل 2 (من 6)','الأسلوب: 1 + ✓ وقفة، ضربة، تركيز (من 4)']},
    {k:'a4',n:'التسلسل (ليفل أعلى)',r:['كل كرة بالترتيب 2، وبتخلص عند أول خطأ (من 6)','الأسلوب: 1 + ✓ وقفة، ضربة، تركيز (من 4)']}
  ];
  const BALL={1:'#f5c11d',2:'#2047b8',3:'#d42b2b',4:'#6c2e94',5:'#f07519',6:'#13894a',7:'#7a1f2b',8:'#141414',9:'#f5c11d',10:'#2047b8'};
  const T=room=>{const b=NS+room+'/';return {state:b+'state',vote:j=>b+'vote/'+j,votes:b+'vote/+',hello:j=>b+'hello/'+j,hellos:b+'hello/+'}};
  function connect(bi,extra){
    const B=BROKERS[bi]||BROKERS[0];
    return mqtt.connect(B.u,Object.assign({reconnectPeriod:2500,connectTimeout:9000,keepalive:30,clean:true,clientId:'mr'+Math.random().toString(36).slice(2,11)},extra||{}));
  }
  function newCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const parse=p=>{try{const s=typeof p==='string'?p:new TextDecoder().decode(p);return s?JSON.parse(s):null}catch(e){return null}};
  const store={
    get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
    set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  };
  const ball=(n,cls)=>`<span class="ball${n>8?' st':''}${cls?' '+cls:''}" style="--c:${BALL[n]||'#f7f7f1'}"><b>${n}</b></span>`;
  const tier=avg=>avg<4?'low':avg<7?'mid':avg<9?'high':'legend';
  const preset=k=>PRESETS.find(p=>p.k===k);
  window.LIVE={BROKERS,PRESETS,BALL,T,connect,newCode,esc,parse,store,ball,tier,preset,qs:new URLSearchParams(location.search)};
})();
