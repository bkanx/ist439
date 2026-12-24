const M=require('../duygu_modeli.js'), H=require('../hesaplayici.js');
let ok=true; const chk=(ad,c)=>{console.log((c?'✓ ':'✗ ')+ad); if(!c) ok=false};
const kz=(p,mod)=>e=>e.length?(mod==='max'?Math.max(...e.map(i=>p[i])):e.reduce((a,i)=>a+p[i],0)):0;
const close=(a,b,t=1e-9)=>a.every((x,i)=>Math.abs(x-b[i])<t);
chk('max (5,4,0) → (3,2,0)',close(H.shapleyDegerleri(3,kz([5,4,0],'max')).shapley,[3,2,0]));
chk('toplam (5,4,0) → (5,4,0)',close(H.shapleyDegerleri(3,kz([5,4,0],'sum')).shapley,[5,4,0]));
chk('max (8,2,0) → (7,1,0)',close(H.shapleyDegerleri(3,kz([8,2,0],'max')).shapley,[7,1,0]));
chk('6 sıralama',H.permutasyonlar([0,1,2]).length===6);
for(const t of ['Film çok güzeldi ama sonu sıkıcıydı','Film fena değil','Film çok güzeldi','Film çok guzeldi','Film çok güzelmiş','berbat berbat harika']){
  const k=M.kelimeleriAyir(t), S=M.shapHesapla(k);
  const ekle=S.temelDeger+S.katki.reduce((a,b)=>a+b,0);
  // permütasyonla bağımsız Shapley
  const idx=[...Array(k.length).keys()], P=H.permutasyonlar(idx), phi=Array(k.length).fill(0);
  for(const p of P){let m=0,prev=M.maskeyleTahmin(k,0);for(const i of p){m|=1<<i;const c=M.maskeyleTahmin(k,m);phi[i]+=(c-prev)/P.length;prev=c}}
  const L=M.limeHesapla(k), ls=L.kesen+L.katki.reduce((a,b)=>a+b,0);
  chk(`"${t}": SHAP toplamsal (${Math.abs(ekle-S.tahminTam).toExponential(1)}), permütasyonla uyumlu (${Math.max(...phi.map((v,i)=>Math.abs(v-S.katki[i]))).toExponential(1)}), LIME sonlu (kesen+Σ=${ls.toFixed(3)} / tahmin ${S.tahminTam.toFixed(3)})`,
      Math.abs(ekle-S.tahminTam)<1e-9 && close(phi,S.katki,1e-9) && Number.isFinite(ls));
}
console.log(ok?'TÜM TESTLER GEÇTİ':'HATA VAR'); process.exit(ok?0:1);
