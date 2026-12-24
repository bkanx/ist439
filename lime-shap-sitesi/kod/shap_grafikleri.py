"""
SHAP grafikleri - yapay (sentetik) konut fiyatı verisiyle örnek üretim.
Kendi verinde kullanmak için: X (DataFrame) ve model değişkenlerini kendi verinle değiştir.

Gereksinimler: pip install shap scikit-learn matplotlib pandas numpy
"""
import os
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import shap
from sklearn.ensemble import GradientBoostingRegressor

OUT = os.environ.get("SHAP_OUT", "grafikler")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(42)

# ---------------------------------------------------------------- yapay veri
n = 1500
alan = rng.uniform(50, 200, n)
oda = np.clip(np.round(alan / 40 + rng.normal(0, 0.6, n)), 1, 6)
yas = rng.uniform(0, 40, n)
uzaklik = rng.uniform(0.5, 25, n)
kapi = rng.integers(1, 100, n)          # fiyata etkisi olmayan "gürültü" özelliği
fiyat = alan * (40 - 1.2 * uzaklik) / 10 + 40 * oda - 12 * yas + rng.normal(0, 60, n)

X = pd.DataFrame({
    "Alan (m²)": alan,
    "Oda sayısı": oda,
    "Bina yaşı (yıl)": yas,
    "Merkeze uzaklık (km)": uzaklik,
    "Kapı numarası": kapi,
})
model = GradientBoostingRegressor(n_estimators=300, max_depth=3, learning_rate=0.05, random_state=0)
model.fit(X, fiyat)

bg = X.sample(100, random_state=0)
explainer = shap.TreeExplainer(model, data=bg, feature_perturbation="interventional")
Xe = X.iloc[:400]
sv = explainer(Xe)

def kaydet(ad, genislik=None):
    fig = plt.gcf()
    fig.savefig(os.path.join(OUT, ad), dpi=200, bbox_inches="tight", facecolor="white")
    plt.close("all")

i = 0  # açıklanacak gözlem

# 1) Şelale (yerel)
shap.plots.waterfall(sv[i], show=False, max_display=6)
kaydet("sekil_selale.png")

# 2) Kuvvet (yerel)
shap.plots.force(sv.base_values[i], sv.values[i], Xe.round(1).iloc[i], matplotlib=True, show=False, figsize=(14, 3.2))
kaydet("sekil_kuvvet.png")

# 3) Çubuk: ortalama |SHAP| (genel)
shap.plots.bar(sv, show=False)
kaydet("sekil_cubuk.png")

# 4) Arı sürüsü (genel)
shap.plots.beeswarm(sv, show=False)
kaydet("sekil_ari_surusu.png")

# 5) Bağımlılık / saçılım (genel)
shap.plots.scatter(sv[:, "Alan (m²)"], color=sv[:, "Merkeze uzaklık (km)"], show=False)
kaydet("sekil_bagimlilik.png")

print("Gözlem 0:", X.iloc[i].round(1).to_dict())
print("Temel değer:", round(float(sv.base_values[i]), 1), " Tahmin:", round(float(model.predict(X.iloc[[i]])[0]), 1))
print("Ortalama |SHAP|:", dict(zip(X.columns, np.abs(sv.values).mean(0).round(1))))

# ---------------- DOĞRULAMA: tam (kaba kuvvet) Shapley hesabı ile karşılaştırma
import itertools, math, json
def v(x_row, S):
    Z = bg.copy()
    for j in S: Z.iloc[:, j] = x_row.iloc[j]
    return float(model.predict(Z).mean())
def exact(x_row):
    n = X.shape[1]; phi = np.zeros(n)
    for j in range(n):
        for k in range(n):
            for S in itertools.combinations([a for a in range(n) if a != j], k):
                w = math.factorial(k) * math.factorial(n - k - 1) / math.factorial(n)
                phi[j] += w * (v(x_row, S + (j,)) - v(x_row, S))
    return phi
maxdiff = 0
for r in [0, 1, 2]:
    e = exact(Xe.iloc[r]); maxdiff = max(maxdiff, np.abs(e - sv.values[r]).max())
add = np.abs(sv.base_values + sv.values.sum(1) - model.predict(Xe)).max()
print("En büyük fark (TreeSHAP - tam Shapley):", round(maxdiff, 6))
print("Toplamsallık hatası (temel+Σφ - tahmin):", round(add, 6))
nums = dict(base=float(sv.base_values[0]), pred=float(model.predict(Xe.iloc[[0]])[0]),
            phi=dict(zip(X.columns, [round(float(a), 2) for a in sv.values[0]])),
            meanabs=dict(zip(X.columns, [round(float(a), 1) for a in np.abs(sv.values).mean(0)])))
corr = {c: round(float(np.corrcoef(Xe[c], sv.values[:, k])[0, 1]), 2) for k, c in enumerate(X.columns)}
print(json.dumps(nums, ensure_ascii=False)); print("Özellik değeri ile SHAP korelasyonu:", corr)
# Bağımlılık iddiası: aynı alan aralığında (180-200 m²) yakın vs uzak evlerin ortalama SHAP(alan)
m = (Xe["Alan (m²)"] > 160)
near = sv.values[m & (Xe["Merkeze uzaklık (km)"] < 8), 0].mean(); far = sv.values[m & (Xe["Merkeze uzaklık (km)"] > 18), 0].mean()
print("Alan>160: yakın evlerde ort. SHAP(alan) =", round(near, 1), " uzak evlerde =", round(far, 1))
json.dump(nums, open(os.path.join(OUT, "sayilar.json"), "w"), ensure_ascii=False)
