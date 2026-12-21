/* Installation launcher only; real application and authentication remain on Apps Script TEST. */
'use strict';
(function(){
 const install=document.getElementById('install'),status=document.getElementById('status'),guide=document.getElementById('guide'),open=document.getElementById('open'),dialog=document.getElementById('installed');
 let promptEvent=null,waiting=false,busy=false,confirmed=false,launched=false;
 function set(state,message,help=true){status.dataset.state=state;status.textContent=message;guide.hidden=!help;install.hidden=state!=='ready';install.disabled=install.hidden;}
 const media=matchMedia('(display-mode: standalone)');
 const standalone=()=>media.matches||navigator.standalone===true;
 function launchInstalled(){if(launched||!standalone()||!navigator.onLine||document.visibilityState==='hidden')return;launched=true;location.replace(open.href);}
 function start(){if(standalone()){confirmed=true;promptEvent=null;set('standalone',navigator.onLine?'Đang mở ứng dụng TEST…':'Chưa có mạng. Kết nối lại để mở ứng dụng.',false);launchInstalled();}else set('guide','Cài icon để mở nhanh ứng dụng TEST.');}
 start();
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(confirmed||busy||waiting||typeof e.prompt!=='function')return;promptEvent=e;set('ready','Thiết bị hỗ trợ cài icon.',false);});
 install.addEventListener('click',async()=>{if(!promptEvent||busy||confirmed)return;const p=promptEvent;promptEvent=null;busy=true;set('prompting','Đang mở yêu cầu cài đặt…',false);try{await p.prompt();const c=await p.userChoice;if(!confirmed){waiting=c?.outcome==='accepted';set(waiting?'awaiting':'not-installed',waiting?'Đã chấp nhận yêu cầu, đang chờ trình duyệt xác nhận.':'Chưa cài đặt. Anh có thể cài sau.',!waiting);}}catch{if(!confirmed)set('not-installed','Chưa xác nhận cài đặt. Hãy dùng menu trình duyệt.');}finally{busy=false;}});
 window.addEventListener('appinstalled',()=>{if(confirmed)return;confirmed=true;waiting=false;promptEvent=null;set('installed','Trình duyệt xác nhận đã cài icon.',false);if(typeof dialog.showModal==='function'&&!dialog.open)dialog.showModal();});
 document.getElementById('close').addEventListener('click',()=>dialog.close());
 const change=()=>{if(standalone())start();};if(media.addEventListener)media.addEventListener('change',change);else if(media.addListener)media.addListener(change);
 window.addEventListener('online',()=>{if(standalone())start();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')launchInstalled();});
 if('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{if(!confirmed&&!promptEvent)set('guide','Chưa xác nhận môi trường cài đặt. Có thể mở App TEST hoặc dùng menu trình duyệt.');});
})();
