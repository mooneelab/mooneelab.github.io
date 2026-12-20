window.webRelease = Object.freeze({version:'1.0.1', build:6});
function attachLanguageMenu(select) {
  const $ = id => document.getElementById(id);
  const panel=$('languages');
  let drag;
  function menu(open){
    drag=null;
    panel.style.transform='';
    $('shade').hidden=$('languages').hidden=!open;
    $('language').setAttribute('aria-expanded',open);
    if(open) $('languages').querySelector('[aria-current=true]').focus();
  }
  // Only the compact bottom sheet is draggable. Keep the title fixed.
  panel.addEventListener('pointerdown',e=>{
    if(e.target!==panel || !e.isPrimary || getComputedStyle(panel).position!=='fixed')return;
    panel.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,y:e.clientY};
  });
  panel.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId) panel.style.transform='translateY('+Math.max(0,e.clientY-drag.y)+'px)';
  });
  for(const event of ['pointerup','pointercancel']) panel.addEventListener(event,e=>{
    if(drag?.id!==e.pointerId)return;
    const dismiss=event==='pointerup' && e.clientY-drag.y>panel.offsetHeight*.3;
    panel.style.transform='';
    drag=null;
    if(dismiss) menu(false);
  });
  $('language').onclick=()=>menu($('languages').hidden);
  for(const button of $('languages').querySelectorAll('button')) button.onclick=()=>{
    select(button.lang);menu(false);$('language').focus();
  };
  for(const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if(!$('languages').hidden && !e.target.closest('#language,#languages')) menu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !$('languages').hidden){menu(false);$('language').focus();}
  });
}
