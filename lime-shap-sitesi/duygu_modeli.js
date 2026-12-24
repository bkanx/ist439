/*
  duygu_modeli.js
  Oyuncak bir Türkçe duygu modeli ve onun SHAP ve LIME açıklamaları.
  Bu dosya SADECE hesaplama yapar; ekrana (HTML'e) dokunmaz.
  Böylece Node.js ile de test edilebilir.

  Özellik = cümledeki bir kelime. Bir "maske", hangi kelimelerin cümlede
  bırakıldığını bit olarak tutar (i. bit 1 ise i. kelime cümlede).
*/

// Modelin bildiği kelime kökleri ve duygu puanları (+: olumlu, −: olumsuz)
const SOZLUK = {
  güzel: 1.6, harika: 2.2, mükemmel: 2.4, sevdim: 1.5, iyi: 1.2,
  kötü: -2, sıkıcı: -1.8, berbat: -2.6, fena: -1.5,
};

// Cümleyi küçük harfe çevirir ve kelimelere ayırır (en çok 10 kelime).
function kelimeleriAyir(metin) {
  return metin.toLocaleLowerCase("tr").split(/[^\p{L}]+/u).filter(Boolean).slice(0, 10);
}

// Modelin "olumlu" olasılığı.
// Kural 1: Kelime, sözlükteki bir kökle BAŞLIYORSA puanı eklenir ("güzeldi" → "güzel").
//          Yazım hatalı "guzeldi" kökle eşleşmediği için hiçbir etki yapmaz.
// Kural 2: Hemen ardından "değil" gelirse o kelimenin puanı ters çevrilir.
function olumluOlasilik(kelimeler) {
  let puan = 0;
  kelimeler.forEach((kelime, i) => {
    const kok = Object.keys(SOZLUK).find((k) => kelime.startsWith(k));
    if (kok === undefined) return;
    const sonraki = kelimeler[i + 1];
    const olumsuzlama = sonraki !== undefined && sonraki.startsWith("değil");
    puan += olumsuzlama ? -SOZLUK[kok] : SOZLUK[kok];
  });
  return 1 / (1 + Math.exp(-puan)); // sigmoid: puanı 0-1 arası olasılığa çevirir
}

// Maskedeki (cümlede kalan) kelimelerle modelin tahmini.
function maskeyleTahmin(kelimeler, maske) {
  return olumluOlasilik(kelimeler.filter((_, i) => (maske >> i) & 1));
}

function bitSayisi(maske) {
  let say = 0;
  for (; maske; maske >>= 1) say += maske & 1;
  return say;
}

/* ---------------------------------------------------------------- SHAP
   Tam Shapley hesabı: kelime i için, i'yi İÇERMEYEN her kelime alt kümesinde
   i'nin eklenmesiyle tahminin ne kadar değiştiğine bakılır ve
   |S|! (n-|S|-1)! / n!  ağırlığıyla toplanır. n kelime için 2^n alt küme vardır. */
function shapHesapla(kelimeler) {
  const n = kelimeler.length;
  const faktoriyel = [1];
  for (let i = 1; i <= n; i++) faktoriyel[i] = faktoriyel[i - 1] * i;

  const tahmin = []; // tahmin[maske] = o alt kümeyle modelin çıktısı
  for (let maske = 0; maske < 1 << n; maske++) tahmin[maske] = maskeyleTahmin(kelimeler, maske);

  const katki = kelimeler.map((_, i) => {
    let toplam = 0;
    for (let maske = 0; maske < 1 << n; maske++) {
      if ((maske >> i) & 1) continue; // i kelimesini içermeyen alt kümeler
      const boyut = bitSayisi(maske);
      const agirlik = (faktoriyel[boyut] * faktoriyel[n - boyut - 1]) / faktoriyel[n];
      toplam += agirlik * (tahmin[maske | (1 << i)] - tahmin[maske]);
    }
    return toplam;
  });
  return { katki, temelDeger: tahmin[0], tahminTam: tahmin[(1 << n) - 1] };
}

/* ---------------------------------------------------------------- LIME
   1) Orijinal cümleden rastgele kelimeler silerek yapay örnekler üret.
   2) Her örneği modele sor.
   3) Orijinale yakın örneklere daha büyük ağırlık ver (exp(-d²/σ²)).
   4) Ağırlıklı doğrusal regresyon kur; katsayılar kelimelerin yerel etkisidir.
   Örnekler rastgele olduğu için her çalıştırmada sonuç biraz değişir. */
function limeHesapla(kelimeler, ornekSayisi = 400, cekirdekGenisligi = 0.5) {
  const n = kelimeler.length;
  const X = [], y = [], agirlik = [];
  for (let j = 0; j < ornekSayisi; j++) {
    let maske = (1 << n) - 1; // ilk örnek: orijinal cümle
    if (j > 0) {
      maske = 0;
      for (let i = 0; i < n; i++) if (Math.random() < 0.5) maske |= 1 << i;
    }
    const satir = [1]; // ilk sütun: kesen terim
    let silinen = 0;
    for (let i = 0; i < n; i++) {
      const var_ = (maske >> i) & 1;
      satir.push(var_);
      silinen += 1 - var_;
    }
    const uzaklik = silinen / n; // silinen kelime oranı
    X.push(satir);
    y.push(maskeyleTahmin(kelimeler, maske));
    agirlik.push(Math.exp(-(uzaklik ** 2) / cekirdekGenisligi ** 2));
  }
  const beta = agirlikliEnKucukKareler(X, y, agirlik);
  return { kesen: beta[0], katki: beta.slice(1) };
}

// Ağırlıklı en küçük kareler: (XᵀWX + küçük ridge) β = XᵀWy denklemini
// Gauss-Jordan eliminasyonuyla çözer.
function agirlikliEnKucukKareler(X, y, w) {
  const p = X[0].length;
  const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, c) => (i === c ? 1e-3 : 0)));
  const B = Array(p).fill(0);
  X.forEach((satir, j) => {
    for (let i = 0; i < p; i++) {
      B[i] += w[j] * satir[i] * y[j];
      for (let c = 0; c < p; c++) A[i][c] += w[j] * satir[i] * satir[c];
    }
  });
  for (let i = 0; i < p; i++) {
    const pivot = A[i][i];
    for (let c = i; c < p; c++) A[i][c] /= pivot;
    B[i] /= pivot;
    for (let u = 0; u < p; u++) {
      if (u === i) continue;
      const q = A[u][i];
      for (let c = i; c < p; c++) A[u][c] -= q * A[i][c];
      B[u] -= q * B[i];
    }
  }
  return B;
}

if (typeof module !== "undefined") {
  module.exports = { kelimeleriAyir, olumluOlasilik, maskeyleTahmin, shapHesapla, limeHesapla };
}
