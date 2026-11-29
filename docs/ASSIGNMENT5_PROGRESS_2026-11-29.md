<!-- ASSIGNMENT5_PROGRESS_2026_11_29 -->

## 29 Kasım 2026 — v1.8: Teslim öncesi kritik eksik analizi

**Durum kaynağı:** 29 Kasım'da GitHub `TUGW59/sen0415-tasks-api` mevcut README/kodunun
kontrolü, 22 Kasım PowerShell 42/42 test çıktısı, GitHub CI çalışması `45016634265`
(success) ve 20 Kasım tarihli resmî CATS HTML ödev metni. Yeni kodlar Deno ile henüz test
edilmedi.

### Doğrulanan mevcut durum

- GitHub `main`: son bilinen commit `8d090a4`; dört commit bulunuyor. CI #4 başarılı.
- Windows ortamında 22 Kasım'da 42 test geçti, lint/check/fmt başarılı.
- B1, B2, B3, B7, B9, B10, B11, B15 ve B18 teknik uygulama/test kanıtlarına sahip. Bonus
  20 için beşinci anlamlı commit henüz yok.
- R8 eksik: README'de her endpoint için gerçek HTTP/curl çıktısı bulunmuyor, kaynak
  başlıklarında hâlâ öğrenci adı/numarası yer tutucuları var.
- README eski ifadelerle gerçek durumu çelişkili gösteriyor; v1.8 README güncellemesi
  hazırlandı.

### Bu güncellemenin kapsamında hazırlananlar (henüz Windows testi bekliyor)

1. `scripts/seed.ts`: Bonus 5 için 2 demo hesabı, toplam 20 görev; ikinci çalıştırmada
   çoğaltma yok; `APP_ENV=production` veya uzak DB hedefinde çalışmayı reddeder. Parola
   sadece yerel `.env` içinde saklanır.
2. `tests/seed_test.ts`: iki kez seed, görev/kullanıcı sayıları, bcrypt hash,
   production/remote DB engeli için iki otomatik test. Önceki 42 teste eklenir.
3. `scripts/capture_http.ts`: çalışan HTTP sunucusuna gerçek isteklerle R8 kanıtlarını
   toplar; gerçek durum ve JSON yanıtlarını README'ye koyar, JWT/parola değerlerini
   gizler. Sahte yanıt yazmaz.
4. `scripts/fill_student_headers.ps1`: gerçek ad/öğrenci numarasını kaynak dosyalarına ve
   README'ye ekler. Kullanıcının kendi değerlerini girmesi gerekir.
5. `README.md`: doğrulanmış 42 test ve CI, bonus kanıtları, gerçek sorun günlüğü (5 olay),
   R8 HTTP kanıt yer tutucuları ve teslim kontrolü ile güncellendi.
6. `deno.json`: `seed`, `evidence` görevleri eklendi.
7. `scripts/package_submission.ps1`: geçici aşama dizininden güvenli tek teslim ZIP'i
   oluşturacak (gizli dosyalar ve `.git` dışarıda).

### 20 bonusun öncelik ve gerçek durumları

| Bonus                       | Durum                         | Not                             |
| --------------------------- | ----------------------------- | ------------------------------- |
| 1 Migration                 | Doğrulandı                    | İki ardışık değişiklik ve test  |
| 2 Soft delete / transaction | Doğrulandı                    | Restore ve rollback testleri    |
| 3 N+1 / summary             | Doğrulandı                    | 4 sorgu → 1, gerçek SQL logu    |
| 4 Index / EXPLAIN           | Yapılmadı                     | Zaman kalırsa değerlendir       |
| 5 Seed                      | Kodlandı, Deno testi bekliyor | v1.8 yeni paket                 |
| 6 Pool                      | Yapılmadı                     | Yüksek entegrasyon riski        |
| 7 JWT                       | Doğrulandı                    | İmza/süre testleri              |
| 8 OpenAPI / Swagger         | Yapılmadı                     | Kapsamlı route sözleşmesi işi   |
| 9 RBAC                      | Doğrulandı                    | Admin 200/user 403/anon 401     |
| 10 Logging                  | Doğrulandı                    | Request ID, güvenli loglar      |
| 11 Health/config            | Doğrulandı                    | `/healthz`, `/readyz`           |
| 12 Upload                   | Yapılmadı                     | Zaman riski                     |
| 13 WebSocket                | Yapılmadı                     | Zaman riski                     |
| 14 Cron                     | Yapılmadı                     | Zaman riski                     |
| 15 Rate limiting            | Doğrulandı                    | Hatalı giriş sınırı 429         |
| 16 Deno KV                  | Yapılmadı                     | Ek altyapı                      |
| 17 Docker                   | Yapılmadı                     | Makine Docker durumuna bağlı    |
| 18 CI                       | Doğrulandı                    | Yeşil ve kırmızı link README'de |
| 19 Deploy                   | Yapılmadı                     | Dış hesap ve kalıcı DB gerekir  |
| 20 Git                      | 4 commit / en az 5 gerekiyor  | Son yeşil CI doğrulandı         |

### Sıra ve kapanış kriterleri

- **Öncelik 1 — R8 ve kimlik:** Gerçek isim/öğrenci numarası, çalıştırılan API'nin canlı
  yanıtları, beş gerçek hata/öğrenim kaydı. README ve tüm kaynak dosyaları bu kurala
  uymalı.
- **Öncelik 2 — Bonus 5:** Yeni iki testi, seed komutunun ilk ve ikinci çalıştırmasını
  doğrula. Testler geçmezse Bonus 5'i talep etme.
- **Öncelik 3 — Git ve CI:** Yeni, anlamlı özellikler için beşinci commit'i oluştur;
  başarılı son CI kanıtını README'ye ekle. Format/lint/check/test hepsi yeşil olmalı.
- **Öncelik 4 — Teslim:** Gerçek `.env`, `.db`, `uploads`, `node_modules`, `.git`
  içermeyen tek `assignment5` klasörü ZIP olarak CATS'e yüklenmeli. Teslim için planlanan
  tarih 30 Kasım 2026 23:55.

**Yeni testler doğrulanana kadar durumları 'kodlandı; test bekliyor' kalır.**
