(() => {
  const key = 'rs.analytics.v2';
  const notice = document.getElementById('analytics-choice');
  const vendors = ['cloudflare','yandex','google'];
  const settings = document.querySelectorAll('[data-analytics-setting]');
  const yandexId = 115855388;
  const googleId = 'G-7WRQK14SW9';
  const live = notice && location.origin === 'https://mooneelab.com';
  const active = new Set();
  const events = new Set([
    'tap_cloud','tap_sheep','tap_bell','tap_dog','tap_chick','tap_flower','tap_puddle','tap_grass',
    'drag_cloud','drag_sheep','drag_bell','drag_dog','drag_chick','drag_flower',
    'tutorial_complete','tutorial_skip','tutorial_replay','music_select','sound_select'
  ]);
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && vendors.every(v=>typeof saved[v]==='boolean')) return saved;
      if (localStorage.getItem('rs.webAnalytics.v1')==='no') return choice(false);
    } catch {}
    return null;
  }
  function choice(enabled) {
    return Object.fromEntries(vendors.map(v=>[v,enabled]));
  }
  function load(src,beacon) {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    if (beacon) {
      script.type = 'module';
      script.dataset.cfBeacon = JSON.stringify({token:beacon});
    }
    script.onerror = () => {
      if(src.includes('mc.yandex')) active.delete('yandex');
      if(src.includes('googletagmanager')) active.delete('google');
    };
    document.head.append(script);
  }
  function start(vendor) {
    if (!live || active.has(vendor)) return;
    if (vendor==='cloudflare') {
      load('https://static.cloudflareinsights.com/beacon.min.js','bd5903b68e7f4a8c942b5220bcd69f93');
    } else if (vendor==='yandex' && yandexId) {
      window.ym = window.ym || function(){ (window.ym.a ||= []).push(arguments); };
      window.ym.l = Date.now();
      window.ym(yandexId,'init',{webvisor:false,clickmap:false,trackLinks:false,
        trackHash:false,disableYtm:true,accurateTrackBounce:false,ecommerce:false,
        url:location.origin+location.pathname});
      load('https://mc.yandex.ru/metrika/tag.js?id='+yandexId);
    } else if (vendor==='google' && googleId) {
      window.dataLayer ||= [];
      window.gtag = function(){ window.dataLayer.push(arguments); };
      window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
        ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',googleId,{allow_google_signals:false,allow_ad_personalization_signals:false,
        page_location:location.origin+location.pathname});
      load('https://www.googletagmanager.com/gtag/js?id='+googleId);
    } else return;
    active.add(vendor);
  }
  if (live) {
    window.meadowEvent = name => {
      if (!events.has(name)) return;
      if (active.has('yandex')) {
        try { window.ym(yandexId,'reachGoal','game_action',{game_action:name}); } catch {}
      }
      if (active.has('google')) {
        try { window.gtag('event',name,{send_to:googleId}); } catch {}
      }
    };
    document.addEventListener('click',e=>{
      if(!e.isTrusted)return;
      if(e.target.closest('[data-style]'))window.meadowEvent('music_select');
      if(e.target.closest('[data-pack]'))window.meadowEvent('sound_select');
    });
  }
  function sync(selected=read()) {
    for(const box of settings)box.checked=!!selected?.[box.dataset.analyticsSetting];
    if(!notice)return;
    notice.hidden = !!selected;
    if([...active].some(v=>!selected?.[v])){
      if(active.has('google'))window['ga-disable-'+googleId]=true;
      if(active.has('yandex')) try { window.ym?.(yandexId,'destruct'); } catch {}
      active.clear();
      location.reload();
      return;
    }
    for(const v of vendors)if(selected?.[v])start(v);
  }
  function save(selected) {
    try { localStorage.setItem(key,JSON.stringify(selected)); } catch {}
    sync(selected);
  }
  for(const box of settings)box.onchange=()=>{
    const selected=read()||choice(false);
    selected[box.dataset.analyticsSetting]=box.checked;
    save(selected);
  };
  addEventListener('storage',e=>{if(!e.key||e.key===key)sync()});
  addEventListener('pageshow',e=>{if(e.persisted)sync()});
  if(notice){
    const labels={
      ru:['Разрешить аналитику посещений и действий в игре с cookie?', 'Настроить','Отклонить','Разрешить'],
      en:['Allow cookies and analytics for visits and game actions?', 'Settings','Decline','Allow'],
      fr:['Autoriser les cookies et les statistiques de visites et d’actions en jeu ?', 'Réglages','Refuser','Autoriser'],
      es:['¿Permites cookies para analizar las visitas y acciones del juego?', 'Ajustes','Rechazar','Permitir'],
      de:['Cookies zur Analyse von Besuchen und Spielaktionen erlauben?', 'Einstellungen','Ablehnen','Erlauben'],
      it:['Consenti i cookie per analizzare visite e azioni nel gioco?', 'Impostazioni','Rifiuta','Consenti'],
      'pt-BR':['Permitir cookies para analisar visitas e ações no jogo?', 'Configurar','Recusar','Permitir'],
      tr:['Ziyaretleri ve oyun eylemlerini analiz etmek için çerezlere izin verilsin mi?', 'Ayarlar','Reddet','İzin ver'],
      ja:['Cookie を使って訪問とゲーム内の操作を分析してもよろしいですか？','設定','許可しない','許可する'],
      ko:['쿠키를 사용해 방문과 게임 내 행동을 분석하도록 허용할까요?', '설정','거부','허용'],
      'zh-Hans':['是否允许使用 Cookie 分析访问和游戏操作？','设置','拒绝','允许'],
      'zh-Hant':['是否允許使用 Cookie 分析造訪和遊戲操作？','設定','拒絕','允許'],
      ar:['هل تسمح بملفات تعريف الارتباط لتحليل الزيارات والإجراءات داخل اللعبة؟','الإعدادات','رفض','سماح'],
      hi:['विज़िट और गेम की गतिविधियों के विश्लेषण के लिए कुकी की अनुमति दें?', 'सेटिंग','नहीं','अनुमति दें'],
      bn:['ভিজিট ও গেমের কার্যকলাপ বিশ্লেষণের জন্য কুকি ব্যবহারের অনুমতি দেবেন?', 'সেটিংস','না','অনুমতি দিন']
    };
    function render() {
      const lang=document.documentElement.lang;
      const copy=labels[lang]||labels.en;
      notice.querySelectorAll('span,a,button').forEach((el,i)=>el.textContent=copy[i]);
      notice.querySelector('a').href='privacy/#'+(Object.hasOwn(labels,lang)?lang:'en');
    }
    new MutationObserver(render).observe(document.documentElement,{attributeFilter:['lang']});
    render();
    for(const button of notice.querySelectorAll('button'))button.onclick=()=>save(choice(button.value==='yes'));
  }
  sync();
})();
