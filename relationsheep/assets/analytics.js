(() => {
  const key = 'rs.webAnalytics.v1';
  const notice = document.getElementById('analytics-choice');
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  function choose(value) {
    try { localStorage.setItem(key, value); } catch { /* This page only. */ }
    if (notice) notice.hidden = true;
    if (value === 'yes' && notice) start();
  }
  function start() {
    if (location.origin !== 'https://mooneelab.com' || document.getElementById('cf-metrics')) return;
    const script = document.createElement('script');
    script.id = 'cf-metrics';
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({token:'bd5903b68e7f4a8c942b5220bcd69f93'});
    document.head.append(script);
  }
  const boxes = document.querySelectorAll('[data-analytics-setting]');
  function sync() {
    const value = read();
    for (const box of boxes) box.checked = value === 'yes';
    if (!notice) return;
    if (value !== 'yes' && document.getElementById('cf-metrics')) {
      location.reload();
      return;
    }
    notice.hidden = value === 'yes' || value === 'no';
    if (value === 'yes') start();
  }
  for (const box of boxes) box.onchange = () => {
    choose(box.checked ? 'yes' : 'no');
    for (const other of boxes) other.checked = box.checked;
  };
  addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  addEventListener('pageshow', e => { if (e.persisted) sync(); });
  if (notice) {
    const copy = {
      ru:['Разрешить Cloudflare Web Analytics считать посещения и измерять скорость загрузки игры?', 'Подробнее', 'Нет', 'Разрешить'],
      en:['Allow Cloudflare Web Analytics to count visits and measure how fast the game loads?', 'Learn more', 'Decline', 'Allow'],
      fr:['Autoriser Cloudflare Web Analytics à compter les visites et à mesurer le temps de chargement du jeu ?', 'En savoir plus', 'Refuser', 'Autoriser'],
      es:['¿Permites que Cloudflare Web Analytics cuente las visitas y mida el tiempo de carga del juego?', 'Más información', 'Rechazar', 'Permitir'],
      de:['Darf Cloudflare Web Analytics Besuche zählen und die Ladezeit des Spiels messen?', 'Mehr erfahren', 'Ablehnen', 'Erlauben'],
      it:['Consenti a Cloudflare Web Analytics di contare le visite e misurare i tempi di caricamento del gioco?', 'Dettagli', 'Rifiuta', 'Consenti'],
      'pt-BR':['Permitir que o Cloudflare Web Analytics conte visitas e meça o tempo de carregamento do jogo?', 'Saiba mais', 'Recusar', 'Permitir'],
      tr:['Cloudflare Web Analytics ziyaretleri sayabilir ve oyunun yükleme süresini ölçebilir mi?', 'Ayrıntılar', 'Reddet', 'İzin ver'],
      ja:['Cloudflare Web Analytics で訪問数とゲームの読み込み時間を測定してもよろしいですか？','詳細','許可しない','許可する'],
      ko:['Cloudflare Web Analytics에서 방문 횟수와 게임 로딩 시간을 측정하도록 허용할까요?', '자세히 보기', '거부', '허용'],
      'zh-Hans':['是否允许 Cloudflare Web Analytics 统计访问次数并测量游戏加载时间？','了解详情','拒绝','允许'],
      'zh-Hant':['是否允許 Cloudflare Web Analytics 統計造訪次數並測量遊戲載入時間？','瞭解詳情','拒絕','允許'],
      ar:['هل تسمح لخدمة Cloudflare Web Analytics بحساب الزيارات وقياس وقت تحميل اللعبة؟','التفاصيل','رفض','سماح'],
      hi:['क्या Cloudflare Web Analytics को विज़िट गिनने और गेम लोड होने का समय मापने की अनुमति दें?', 'जानें', 'नहीं', 'अनुमति दें'],
      bn:['Cloudflare Web Analytics-কে ভিজিট গুনতে এবং গেম লোড হতে কত সময় লাগে তা মাপতে দেবেন?', 'বিস্তারিত', 'না', 'অনুমতি দিন']
    };
    function render() {
      const lang = document.documentElement.lang;
      const labels = copy[lang] || copy.en;
      notice.querySelectorAll('span,a,button').forEach((el,i) => el.textContent = labels[i]);
      notice.querySelector('a').href = 'privacy/#' + (lang === 'ru' ? 'ru' : 'en');
    }
    new MutationObserver(render).observe(document.documentElement,{attributeFilter:['lang']});
    render();
    for (const b of notice.querySelectorAll('button')) b.onclick = () => choose(b.value);
  }
  sync();
})();
