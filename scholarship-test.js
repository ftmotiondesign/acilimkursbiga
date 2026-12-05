import {auth,db,isAdmin} from './firebase-core.js';
import {onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {collection,addDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const form=document.getElementById('scholarshipTestForm');
if(form){
 const testMode=new URLSearchParams(location.search).get('test')==='1';
 const status=form.querySelector('[role=status]'),button=form.querySelector('[type=submit]');
 const fields=[...form.querySelectorAll('input,select')];
 let busy=false;
 const success=document.createElement('dialog');
 success.setAttribute('aria-labelledby','acSuccessTitle');
 success.style.cssText='width:min(420px,calc(100% - 32px));max-width:420px;max-height:90vh;overflow:auto;border:0;border-radius:22px;padding:0;box-shadow:0 20px 70px #16254555;text-align:center;color:#18264b;background:#fff';
 success.innerHTML='<div style="padding:28px 24px 24px"><div aria-hidden="true" style="display:grid;place-items:center;margin:0 auto 17px;width:72px;height:72px;border-radius:50%;background:#e5f7ed;color:#16834c;font-size:42px">✓</div><small style="font-weight:bold;letter-spacing:1px;color:#52627b">AÇILIM KURS BİGA</small><h2 id="acSuccessTitle" style="margin:12px 0;font-size:26px">Başvurunuz alındı!</h2><p style="line-height:1.6;margin:0 0 12px">Test başvurunuz başarıyla kaydedildi ve yönetim paneline gönderildi.</p><p style="font-size:13px;color:#657084;margin:0 0 22px">Bu bir test kaydıdır; gerçek sınav başvurusu değildir.</p><button type="button" autofocus style="width:100%;border:0;border-radius:10px;padding:14px;background:#18264b;color:#fff;font-weight:bold;cursor:pointer">Tamam</button></div>';
 const popupStyle=document.createElement('style');popupStyle.textContent='#acScholarshipSuccess::backdrop{background:rgba(14,25,48,.67)}';document.head.append(popupStyle);success.id='acScholarshipSuccess';document.body.append(success);
 success.querySelector('button').onclick=()=>success.close();
 success.addEventListener('close',()=>document.getElementById('acScholarshipOpen')?.focus({preventScroll:true}));
 function showSuccess(){const dialog=form.closest('dialog');if(dialog?.open)dialog.close();if(!success.open)success.showModal();}
 
 const fill=document.createElement('button');fill.type='button';fill.textContent='Test bilgilerini otomatik doldur';fill.style.cssText='width:100%;padding:12px;margin:0 0 12px;border:0;border-radius:8px;background:#18264b;color:white;font-weight:bold;cursor:pointer';fill.hidden=true;form.prepend(fill);
 function sync(){const allowed=testMode&&isAdmin(auth.currentUser);fields.forEach(f=>f.disabled=!allowed||busy);button.disabled=!allowed||busy;fill.hidden=!allowed;fill.disabled=busy;}
 // Test mode accepts fixed fictional identifiers, never real identity numbers or phones.
 const expected={ad:'Test Öğrenci',veliAd:'Test Veli',tcKimlikNo:'10000000000',telefon:'05000000000',ikinciTelefon:'05000000001',okul:'Test Okulu'};
 fill.onclick=()=>{if(!testMode||!isAdmin(auth.currentUser)||busy)return;for(const [k,v] of Object.entries(expected))form.elements.namedItem(k).value=v;form.elements.namedItem('sinif').value='5. Sınıf';form.elements.namedItem('tarih').value='TEST';form.elements.namedItem('saat').value='10:00';form.elements.namedItem('kvkkOkundu').checked=true;status.textContent='Örnek bilgiler dolduruldu. Başvurumu Tamamla butonuna basın.'};
 form.querySelector('[name=telefon]').placeholder='0500 000 00 00';
 form.querySelector('[name=ikinciTelefon]').placeholder='0500 000 00 01';
 onAuthStateChanged(auth,()=>{sync();if(testMode&&isAdmin(auth.currentUser)){status.textContent='Test verileri: Test Öğrenci / Test Veli / 10000000000 / 05000000000 / 05000000001 / Test Okulu.';}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||!testMode||!isAdmin(auth.currentUser)||!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));for(const k of ['telefon','ikinciTelefon'])data[k]=String(data[k]||'').replace(/\D/g,'');
  for(const [k,v] of Object.entries(expected)){if(String(data[k]||'').trim()!==v){status.textContent='Hatalı test alanı: '+k+'. Otomatik doldurma düğmesini kullanın.';return}}
  if(data.tarih!=='TEST'||data.saat!=='10:00'||!data.kvkkOkundu){status.textContent='Test tarihi, saati veya onayı eksik.';return;}
  busy=true;sync();status.textContent='Test kaydı gönderiliyor…';
  try{await addDoc(collection(db,'applications'),{type:'Bursluluk Sınavı',ad:data.ad,veliAd:data.veliAd,telefon:data.telefon,ikinciTelefon:data.ikinciTelefon,okul:data.okul,sinif:data.sinif,sinavTarihi:'TEST',sinavSaati:data.saat,test:true,not:'TEST — gerçek başvuru değildir',createdAt:serverTimestamp()});form.reset();status.textContent='Test başvurusu kaydedildi.';showSuccess()}catch(err){status.textContent='Kayıt başarısız: '+(err.code||'bağlantı hatası')}finally{busy=false;sync()}
 });
}
