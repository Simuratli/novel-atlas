# Roman Atlası

Rus edebiyatındaki karmaşık karakter ağlarını kumar kartları ve ilişki oklarıyla çözen React + TypeScript uygulaması.

## Çalıştırma

```bash
npm install
npm run dev
```

## Özellikler

- Kitaplık: Karamazov Kardeşler, Suç ve Ceza, Anna Karenina, Budala
- Her karakter bir oyun kartı (rank + takım), portre, ad ve rol
- Oklar `from → to` yönünde: “Fyodor, Dmitri'nin **babası**”
- Kart seçince ilgili kişiler ve oklar vurgulanır, diğerleri soluklaşır
- Takma ad araması: “Mitya”, “Rodya”, “Stiva”, hatta “Alyosha”, “Rogozhin” gibi İngilizce yazımlar
- İlişki türü filtreleri ve spoiler anahtarı (spoiler oklar kesik çizgiyle gösterilir)
- Türkçe / İngilizce dil desteği (sağ üstteki TR | EN; seçim hatırlanır). Karakter adları her dilin kendi yazımıyla: Alyoşa / Alyosha, Rogojin / Rogozhin
- Kartları sürükle (yerleşim tarayıcıda hatırlanır)

## Gezinme

| Hareket | Sonuç |
|---|---|
| Boş alanı sürükle | Kaydır |
| Kartı sürükle | Kartı taşı |
| Fare tekerleği | İmlecin olduğu yere yakınlaş |
| Ctrl/⌘ + tekerlek, touchpad sıkıştırma | Yakınlaş |
| Touchpad iki parmak kaydırma, Shift + tekerlek | Kaydır |
| Dokunmatik: tek parmak / iki parmak | Kaydır / yakınlaş |
| Ok tuşları, + / − , Esc | Kaydır, yakınlaş, seçimi kaldır |
- Doğrudan link: `#/kitap/karamazov-kardesler/dmitri`

## Yeni kitap eklemek

1. `src/data/` içine `Book` tipinde yeni bir dosya ekle (örnek: `karamazov.ts`). Tüm metinler `{ tr, en }` biçimindedir.
2. `src/data/index.ts` içindeki `BOOKS` listesine ekle.

İlişki etiketleri iyelik formunda yazılır, çünkü cümle şöyle kurulur:
TR `{from}, {to}'nun {label}` (ek otomatik: Dmitri'nin, Fyodor'un) • EN `{from} is {to}'s {label}`.

Arayüz metinleri `src/i18n.tsx` içindedir.

## Gerçek görsel kullanmak

Portreler veriden üretilen SVG çizimlerdir. Gerçek bir resim kullanmak için dosyayı
`public/portraits/` içine koy ve karaktere `image: '/portraits/dmitri.jpg'` alanını ekle.
