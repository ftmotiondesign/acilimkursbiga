import {auth,db,isAdmin} from './firebase-core.js';
import {onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {collection,addDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
const form=document.getElementById('scholarshipTestForm');
if(form){
 const testMode=new URLSearchParams(location.search).get('test')==='1';
 const status=form.querySelector('[role=status]'),button=form.querySelector('[type=submit]');
 const fields=[...form.querySelectorAll('input,select')];
 let busy=false;
 function sync(){const allowed=testMode&&isAdmin(auth.currentUser);fields.forEach(f=>f.disabled=!allowed||busy);button.disabled=!allowed||busy;}
 // Test mode accepts fixed fictional identifiers, never real identity numbers or phones.
 const expected={ad:'Test Öğrenci',veliAd:'Test Veli',tcKimlikNo:'10000000000',telefon:'05000000000',ikinciTelefon:'05000000001',okul:'Test Okulu'};
 form.querySelector('[name=telefon]').placeholder='0500 000 00 00';
 form.querySelector('[name=ikinciTelefon]').placeholder='0500 000 00 01';
 onAuthStateChanged(auth,()=>{sync();if(testMode&&isAdmin(auth.currentUser)){status.textContent='Test verileri: Test Öğrenci / Test Veli / 10000000000 / 05000000000 / 05000000001 / Test Okulu.';}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||!testMode||!isAdmin(auth.currentUser)||!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));for(const k of ['telefon','ikinciTelefon'])data[k]=String(data[k]||'').replace(/\D/g,'');
  for(const [k,v] of Object.entries(expected)){if(String(data[k]||'').trim()!==v){status.textContent='Yalnızca belirtilen örnek test bilgilerini kullanın. Gerçek kişisel veri gönderilmez.';return}}
  if(data.tarih!=='TEST'||data.saat!=='10:00'||!data.kvkkOkundu)return;
  busy=true;sync();status.textContent='Test kaydı gönderiliyor…';
  try{await addDoc(collection(db,'applications'),{type:'Bursluluk Sınavı',ad:data.ad,veliAd:data.veliAd,telefon:data.telefon,ikinciTelefon:data.ikinciTelefon,okul:data.okul,sinif:data.sinif,sinavTarihi:'TEST',sinavSaati:data.saat,test:true,not:'TEST — gerçek başvuru değildir',createdAt:serverTimestamp()});form.reset();status.textContent='Test başvurusu kaydedildi. Yönetim panelinde Yenile butonuna basın.'}catch(err){status.textContent='Kayıt başarısız: '+(err.code||'bağlantı hatası')}finally{busy=false;sync()}
 });
}
