# Rəqəmsal Bacarıq Pasportu

[Canlı demonu açın](https://reqemsal-bacariq-pasportu.vercel.app)

Bu demo sertifikatları, layihələri, bacarıqları və təlimləri bir profildə toplamağa, CV hazırlamağa və nümunə pasportu işəgötürən kimi nəzərdən keçirməyə imkan verir.

## İnternetsiz istifadə

**Bacariq-Pasportu-Demo.html** faylını brauzerdə açın. Fayl şəkilləri, şriftləri, ikonları, QR-kod generatorunu və bir səhifəlik CV-ni özündə saxlayır. İnternet və quraşdırma lazım deyil.

## Nümayiş

1. “Demo ilə giriş” seçin. Nümunə kabinetdə sertifikatı açıb əlaqəli bacarıqlardan birini seçin.
2. “CV-ni yüklə” düyməsi ilə PDF-i endirin.
3. “Paylaş” düyməsindən pasport nömrəsini kopyalayın və ya “İşəgötürən kimi bax” seçin.
4. “Pasportu yoxla” bölməsində əvvəlcə yanlış nömrə, sonra **RBP-2026-0842** daxil edin.
5. Giriş ekranı üçün “Çıxış” seçin. “SİMA İmza ilə giriş” düyməsi məlumat pəncərəsi açır.

Nümunə profilin QR-kodu onlayn saytda nümunə pasportu açır. İnternetsiz faylda bu kod yalnız nümunə nömrəni daşıyır. Şəxsi pasportu başqa cihazla paylaşmaq üçün onlayn saytdan istifadə edin.

## Öz pasportunuzu yaradın

Portretin üzərindəki kamera düyməsi ilə JPG, PNG və ya WebP şəkli seçib “Yadda saxla” düyməsini basın. Fayl 10 MB-dan böyük olmamalıdır. Şəkil mərkəzdən kvadrat kəsilir və bu brauzerdə saxlanılır. “Məlumatlarım” formasından da şəkli dəyişmək və silmək olur. Şəkil şəxsi CV-də görünür. Nümunə pasportun açıq keçidi və nümunə PDF dəyişmir.

“Məlumatlarımı daxil et” düyməsini seçin. Şəxsi məlumatları yazıb yadda saxlayın. Yeni pasport nümunə profildən ayrıdır. “Əlavə et” ilə bacarıq, sertifikat, layihə və təlim əlavə edin. Əlaqəli bacarıqları seçmək üçün onları əvvəlcədən əlavə edin. Qeydi açanda redaktə və silmə düymələri görünür.

“CV-ni çap et” pəncərəsində PDF kimi saxlamaq mümkündür. Nümunə pasportun açıq keçidi şəxsi məlumatları göstərmir.

## Şəxsi pasportun paylaşılması

1. Onlayn kabinetdə öz pasportunuzu yaradın və “Paylaş” → “QR-kod yarat” seçin.
2. QR-kodu başqa telefonla oxudun və ya keçidi kopyalayın. Tam keçidi alan hər kəs 7 gün ərzində profil şəklini, əlaqə məlumatlarını və qeydləri girişsiz görə bilər.
3. Dəyişikliklərin eyni keçiddə görünməsi üçün “Paylaşımı yenilə” seçin. Bu, müddəti yenidən 7 günə uzadır.
4. “Paylaşımı dayandır” serverdəki nüsxəni silir. Əvvəldən yüklənmiş nüsxələri geri götürmək mümkün deyil. Brauzer məlumatlarını silməzdən əvvəl aktiv paylaşımı dayandırın.

## Arxitektura

- Frontend HTML, CSS və JavaScript ilə hazırlanıb. Redaktə olunan məlumatlar `localStorage`, demo giriş vəziyyəti `sessionStorage` daxilindədir. `sharing.js` paylaşılacaq nüsxəni Web Crypto ilə AES-GCM istifadə edərək şifrələyir. `qrcode-generator` keçidi QR-koda çevirir.
- Backend Vercel üzərində Node.js funksiyasıdır. `api/passport.mjs` daxilində PUT nüsxəni yaradır və yeniləyir, GET şifrəli nüsxəni qaytarır, DELETE isə silir. İdarəetmə açarı paylaşım keçidinə daxil edilmir. Şifrəni açan açar keçidin # işarəsindən sonrakı hissəsindədir.
- Saxlama üçün layihəyə private Vercel Blob qoşulmalıdır. `BLOB_READ_WRITE_TOKEN` yalnız server mühitində saxlanılır. API 7 gündən sonra oxunuşu dayandırır və yaddaşda 7 günlük TTL təyin edir.
- Demo üçün server sorğularının sayı funksiya instansiyası səviyyəsində məhdudlaşdırılıb. Real xidmət üçün istifadəçi autentifikasiyası və ümumi sorğu limitləri lazımdır.

## Məhdudiyyətlər

Profil, portret, iştirak qeydləri və ballar nümunədir. Qurumlar, təsdiq nişanları və layihələr real iştirak sübutu sayılmır. Eyni brauzerdə demo girişindən istifadə edən hər kəs saxlanmış profili görə bilər. Həqiqi şəxsi məlumat əlavə etməyin. SİMA İmza, dövlət reyestrləri, blokçeyn və serverdə autentifikasiya yoxdur. Redaktə edilən profil brauzerin yerli yaddaşında qalır. Paylaşdığınız nüsxə müvəqqəti olaraq serverdə saxlanılır. Çıxış məlumatları silmir. Silmək üçün hesab menyusunda “Şəxsi pasportu sil” seçin.

## Mənbə faylları

Dəyişiklikləri yoxlamaq üçün `index.html` faylını açın. Nümunə qeydlər `data.js`, görünüş `style.css`, formalar `editor.js`, digər funksiyalar `app.js` faylındadır.

PDF və təkfayllı versiyanı yeniləmək üçün Node.js mühitində bu əmrləri işlədin.

```sh
npm ci
npx playwright install chromium
node export.cjs
```

Mövcud Chromium icra faylından istifadə üçün `CHROME_PATH` təyin edilə bilər. İkon siyahısı dəyişərsə, əvvəlcə `node prepare-icons.cjs` işlədin.
