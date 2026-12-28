const preview=false;
const $=id=>document.getElementById(id),v=id=>$(id).value.trim(),valid=(...ids)=>ids.every(x=>$(x).checkValidity()),n=id=>Number(v(id)),mx=x=>x.toLocaleString('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:2,minimumFractionDigits:0}),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names=['QUIO','Reactiva','Recompensas','Reseñas'],routes=['','reactiva','recompensas','resenas-google'],targets=['','https://reactiva.quio.mx/acceso/?prueba=1','https://recompensas.quio.mx/#prueba','https://buy.stripe.com/5kQ7sMetv44zdinfTCenS00'],trials=['','Preparar mi primer seguimiento','Crear mi cuenta','Continuar al pago'],rewards=['Un café gratis','Arreglo de barba','Tratamiento de cortesía','Una pieza de pan','Aspirado de cortesía','Un postre','Premio especial'],D=$('dialog'),historyLog=[]
let i=0,count=0,example=0,plan='',link='',steps=0
let journey, sent=new Set()
function clearJourney(){
 journey=null;sent.clear()
 try{sessionStorage.removeItem('quio_visit');for(const p of [1,2])document.cookie='quio_r'+p+'=;Max-Age=0;Path=/;Domain=quio.mx;Secure;SameSite=Lax'}catch{}
}
function meter(p,step){
 try{
 if(!window.quioConsent?.allows('analytics')||preview)return
 if(!journey)journey=JSON.parse(sessionStorage.getItem('quio_visit')||'null')
 if(!journey||Date.now()-journey.t>1800000){
 let u=new URLSearchParams(location.search),source=u.get('utm_source')|| (u.has('gclid')?'google':u.has('fbclid')?'facebook':document.referrer?new URL(document.referrer).hostname:'')
 let channel=/instagram|^ig$/i.test(source)?'Instagram':/facebook|^fb$|^meta$/i.test(source)?'Facebook':/google/i.test(source)?'Google':/whatsapp|wa.me|^wa$/i.test(source)?'WhatsApp':/tiktok/i.test(source)?'TikTok':source&&!/quio\.mx$/.test(source)?'Otros':'Directo o desconocido'
 journey={id:crypto.randomUUID(),channel,t:Date.now()};sent.clear()
 }
 journey.t=Date.now();sessionStorage.setItem('quio_visit',JSON.stringify(journey))
 if(!sent.has(p+step)){
 sent.add(p+step)
 fetch('https://ytxixruphgkgmgacmbnw.supabase.co/functions/v1/quio-conversiones',{method:'POST',body:JSON.stringify({id:journey.id,channel:journey.channel,p,step}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>sent.delete(p+step))
 }
 return journey.id
 }catch{}
}
window.addEventListener('quio:consent-change',e=>{if(e.detail.analytics)meter(i,'vista');else clearJourney()})
function outbound(p){
 let url=targets[p]
 try{
 let id=meter(p,'salida')
 if(id&&p===3)return url+'?client_reference_id='+id
 if(id)document.cookie='quio_r'+p+'='+id+';Path=/;Domain=quio.mx;Secure;SameSite=Lax;Max-Age=1800'
 }catch{}
 return url
}
function track(event){
 if(event==='vista')meter(i,'vista')
 if(['plan199','plan399','plan699','buy1','buy3'].includes(event))meter(event==='buy1'?1:event==='buy3'?3:2,'intencion')
 if(['send','floatwa'].includes(event))meter(i,'whatsapp')
 if(['demo_editada','qr_generado','stamp','msg'].includes(event))meter(i,'demo')
 if(event==='video_inicio')meter(i,'video')

 const record={event:'quio_commercial_click',action:event,service:names[i],location:'ventas'}
 for(const key of ['utm_source','utm_campaign','utm_medium']){const val=new URLSearchParams(location.search).get(key);if(val&&/^[a-z0-9_-]{1,60}$/i.test(val))record[key]=val}
 if(preview)historyLog.push(names[i]+' · '+event)
 else if(window.quioConsent?.allows('analytics')){(window.dataLayer??=[]).push(record);window.dispatchEvent(new CustomEvent('quio:commercial',{detail:record}))}
}
const btn=(k,l)=>'<button class="btn" data-do="'+k+'">'+l+'</button>'
function modal(h,b){D.innerHTML='<button class="x" aria-label="Cerrar" data-do="close">×</button><small>'+(preview?'Vista previa · Sin envíos ni cargos':'QUIO')+'</small><h2>'+h+'</h2>'+b;if(!D.open)D.showModal();D.scrollTop=0}
function dest(url,title){if(preview)modal(title,'<p>En la versión publicada se abriría '+esc(new URL(url,location.href).hostname||'QUIO')+'. En esta prueba te quedas aquí.</p>'+btn('close','Volver'));else location.href=url}
function calcReact(){
 const cents=Math.round(n('avgFee')*100),jobs=Number(document.querySelector('.jobs [aria-pressed=true]').textContent)
 const ok=valid('avgFee')&&cents>0
 $('bars').hidden=!ok
 $('breakEven').textContent=''

 if(!ok){$('result').textContent='Escribe un precio mayor que cero, con hasta dos decimales.';return}
 const total=cents*jobs,base=Math.max(total,39900)
 const each=Math.ceil(39900/jobs)
 $('breakEven').innerHTML=total<39900?'Con esas ventas aún faltan <b>'+mx((39900-total)/100)+'</b> para igualar la mensualidad, antes de descontar tus costos.':'Para cubrir Reactiva, '+(jobs===1?'ese servicio':'cada servicio')+' debe dejarte al menos <b>'+(each/100).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:each%100?2:0})+'</b> después de tus costos.'
 const bars=$('bars').querySelectorAll('i')
 bars[0].style.width=(100*total/base)+'%'
 bars[1].style.width=(100*39900/base)+'%'
 $('result').innerHTML='<span>'+jobs+(jobs===1?' servicio':' servicios')+' de '+mx(cents/100)+'</span><strong>'+mx(total/100)+'</strong> en ventas adicionales'
}
document.querySelectorAll('.jobs button').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.jobs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
 calcReact();track('demo_editada')
}))
function rewardMath(g){
 const ok=valid('goal')
 $('rewardName').textContent=v('prize')||'Tu premio'
 $('rewardCount').textContent=ok?g+' sellos por premio':'Elige de 2 a 20 sellos'
 $('lessGoal').disabled=ok&&g<=2
 $('moreGoal').disabled=ok&&g>=20
 const ready=ok&&valid('unitMargin','gift')
 const box=$('profit')
 box.classList.toggle('incomplete',!ready)
 if(!ready){
  $('rewardBefore').textContent=!ok?'Ajusta los sellos con los botones de arriba.':'Revisa los importes. Usa hasta dos decimales y un costo de premio de cero o más.'
  return
 }
 const gross=Math.round(n('unitMargin')*100)*g,cost=Math.round(n('gift')*100),left=gross-cost
 const money=c=>(c/100).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:c%100?2:0})
 $('rewardBefore').textContent=g+' compras × '+money(gross/g)+' = '+money(gross)+' antes del premio'
 $('rewardCost').textContent=money(cost)
 $('rewardLeft').textContent=money(Math.abs(left))
 $('rewardLabel').textContent=left<0?'Pierdes':left===0?'Te quedan':left===100?'Te queda':'Te quedan'
 box.classList.toggle('loss',left<=0)
 box.querySelector('.rewardBar').hidden=gross<=0
 box.querySelector('i').style.width=(gross>0?Math.min(100,cost*100/gross):0)+'%'
 const avg=Math.round(cost/g)
 $('perSale').textContent=left<0?'El premio no se cubre con estas compras. Revisa tus costos.':left===0?'El premio consume todo lo que te dejan las compras.':cost===0?'Este premio no tiene costo directo.':avg===0?'El premio cuesta menos de $0.01 por compra.':'Destinas '+(cost%g?'aprox. ':'')+money(avg)+' por venta al premio.'
}
for(const id of ['lessGoal','moreGoal'])$(id)?.addEventListener('click',()=>{
 const old=n('goal')
 $('goal').value=valid('goal')?old+(id==='moreGoal'?1:-1):10
 card(true);track('demo_editada')
})
function card(reset=false){
 if(reset)count=0
 const g=n('goal'),ok=valid('goal')&&v('shop').length>=2&&v('prize')
 document.querySelector('[data-do=stamp]').disabled=!ok
 document.querySelector('[data-do=stamp]').textContent=count===g?'Canjear premio de prueba':'Agregar sello de prueba'
 $('ticket').innerHTML=ok?'<strong>'+esc(v('shop'))+'</strong><div class="row">'+Array.from({length:g},(_,k)=>'<span class="dot '+(k<count?'yes':'')+'">'+(k<count?'✓':'')+'</span>').join('')+'</div>'+count+' de '+g+' · '+(count===g?'¡Premio listo! ':'')+esc(v('prize')):'Escribe tu negocio, el premio y una meta de 2 a 20 sellos.'
 rewardMath(g)
 const k=valid('stores','users','customers')?[[1,2,500],[1,8,1500],[2,15,3000]].findIndex(a=>a.every((x,j)=>x>=n(['stores','users','customers'][j]))):-2
 plan=['Inicial','Profesional','Avanzado'][k]||''
 $('recommend').textContent=k===-2?'Usa cantidades enteras positivas.':plan?'Por capacidad te conviene el plan '+plan+'.':'Tus necesidades superan estos planes. Consulta con QUIO antes de contratar.'

}
function qr(){
 link=''
 try{
 const url=new URL(v('url'))
 if(url.protocol!=='https:'||url.username||url.password||url.port||!(url.hostname==='g.page'&&/^\/r\/[\w-]+\/review\/?$/.test(url.pathname)||['search.google.com','www.google.com','google.com'].includes(url.hostname)&&/^\/local\/writereview\/?$/.test(url.pathname)&&/^[\w-]+$/.test(url.searchParams.get('placeid')||'')||['maps.app.goo.gl','share.google'].includes(url.hostname)&&url.pathname.length>4))throw Error()
 const code=qrcode(0,'M');code.addData(url.href);code.make()
 $('plate').hidden=true;$('qr').innerHTML='<canvas id="canvas" aria-label="QR del enlace indicado"></canvas><p>Comprueba con tu celular que abre el perfil correcto. Un enlace de Maps puede abrir la ficha general.</p>'+btn('download','Descargar QR en PNG')
 const c=$('canvas'),ctx=c.getContext('2d'),size=code.getModuleCount()
 c.width=c.height=(size+8)*12;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black'
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(code.isDark(y,x))ctx.fillRect((x+4)*12,(y+4)*12,12,12)
 link=url.href;track('qr_generado')
 }catch{$('plate').hidden=false;$('qr').textContent='Pega un enlace HTTPS de reseñas de Google o un enlace corto de Google Maps. No uses el nombre del negocio.'}
}
function save(href,name){let a=document.createElement('a');a.href=href;a.download=name;a.click()}
async function guidePDF(){
 const b=document.querySelector('[data-do=kit]')
 if(b.disabled)return
 if(!valid('goal')||!v('prize')||!v('shop')){
   const field=!v('shop')?'shop':!valid('goal')?'goal':'prize'
   $(field).focus();$(field).setCustomValidity('Completa tu tarjeta de ejemplo para descargar la guía.');$(field).reportValidity();$(field).setCustomValidity('');return
 }
 const shop=v('shop'),prize=v('prize'),goal=n('goal'),label=b.textContent
 b.disabled=true;b.textContent='Preparando PDF…'
 try{
  const r=await fetch('/assets/ventas-b/mostrador-v2.json')
  if(!r.ok)throw Error()
  const {pdf,chars,font}=await r.json()
  function field(text,x,y,w,size){
   const letters=Array.from(text.normalize('NFC').replace(/\s+/gu,' '),ch=>chars[ch]||chars['?'])
   const len=letters.reduce((a,c)=>a+c[1],0)
   const scale=Math.min(size,w*1000/len)
   return 'BT '+font+' '+scale.toFixed(3)+' Tf 0.098 0.078 0.173 rg 1 0 0 1 '+x+' '+(792-y)+' Tm <'+letters.map(c=>c[0]).join('')+'> Tj ET\n'
  }
  const draw=field(shop,118,238,320,13)+field(prize,118,265,320,13)+field(goal+' sellos',474,262,93,17)
  const base=atob(pdf),start=base.indexOf('%CUSTOM')
  if(start<0||draw.length>2048)throw Error()
  const raw=base.slice(0,start)+draw.padEnd(2048,' ')+base.slice(start+2048)
  const url=URL.createObjectURL(new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:'application/pdf'}))
  save(url,'QUIO-Recompensas-Manual-de-operacion.pdf')
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }catch{modal('No se pudo preparar el PDF','<p>Verifica tu conexión y vuelve a intentar la descarga.</p>'+btn('close','Cerrar'))}
 finally{b.disabled=false;b.textContent=label}
}
function kit(){
 if(i===2)return guidePDF()
 let content=['','1. Importa solo contactos con permiso de seguimiento. Define el intervalo por servicio.\n2. Revisa pendientes. Mensaje sugerido\nHola, [nombre]. Ya se acerca la fecha de [servicio]. ¿Te comparto horarios disponibles?\n3. Registra respuestas, citas y servicios realizados por separado. Respeta las bajas.',
 'Meta de '+v('goal')+' sellos. Premio sugerido — '+v('prize')+'.\n1. Define qué compras cuentan y explica las condiciones antes de registrar al cliente.\n2. En caja pregunta “¿Quieres acumular sellos con tu compra? Escanea nuestro QR y recibe la tarjeta por WhatsApp”.\n3. Escanea la tarjeta, registra la visita y confirma el canje al entregar el premio. Nunca premies reseñas.',
 '1. Prueba el NFC y el QR de la placa en tu mostrador.\n2. Invita a todos por igual. “¿Nos cuentas cómo te fue? Puedes acercar tu celular o escanear aquí para compartir tu experiencia en Google”.\n3. Respeta la decisión del cliente. No ofrezcas beneficios por opinar.'][i]
 save('data:text/plain;charset=utf-8,'+encodeURIComponent('QUIO '+names[i]+' · Guía de mostrador\n\n'+content),'QUIO-'+names[i]+'.txt')
}
function chat(start=false){
 let message=start?'Hola, ¿hay lugar para el arranque guiado de QUIO Reactiva?':['Hola, quiero elegir la herramienta de QUIO para mi negocio.','Hola, me interesa Reactiva por $399 al mes. '+'¿Cómo cargo a mis primeros clientes?','Hola, quiero probar Recompensas. '+(plan?'Me interesa el plan '+plan+'. ':'')+'¿Cómo activo mi tarjeta?','Hola, me interesa la placa de $499. ¿Tienen disponibilidad y qué día entregan en mi colonia de Hermosillo?'][i]
 modal('Tu mensaje para QUIO','<textarea aria-label="Mensaje para QUIO" id="draft">'+message+'</textarea><p>Podrás revisarlo antes de enviarlo.</p>'+btn('send',preview?'Simular apertura de WhatsApp':'Abrir WhatsApp'))
}
function review(){
 if(i===2&&document.querySelector('[data-do=stamp]').disabled){$(v('shop').length<2?'shop':!valid('goal')?'goal':'prize').focus();return}
 let s=['','14 días gratis sin tarjeta. Comienza con clientes que ya necesitan seguimiento. Después, $399 MXN al mes.',i===2?'<b>'+esc(v('shop'))+'</b> · '+n('goal')+' sellos para obtener '+esc(v('prize'))+'.<br>Prueba del plan Inicial por 7 días sin tarjeta. '+(plan?'Plan sugerido al contratar: '+plan+'.':'Consulta la capacidad antes de contratar.'):'','Placa NFC y QR de 10 × 10 cm. $499 MXN con IVA, pago único. Entrega en Hermosillo sujeta a disponibilidad. Después del pago coordinamos la configuración por WhatsApp.'][i]
 modal('QUIO '+names[i],'<p>'+s+'</p>'+(i===3?btn('wa','Confirmar entrega por WhatsApp')+'<label><input id="ready" type="checkbox" style="width:auto;min-height:0"> Ya confirmé disponibilidad y entrega</label>':'<p>'+(i===2?'Configura la tarjeta en tu cuenta después de registrarte. ':'')+'Confirma tu correo para iniciar. Al terminar la prueba tú decides si contratas.</p>')+'<div role="status" id="warning"></div>'+btn('go',trials[i]))
}
function action(k){
 track(k)
 switch(k){
 case 'close':D.close();break
 case 'login1':dest('https://reactiva.quio.mx/acceso/','Acceso a Reactiva');break
 case 'login2':dest('https://recompensas.quio.mx/#acceso','Acceso a Recompensas');break
 case 'start':case 'wa':chat(k==='start');break
 case 'floatwa':dest('https://wa.me/526621997803?text='+encodeURIComponent(['Hola, ¿qué herramienta de QUIO me recomiendan para mi negocio?','Hola, quiero probar Reactiva. ¿Cómo importo a mis clientes?','Hola, ¿qué plan de Recompensas me conviene para mi negocio?','Hola, me interesa la placa de $499. ¿Hay disponibilidad en Hermosillo?'][i]),'WhatsApp de QUIO');break
 case 'send':dest('https://wa.me/526621997803?text='+encodeURIComponent(v('draft')),'WhatsApp de QUIO');break
 case 'stamp':if(count===n('goal')){count=0;modal('Premio canjeado','<p>Así comienza una nueva tarjeta de prueba.</p>'+btn('close','Volver a mi tarjeta'))}else count++;card();break
 case 'branches':example=0;modal('Un programa en dos sucursales','<p>Ejemplo del plan Avanzado. Tu cliente compra en ambas sucursales con la misma tarjeta.</p><div class="result" id="branch">0 sellos</div>'+btn('branch','Sumar en sucursal Centro'));break
 case 'branch':example++;$('branch').textContent='Centro · '+Math.ceil(example/2)+' + Norte · '+Math.floor(example/2)+' = '+example+' en la misma tarjeta';D.querySelector('[data-do=branch]').textContent='Sumar en sucursal '+(example%2?'Norte':'Centro');break
 case 'qr':qr();break
 case 'download':save($('canvas').toDataURL(),'QUIO-QR.png');break
 case 'msg':modal('Mensaje de ejemplo','<p>Hola, Ana. Ya pasaron cuatro semanas desde el último baño de Luna. ¿Te comparto los horarios que tenemos esta semana?</p><p>En Reactiva tú revisas y envías el mensaje por WhatsApp.</p>'+btn('appt','Simular que agendó'));break
 case 'appt':modal('Cita de ejemplo agendada','<p>El servicio se registra como realizado cuando atiendes a Luna. Una cita todavía no es una venta.</p>'+btn('next','Probar Reactiva'));break
 case 'print':{
 const text=['','Registra tu servicio para que podamos recordarte cuándo toca volver.','Suma un sello por cada compra que cumpla las condiciones. Pregunta en caja cómo recibir tu tarjeta por WhatsApp.','¿Cómo te fue? Acerca tu celular o escanea la placa para contar tu experiencia en Google.'][i]
 save('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820"><rect width="1200" height="820" rx="48" fill="#191528"/><g font-family="Arial" fill="white" font-weight="bold"><text x="80" y="135" fill="#c7afff" font-size="44">QUIO · '+names[i]+'</text>'+text.match(/.{1,29}(?:\s|$)/g).map((l,k)=>'<text font-size="62" x="80" y="'+(265+k*93)+'">'+l+'</text>').join('')+'</g></svg>'),'Mostrador-'+names[i]+'.svg');break}
 case 'kit':kit();break
 case 'buy3':dest(outbound(3),'Comprar mi placa · $499 MXN');break
 case 'trial1':case 'trial2':dest(outbound(Number(k.slice(-1))),'Crear cuenta · '+(k==='trial1'?14:7)+' días gratis');break
 case 'buy1':case 'plan199':case 'plan399':case 'plan699':{
 const r=k==='buy1',a=r?'Reactiva':({plan199:'Inicial',plan399:'Profesional',plan699:'Avanzado'})[k]
 modal('Contratar '+a+' · $'+(r?399:k.slice(4))+'/mes','<p>Entra a QUIO '+(r?'Reactiva':'Recompensas')+'. En tu panel, elige el plan '+a+' y confirma el pago en Stripe.</p>'+btn(r?'login1':'login2','Iniciar sesión para contratar')+'<p>¿Eres nuevo? Crea tu cuenta con '+(r?14:7)+' días de prueba '+(r?'':'del plan Inicial ' )+'sin tarjeta ni cobro automático.</p>'+btn(r?'trial1':'trial2','Crear mi cuenta'));D.lastElementChild.classList.add('light');break}
 case 'next':review();break
 case 'go':location.href=outbound(i);break
 case 'film':playFilm();break
 }}

function init(){
 D.close();link='';count=0
 if(preview){let p=location.hash.slice(1).split('#')[0];i=Math.max(0,routes.indexOf(p));$('root').innerHTML=$('page'+i).innerHTML;document.title='QUIO · '+names[i];window.scrollTo(0,0)}
 else i=Number(document.body.dataset.id)
 if(i===1)calcReact()
 if(i===2)card()
 track('vista');if(preview&&location.hash.endsWith('#planes'))$('planes')?.scrollIntoView()
}
document.addEventListener('input',e=>{
 if(!e.target.closest('main'))return
 if(!e.target.dataset.touched){track('demo_editada');e.target.dataset.touched='1'}
 if(i===1)calcReact()
 if(i===2){
 if(e.target.id==='kind')$('prize').value=rewards[e.target.selectedIndex];card(['kind','goal','prize','shop'].includes(e.target.id))}
 if(i===3){link='';$('plate').hidden=false;$('qr').innerHTML=''}
})
document.addEventListener('click',e=>{
 let a=e.target.closest('a'),b=e.target.closest('[data-do]')
 if(b){document.querySelector('.sign').open=false;action(b.dataset.do);return}
 if(!e.target.closest('.sign'))document.querySelector('details.sign')?.removeAttribute('open')
 if(!a)return
 let h=a.getAttribute('href')
 if(a.classList.contains('pick'))track('elegir_'+a.id)
 if(a.closest('.sign')&&h.startsWith('https://')){e.preventDefault();document.querySelector('.sign').open=false;dest(h,'Iniciar sesión en '+a.textContent);return}
 if(h.includes('wa.me')){e.preventDefault();return chat()}
 if(preview){
 e.preventDefault();D.close()
 if(!h.startsWith('#'))return dest(h.startsWith('/')?'https://quio.mx'+h:h,'Enlace de QUIO')
 let id=h.slice(1)
 if(id==='inicio'||routes.includes(id.split('#')[0])){if(h===location.hash)init();else location.hash=id;return}
 $(id)?.scrollIntoView()
 }
 if(h==='#calculadora')track('demo')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('details.sign')?.removeAttribute('open')})
if(preview)window.addEventListener('hashchange',init)
init()
function updateBar(){
 const bar=document.querySelector('.bar'), hero=document.querySelector('.top .actions')
 if(!bar||!hero)return
 let other=[...document.querySelectorAll('.plan .btn, .band .btn, .tool [data-do=buy1], .tool [data-do=next]')].some(b=>{let rect=b.getBoundingClientRect();return rect.bottom>0&&rect.top<innerHeight})
 bar.classList.toggle('show',hero.getBoundingClientRect().bottom<0&&!other&&document.querySelector(".last").getBoundingClientRect().top>innerHeight)
}
window.addEventListener('scroll',updateBar,{passive:true})
window.addEventListener('resize',updateBar)
window.addEventListener('hashchange',updateBar)
updateBar()

function stopFilm(){
 const video=D.querySelector('video')
 if(video){video.pause();video.removeAttribute('src');video.load()}
 D.classList.remove('cinema')
}
function playFilm(){
 const holder=$('clip'),o=holder.dataset
 const player=document.createElement('video')
 player.controls=true;player.playsInline=true;player.preload='none'
 player.setAttribute('aria-label','Cómo funciona QUIO '+names[i])
 const cc=document.createElement('track')
 cc.kind='captions';cc.srclang='es';cc.label='Español';cc.src=o.captions
 player.append(cc)
 const cta=document.querySelector('.top .actions .btn').cloneNode(true)
 D.innerHTML='<div class="row"><b>QUIO '+names[i]+'</b><button class="x" aria-label="Cerrar video" data-do="close">×</button></div><p hidden role="status">No se pudo reproducir el video. Puedes continuar con el botón de abajo.</p>'
 D.classList.add('cinema')
 D.append(player,cta)
 cta.addEventListener('click',()=>{stopFilm();D.close()})
 D.showModal()
 const marks=new Set()
 function mark(x){if(!marks.has(x)){marks.add(x);track('video_'+x)}}
 player.addEventListener('playing',()=>mark('inicio'))
 player.addEventListener('timeupdate',()=>{
  if(!Number.isFinite(player.duration)||!player.duration)return
  for(const k of [25,50,75])if(player.currentTime/player.duration>=k/100)mark(k)
 })
 player.addEventListener('ended',()=>{mark(100);cta.focus({preventScroll:true})})
 player.addEventListener('volumechange',()=>{if(player.muted)cc.track.mode='showing'})
 player.addEventListener('error',()=>{if(player.hasAttribute('src'))D.querySelector('p[role=status]')?.removeAttribute('hidden')})
 player.src=o.video
 player.play().catch(()=>{})
}
D.addEventListener('close',()=>{if(!D.open)stopFilm()})


const drawer=$('drawer'),mobileView=matchMedia('(max-width: 760px)')
$('openNav').addEventListener('click',()=>{
 document.querySelector('.sign').open=false
 drawer.showModal()
 $('dismiss').focus()
})
drawer.addEventListener('click',e=>{
 if(e.target.closest('a,button')||e.clientX<drawer.getBoundingClientRect().left)drawer.close()
})
function adaptLinks(){
 if(!mobileView.matches)drawer.close()
 document.querySelectorAll('footer .links').forEach(d=>{
 d.open=!mobileView.matches
 d.querySelector('summary').tabIndex=mobileView.matches?0:-1
 })
}
mobileView.addEventListener('change',adaptLinks)
adaptLinks()
document.querySelectorAll('footer summary').forEach(s=>s.addEventListener('click',e=>{if(!mobileView.matches)e.preventDefault()}))
document.addEventListener('focusin',e=>{if(!e.target.closest('.sign'))document.querySelector('.sign').open=false})
