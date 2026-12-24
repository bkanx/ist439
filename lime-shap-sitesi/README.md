# LIME ve SHAP Rehberi

Öğrenciler için sade, Türkçe, etkileşimli bir LIME ve SHAP rehberi. Kurulum veya derleme gerekmez; `index.html` dosyasına çift tıklamak yeterlidir. (Yazı tipleri internet varsa Google Fonts'tan yüklenir, yoksa sistem yazı tipleri kullanılır.)

## Dosya yapısı

| Dosya | Ne yapar? |
|---|---|
| `index.html` | Sayfanın yapısı ve metni (8 bölüm, tablolar, "Meraklısı için" blokları) |
| `stil.css` | Görünüm: renkler, yazı tipleri, tablo ve düğme stilleri |
| `hesaplayici.js` | **Shapley hesaplayıcı**: tüm katılım sıralarını dener, katkıların ortalamasını alır |
| `duygu_modeli.js` | **Oyuncak Türkçe duygu modeli** ve onun **SHAP** (tam Shapley) ve **LIME** (rastgele örnekleme + ağırlıklı regresyon) hesapları; yalnızca hesaplama yapar |
| `simulator.js` | Simülatörün ekran kısmı (sonuçları çubuk olarak çizer) |
| `grafikler/` | SHAP grafikleri (yapay konut fiyatı verisi) |
| `kod/shap_grafikleri.py` | Grafikleri üretir ve SHAP değerlerini tam Shapley hesabıyla doğrular |
| `kod/test.js` | Hesaplama kodunun testleri |

## Testleri çalıştırmak

```
node kod/test.js
```
Kontrol edilenler: (5, 4, 0) puanlı max oyununda Shapley değerleri (3, 2, 0) çıkar; SHAP katkılarının toplamı tahmine eşittir; SHAP sonucu tüm permütasyonlarla hesaplanan Shapley ile aynıdır.

## Grafikleri yeniden üretmek

```
pip install shap scikit-learn matplotlib pandas numpy
python kod/shap_grafikleri.py
```

## Herkesin görebileceği web sitesi yapmak (GitHub Pages)
1. GitHub'da yeni bir **public** depo oluştur ve bu klasörün içindekileri (`.nojekyll` dahil) yükle.
2. **Settings → Pages → Branch: main / (root) → Save**.
3. Birkaç dakika sonra adres: `https://KULLANICI_ADIN.github.io/DEPO_ADI/`

Not: Ücretsiz planda GitHub Pages genellikle yalnızca public depolarda çalışır; kodu herkes görebilir.

## Notlar
- Grafikler ve duygu simülatörü **yapay (sentetik) veri ve oyuncak modelle** hazırlanmıştır; yalnızca öğretim amaçlıdır.
- Kaynaklar: Lundberg ve Lee (2017); Ribeiro, Singh ve Guestrin (2016); Shapley (1953); Molnar (2025); Cooper (2021).
