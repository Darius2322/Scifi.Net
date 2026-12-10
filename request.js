(function(){
'use strict';
var SB_URL='https://aegwcqlksoymnuwobuvm.supabase.co', SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFlZ3djcWxrc295bW51d29idXZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNzM5NDEsImV4cCI6MjA5NTc0OTk0MX0.-s98_nmWACS_KcC45UmC1DOxP5XfCS81RFGKsGPn5Hk';
var HINTS={
  hotspot_install:'For shops, estates and cyber cafes. Tell us where and roughly how many customers you expect.',
  home_install:'For a home or small office. Tell us how many people will use it.',
  problem:'Describe what is not working and, if you have one, the voucher code or the time it happened.',
  question:'Ask anything about packages, prices or coverage.',
  agent:'Want to sell SciFi vouchers in your area? Tell us where you are based.'
};
var $=function(id){return document.getElementById(id);};
var form=$('rq-form'), err=$('rq-err'), btn=$('rq-send'), opened=Date.now();
function kind(){var r=form.querySelector('input[name=kind]:checked');return r?r.value:'hotspot_install';}
function hint(){$('kind-hint').textContent=HINTS[kind()]||'';}
form.addEventListener('change',function(e){if(e.target.name==='kind')hint();});
hint();
$('f-msg').addEventListener('input',function(){$('f-count').textContent=this.value.length+' / 600';});
function normPhone(p){
  var d=String(p||'').replace(/[\s\-().]/g,'');
  var m=/^(?:\+?254|0)([17]\d{8})$/.exec(d);
  return m?'+254'+m[1]:null;
}
function show(msg){err.textContent=msg;err.hidden=false;err.scrollIntoView({block:'nearest'});}
function bad(el,on){el.setAttribute('aria-invalid',on?'true':'false');}
function refCode(){
  var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=new Uint8Array(8),o='RQ-';
  (window.crypto||window.msCrypto).getRandomValues(b);
  for(var i=0;i<8;i++)o+=a[b[i]%a.length];
  return o;
}
function done(ref,phone){
  form.hidden=true; $('rq-done').hidden=false;
  $('done-ref').textContent=ref; $('done-phone').textContent=phone;
  window.scrollTo({top:0,behavior:'smooth'});
}
form.addEventListener('submit',function(e){
  e.preventDefault(); err.hidden=true;
  var name=$('f-name').value.trim(), phone=normPhone($('f-phone').value), area=$('f-area').value.trim(), msg=$('f-msg').value.trim();
  bad($('f-name'),false);bad($('f-phone'),false);
  if(name.length<2){bad($('f-name'),true);show('Please enter your name.');$('f-name').focus();return;}
  if(!phone){bad($('f-phone'),true);show('Enter a Kenyan phone number, for example 0712 345 678.');$('f-phone').focus();return;}
  // bots: hidden field filled, or form submitted in under 3 seconds. Pretend it worked.
  if($('f-web').value||Date.now()-opened<3000){done('RQ-'+Math.random().toString(36).slice(2,10).toUpperCase(),phone);return;}
  // one request per minute from the same device
  try{var last=+localStorage.getItem('scifi_rq_last')||0;if(Date.now()-last<60000){show('Please wait a minute before sending another request.');return;}}catch(x){}
  var ref=refCode();
  var body={id:ref,kind:kind(),name:name,phone:phone,area:area||null,message:msg||null};
  btn.disabled=true; btn.textContent='Sending...';
  fetch(SB_URL+'/rest/v1/public_requests',{
    method:'POST',
    headers:{'Content-Type':'application/json','apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Prefer':'return=minimal'},
    body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer'
  }).then(function(r){
    if(r.status===201||r.status===204){ try{localStorage.setItem('scifi_rq_last',String(Date.now()));}catch(x){} done(ref,phone); return; }
    return r.text().then(function(t){
      if(/too_many/i.test(t)) show('We have already received several requests from this number. Please wait an hour, or call 0110 554 040.');
      else show('We could not send your request. Check your connection and try again, or call 0110 554 040.');
    });
  }).catch(function(){ show('No connection. Check your internet and try again.'); })
  .then(function(){ btn.disabled=false; btn.textContent='Send request'; });
});
$('rq-again').addEventListener('click',function(){form.reset();$('f-count').textContent='0 / 600';form.hidden=false;$('rq-done').hidden=true;opened=Date.now();hint();});
})();
