// El ID de medición de GA4 es público. Se puede reemplazar con PUBLIC_GA_MEASUREMENT_ID al compilar.
export const gaId = (import.meta.env.PUBLIC_GA_MEASUREMENT_ID || 'G-CCFQR8H48L').trim();

export function usarAnalitica(pathname: string, noindex = false): boolean {
  const esDashboard = /^\/dashboard(?:\/|\.html|$)/.test(pathname);
  return !noindex && !esDashboard && /^G-[A-Z0-9]+$/.test(gaId);
}

export function scriptConsentimiento(id: string): string {
  return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
(function(){
var id='${id}',clave='cookie_consent_v1',cargado=false,estado=null;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
function leer(){try{var v=window.localStorage.getItem(clave);return v==='accepted'||v==='rejected'?v:null;}catch(e){return null;}}
function borrarCookies(){
  try{
    var partes=location.hostname.split('.'),dominios=[''];
    for(var i=0;i<partes.length;i++){var d=partes.slice(i).join('.');dominios.push(d,'.'+d);}
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(/^(_ga|_gid|_gat)(_|$)/.test(n)){
        dominios.forEach(function(d){document.cookie=n+'=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/'+(d?'; Domain='+d:'');});
      }
    });
  }catch(e){}
}
function aplicar(v){
  estado=v;
  if(v==='accepted'){
    window['ga-disable-'+id]=false;
    gtag('consent','update',{analytics_storage:'granted'});
    if(!cargado){
      cargado=true;
      var s=document.createElement('script');
      s.async=true;
      s.src='https://www.googletagmanager.com/gtag/js?id='+id;
      gtag('js',new Date());
      gtag('config',id);
      document.head.appendChild(s);
    }
  }else{
    window['ga-disable-'+id]=true;
    gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
    borrarCookies();
  }
}
window.__leerConsentimientoCookies=function(){return estado;};
window.__actualizarConsentimientoCookies=function(v){
  if(v!=='accepted'&&v!=='rejected')return;
  try{window.localStorage.setItem(clave,v);}catch(e){}
  if(v==='accepted'&&estado==='accepted'&&cargado)return;
  aplicar(v);
};
var guardado=leer();
if(guardado==='accepted'){aplicar('accepted');}
else{
  estado=guardado;
  window['ga-disable-'+id]=true;
}
window.addEventListener('storage',function(e){
  if(e.key!==clave&&e.key!==null)return;
  var v=leer();
  if(v!==estado)aplicar(v);
  window.dispatchEvent(new Event('cookies:cambio'));
});
window.addEventListener('pageshow',function(e){
  if(!e.persisted)return;
  var v=leer();
  if(v!==estado)aplicar(v);
  window.dispatchEvent(new Event('cookies:cambio'));
});
})();`;
}
