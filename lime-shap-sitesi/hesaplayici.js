/*
  hesaplayici.js
  "Kendin dene: Shapley hesaplayıcı" bölümü.
  Üç kişinin puanı girilir; 6 katılım sırasında her kişinin eklediği değer
  bulunur ve ortalaması (Shapley değeri) gösterilir.
*/

// Bir listenin tüm sıralamalarını döndürür: [0,1,2] → 6 sıralama
function permutasyonlar(liste) {
  if (liste.length < 2) return [liste];
  return liste.flatMap((eleman, i) => {
    const geri = [...liste.slice(0, i), ...liste.slice(i + 1)];
    return permutasyonlar(geri).map((p) => [eleman, ...p]);
  });
}

// kazanc(oyuncuListesi) → ekibin kazancı. Her sırada katkıyı bulur, ortalamasını alır.
function shapleyDegerleri(oyuncuSayisi, kazanc) {
  const siralar = permutasyonlar([...Array(oyuncuSayisi).keys()]);
  const shapley = Array(oyuncuSayisi).fill(0);
  const tablo = siralar.map((sira) => {
    const ekip = [];
    const katki = Array(oyuncuSayisi).fill(0);
    sira.forEach((oyuncu) => {
      const once = kazanc(ekip);
      ekip.push(oyuncu);
      katki[oyuncu] = kazanc(ekip) - once; // oyuncunun marjinal katkısı
    });
    katki.forEach((k, i) => (shapley[i] += k / siralar.length));
    return { sira, katki };
  });
  return { tablo, shapley };
}

if (typeof module !== "undefined") {
  module.exports = { permutasyonlar, shapleyDegerleri };
}

// ---- Ekran kısmı (yalnızca tarayıcıda çalışır)
if (typeof document !== "undefined") {
  (function () {
    const ISIMLER = ["A", "B", "C"];
    const $ = (id) => document.getElementById(id);
    const yaz = (x) => String(Math.round(x * 100) / 100).replace(".", ",");

    function hesapla() {
      const puan = [0, 1, 2].map((i) => Number($("s" + i).value) || 0);
      const mod = $("mode").value;
      // Oyun türü: "max" → ekibin kazancı en yüksek puan, "sum" → puanların toplamı
      const kazanc = (ekip) => {
        if (ekip.length === 0) return 0;
        const p = ekip.map((i) => puan[i]);
        return mod === "max" ? Math.max(...p) : p.reduce((a, b) => a + b, 0);
      };
      const { tablo, shapley } = shapleyDegerleri(3, kazanc);

      $("rows").innerHTML =
        tablo.map(({ sira, katki }) =>
          `<tr><td>${sira.map((i) => ISIMLER[i]).join(" → ")}</td>` +
          katki.map((k) => `<td class="n">${k}</td>`).join("") + "</tr>").join("") +
        `<tr><th>Ortalama (Shapley)</th>${shapley.map((x) => `<th class="n">${yaz(x)}</th>`).join("")}</tr>`;
      $("res").innerHTML = shapley.map((x, i) => `<span>φ<sub>${ISIMLER[i]}</sub> = ${yaz(x)}</span>`).join("");

      const toplam = shapley.reduce((a, b) => a + b, 0);
      const ekipKazanci = kazanc([0, 1, 2]);
      $("chk").textContent = `Payların toplamı = ${yaz(toplam)} ve ekibin kazancı = ${ekipKazanci}` +
        (Math.abs(toplam - ekipKazanci) < 1e-9 ? " → eşit (verimlilik özelliği)." : "");
    }

    ["s0", "s1", "s2", "mode"].forEach((id) => $(id).addEventListener("input", hesapla));
    hesapla();
  })();
}
