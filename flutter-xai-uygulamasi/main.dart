import 'package:flutter/material.dart';
import 'package:flutter_math_fork/flutter_math.dart';

void main() => runApp(const XaiApp());

class XaiApp extends StatelessWidget {
  const XaiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Türkçe XAI',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: Colors.indigo,
      ),
      home: const OzetSayfasi(),
    );
  }
}

class OzetSayfasi extends StatelessWidget {
  const OzetSayfasi({super.key});

  static const String ozet =
      'Bu çalışma, Türkçe dil modellerinin metinler hakkında verdiği '
      'kararları ve bu kararların nedenlerini incelemeyi amaçlamaktadır. '
      'Farklı yazım ve biçimbilim değişikliklerinin model tahminlerini ve '
      'açıklamalarını nasıl etkilediği araştırılacaktır. Amaç, Türkçe yapay '
      'zekâ modellerinin kararlarını daha anlaşılır, karşılaştırılabilir ve '
      'güvenilir hâle getiren bir analiz aracı geliştirmektir.';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Türkçe Modellerde Açıklanabilirlik')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Baslik('Tez Özeti'),
          Text(ozet, style: TextStyle(fontSize: 16, height: 1.5)),
          SizedBox(height: 24),
          Baslik('Yöntemler'),
          YontemKarti(
            ad: 'SHAP',
            aciklama:
                'Her kelimenin model kararına ne kadar katkı yaptığını '
                'Shapley değeri ile hesaplar.',
            formul:
                r'\phi_i=\sum_{S\subseteq N\setminus\{i\}}'
                r'\frac{|S|!\,(|N|-|S|-1)!}{|N|!}'
                r'\left[f(S\cup\{i\})-f(S)\right]',
          ),
          YontemKarti(
            ad: 'LIME',
            aciklama:
                'Tek bir metin etrafında basit bir model kurarak o kararı '
                'yerel olarak açıklar.',
            formul:
                r'\xi(x)=\arg\min_{g\in G}\;\mathcal{L}(f,g,\pi_x)+\Omega(g)',
          ),
          YontemKarti(
            ad: 'Attention',
            aciklama:
                'Modelin hangi kelime veya tokenlara daha çok baktığını '
                'gösterir.',
            formul:
                r'\mathrm{Attention}(Q,K,V)='
                r'\mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V',
          ),
        ],
      ),
    );
  }
}

class Baslik extends StatelessWidget {
  final String metin;
  const Baslik(this.metin, {super.key});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(metin,
            style: Theme.of(context)
                .textTheme
                .titleLarge
                ?.copyWith(fontWeight: FontWeight.bold)),
      );
}

class YontemKarti extends StatelessWidget {
  final String ad;
  final String aciklama;
  final String formul;
  const YontemKarti({
    super.key,
    required this.ad,
    required this.aciklama,
    required this.formul,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(ad,
                style: const TextStyle(
                    fontSize: 18, fontWeight: FontWeight.w600)),
            const SizedBox(height: 6),
            Text(aciklama, style: const TextStyle(height: 1.4)),
            const SizedBox(height: 12),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Math.tex(formul, textStyle: const TextStyle(fontSize: 18)),
            ),
          ],
        ),
      ),
    );
  }
}