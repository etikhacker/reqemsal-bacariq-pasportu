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

Yerli fayl və localhost üçün QR-kodda yalnız pasport nömrəsi saxlanılır. Sayt şəbəkə ünvanında açıldıqda QR-kod həmin ünvanda işəgötürən baxışına aparır.

## Öz pasportunuzu yaradın

Portretin üzərindəki kamera düyməsi ilə JPG, PNG və ya WebP şəkli seçib “Yadda saxla” düyməsini basın. Fayl 10 MB-dan böyük olmamalıdır. Şəkil mərkəzdən kvadrat kəsilir və bu brauzerdə saxlanılır. “Məlumatlarım” formasından da şəkli dəyişmək və silmək olur. Şəkil şəxsi CV-də görünür. Nümunə pasportun açıq keçidi və nümunə PDF dəyişmir.

“Məlumatlarımı daxil et” düyməsini seçin. Şəxsi məlumatları yazıb yadda saxlayın. Yeni pasport nümunə profildən ayrıdır. “Əlavə et” ilə bacarıq, sertifikat, layihə və təlim əlavə edin. Əlaqəli bacarıqları seçmək üçün onları əvvəlcədən əlavə edin. Qeydi açanda redaktə və silmə düymələri görünür.

“CV-ni çap et” pəncərəsində PDF kimi saxlamaq mümkündür. Şəxsi QR-kod yalnız yerli pasport nömrəsini göstərir. Nümunə pasportun açıq keçidi şəxsi məlumatları göstərmir.

## Məhdudiyyətlər

Profil, portret, iştirak qeydləri və ballar nümunədir. Qurumlar, təsdiq nişanları və layihələr real iştirak sübutu sayılmır. Eyni brauzerdə demo girişindən istifadə edən hər kəs saxlanmış profili görə bilər. Həqiqi şəxsi məlumat əlavə etməyin. SİMA İmza, dövlət reyestrləri, blokçeyn və serverdə autentifikasiya yoxdur. Şəxsi profil və qeydlər yalnız brauzerin yerli yaddaşında qalır. Çıxış məlumatları silmir. Silmək üçün hesab menyusunda “Şəxsi pasportu sil” seçin.

## Mənbə faylları

Dəyişiklikləri yoxlamaq üçün `index.html` faylını açın. Nümunə qeydlər `data.js`, görünüş `style.css`, formalar `editor.js`, digər funksiyalar `app.js` faylındadır.

PDF və təkfayllı versiyanı yeniləmək üçün Node.js mühitində bu əmrləri işlədin.

```sh
npm ci
npx playwright install chromium
node export.cjs
```

Mövcud Chromium icra faylından istifadə üçün `CHROME_PATH` təyin edilə bilər. İkon siyahısı dəyişərsə, əvvəlcə `node prepare-icons.cjs` işlədin.


