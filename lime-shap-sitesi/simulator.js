/*
  simulator.js
  "Türkçe duygu analizi denemesi" bölümünün ekran kodu.
  Hesaplamalar duygu_modeli.js dosyasındadır; burada yalnızca sonuçlar çizilir.
*/
(function () {
  let kelimeler = []; // cümledeki kelimeler
  let cikarilan = {}; // kullanıcının tıklayarak çıkardığı kelimeler {indeks: true}

  const $ = (id) => document.getElementById(id);
  const virgul = (sayi) => sayi.toFixed(3).replace(".", ",");
  const isaretli = (sayi) => (sayi >= 0 ? "+" : "−") + virgul(Math.abs(sayi));

  // Değeri sıfırın ortasından başlayan çubuk olarak çizer (mavi: olumlu, turuncu: olumsuz).
  function cubuk(deger, olcek) {
    const genislik = Math.min(100, (Math.abs(deger) / olcek) * 100);
    const sol = deger < 0 ? `<i style="width:${genislik}%;background:#b43c0b"></i>` : "";
    const sag = deger >= 0 ? `<i style="width:${genislik}%;background:#1f5fa8"></i>` : "";
    return `<div class="bar"><div class="l">${sol}</div><div>${sag}</div></div>`;
  }

  function cizim() {
    const kalan = kelimeler.filter((_, i) => !cikarilan[i]);
    $("chips").innerHTML = kelimeler
      .map((k, i) => `<span class="chip${cikarilan[i] ? " off" : ""}" data-i="${i}">${k}</span>`)
      .join("");
    if (kalan.length === 0) {
      $("fx").textContent = "Cümlede kelime kalmadı.";
      $("sb").innerHTML = "";
      $("si").textContent = "";
      return;
    }

    const shap = shapHesapla(kalan);
    const lime = limeHesapla(kalan);
    const olcek = Math.max(0.001, ...shap.katki.map(Math.abs), ...lime.katki.map(Math.abs));
    const toplam = (dizi) => dizi.reduce((a, b) => a + b, 0);

    $("sb").innerHTML = kalan
      .map((k, i) => `<tr><td>${k}</td><td>${cubuk(shap.katki[i], olcek)}${isaretli(shap.katki[i])}</td>` +
                     `<td>${cubuk(lime.katki[i], olcek)}${isaretli(lime.katki[i])}</td></tr>`)
      .join("");
    $("fx").innerHTML = `Modelin “olumlu” olasılığı: ${virgul(shap.tahminTam)} &nbsp;·&nbsp; ` +
                        `temel değer (hiç kelime yokken): ${virgul(shap.temelDeger)}`;
    $("si").innerHTML =
      `<b>SHAP:</b> temel değer + Σφ = ${virgul(shap.temelDeger + toplam(shap.katki))} (tam olarak tahmine eşit). ` +
      `<b>LIME:</b> kesen + Σ katsayı = ${virgul(lime.kesen + toplam(lime.katki))} ` +
      `(yaklaşık; gerçek tahmin ${virgul(shap.tahminTam)}). Mavi çubuk olumlu, turuncu olumsuz yönde etkiler.`;
  }

  function cumleYaz(metin) {
    kelimeler = kelimeleriAyir(metin);
    cikarilan = {};
    $("st").value = metin;
    cizim();
  }

  // Olay dinleyicileri
  $("st").addEventListener("input", (e) => cumleYaz(e.target.value));
  $("ex").addEventListener("click", (e) => {
    const ornek = e.target.getAttribute("data-s");
    if (ornek) cumleYaz(ornek);
  });
  $("chips").addEventListener("click", (e) => {
    const i = e.target.getAttribute("data-i");
    if (i !== null) {
      cikarilan[i] = !cikarilan[i];
      cizim();
    }
  });
  $("rr").addEventListener("click", cizim); // LIME'ı yeniden çalıştır

  cumleYaz($("st").value);
})();
