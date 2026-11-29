# SEN0415 — Assignment 5: Tasks API

## 22 Kasım 2026 — v1.7.4: Git staging incelemesi, commit henüz atılmadı

> **Güncel ve öncelikli kayıt:** Önceki v1.7.3 Windows kalite sonucu **42 passed / 0
> failed**, fmt/lint/check başarılı olarak korunuyor. Kullanıcının 22 Kasım tarihli yeni
> PowerShell çıktısında `git add .` başarılı; **üçüncü commit ve push çıktısı henüz
> paylaşılmadı**, dolayısıyla uzak CI #3 doğrulanmış değil.

### Gerçek Git staging bulguları

- `git status --short` ve `git diff --cached --name-only` çıktılarında `src/`, `tests/`,
  `scripts/`, `drizzle/0002_colossal_multiple_man.sql`, `drizzle/meta/0002_snapshot.json`,
  `deno.lock`, README ve `docs/ASSIGNMENT5_MASTER_PLAN.md` gibi istenen dosyalar mevcut.
- **Beklenmeyen iki dosya staged:** `download` ve `tests/assignment5.code-workspace`.
  Kaynakları/ödev yararları doğrulanmadan bu commit'e eklenmemeli. Güvenli komut:
  `git restore --staged -- download tests/assignment5.code-workspace` (yerel dosyaları
  silmez).
- `.env` ve `*.db` dosyaları staged listesinde **görünmedi**; `.env.production.example` ve
  `.env.test.example` şablonları staged, gerçek parola/anahtar içerip içermedikleri commit
  öncesinde kontrol edilmeli.
- `LF will be replaced by CRLF` Windows satır sonu uyarısı; tek başına hata değil.
- Uzun `git diff --cached --name-only` çıktısı Git'in **less** sayfalayıcısında açılıp
  `(END)` ekranına geçiyor. Kapatmak için `q`; sonraki kontrolü sayfalayıcı açmadan yapmak
  için `git --no-pager diff --cached --name-only`. Kullanıcının pasted output'undaki
  tekrarlar bu görüntüleyiciden kaynaklanıyor, dosyaların defalarca staged edildiğini
  göstermiyor.

### Üçüncü commit için güvenli sıradaki işlemler

1. Terminal `(END)` ekranındaysa `q` tuşuyla PowerShell'e dön.
2. `git restore --staged -- download tests/assignment5.code-workspace` komutunu çalıştır.
3. **Bu MD dosyasını** `docs/ASSIGNMENT5_MASTER_PLAN.md` olarak kopyalarsan ayrıca
   `git add docs/ASSIGNMENT5_MASTER_PLAN.md` çalıştır; `git add .` yeniden çalıştırıp
   gereksiz iki dosyayı yeniden ekleme.
4. `git --no-pager diff --cached --name-only`, `git diff --cached --check`,
   `git status --short` ile son denetimi yap. Şablon env dosyalarında sır olup olmadığını
   kontrol et.
5. Yalnız temiz sonuçtan sonra:
   `git commit -m "feat(api): implement authentication, tasks, RBAC and summary"`;
   `git push`.
6. Push kanıtından sonra GitHub Actions CI #3 sonucunu kontrol et. **CI #3 henüz başarıyla
   tamamlandı diye kaydedilmedi.**

**Değişiklik sınıfı:** Bu sürüm sadece takip/güvenli Git prosedürü güncellemesidir;
uygulama dosyalarına müdahale edilmedi, yeni test koşusu yapılmadı.

---

## 22 Kasım 2026 — v1.7.3: Windows kalite kapısı GEÇİLDİ (42/42)

> **Bu bölüm en güncel ve esas durum kaydıdır.** Eski sürümlerdeki “v1.7 testler
> bekliyor”, “42 test henüz doğrulanmadı” ifadeleri tarihsel kayıttır; aşağıdaki gerçek
> Windows çıktısıyla yerini yeni duruma bırakmıştır.

### Gerçek sonuçlar (kullanıcının PowerShell logu ve VS Code ekranı)

| İşlem                                    | Gerçek sonuç                                                                                                                            | Durum                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `deno fmt`                               | 40 dosya kontrol edildi; `settings.json`, `auth_test.ts` formatlandı                                                                    | BAŞARILI                |
| `deno fmt --check`                       | 40 dosya                                                                                                                                | BAŞARILI                |
| `deno lint`                              | 25 dosya, hata yok                                                                                                                      | BAŞARILI                |
| `deno task check`                        | `src/*.ts tests/*.ts scripts/*.ts`, TypeScript hatası yok                                                                               | BAŞARILI                |
| `deno task test`                         | **42 passed, 0 failed**, yaklaşık 1 dakika 4 saniye                                                                                     | BAŞARILI                |
| Drizzle `0002_colossal_multiple_man.sql` | `users.role` alanı `DEFAULT 'user' NOT NULL` ile eklendi                                                                                | ÖNCEKİ TURDA DOĞRULANDI |
| `deno task summary:compare`              | Naive: 4 SQL sorgusu; optimized: 1 `GROUP BY` sorgusu, aynı sonuç                                                                       | ÖNCEKİ TURDA DOĞRULANDI |
| GitHub v1.7 kodu push                    | Bu aşamada yeni bir push kanıtı sağlanmadı                                                                                              | BEKLİYOR                |
| GitHub Actions CI v1.7                   | Yeni commit henüz doğrulanmadığı için koşu sonucu yok                                                                                   | BEKLİYOR                |
| VS Code Problems                         | **2 editör tanılaması**: `tests/migrations_test.ts` içindeki `@std/assert`, `drizzle-orm` importları için `deno(import-prefix-missing)` | EDITÖR AYARI KONTROLÜ   |

### Test kapsamından doğrulanan örnekler

- R3: user registration, bcrypt hash, 409 duplicate e-mail, JWT login ve 401 hataları.
- R4: sahiplik koruması; başka kullanıcıya ait GET/PUT/DELETE 404; normal task CRUD.
- R5/R6: Zod 400 doğrulama, sayfalama, filtreleme ve toplam sayıları.
- B1/B2: migration 0001 ve 0002 veriyi koruyor; soft delete/restore, registration
  transaction rollback.
- B3: `GET /api/me/summary`, dört sorgu yerine tek SQL `GROUP BY`.
- B7/B9: bozulmuş / süresi geçmiş JWT reddi; anonim admin isteği 401, normal kullanıcı
  isteği 403; admin 200; yetki yükseltme önlemi.
- B10/B11/B15: request ID ve gizli veri içermeyen log testi, health/readiness, beş hatalı
  denemeden sonra 429.

### Editördeki iki uyarının değerlendirmesi

`deno.json` içinde `@std/assert` ve `drizzle-orm` import alias'ları zaten yer alıyor. CLI
ile **gerçek modül çözümlemesi başarılıdır**. VS Code'da `.vscode/settings.json` mevcut;
`deno.enable`, `deno.lint`, `deno.enablePaths` açılmış ve önceki 18 editör hatası 2'ye
düşmüştür. Bu iki hata şu aşamada kod veya test başarısızlığı değildir; Deno dil
sunucusunun proje import map / config algısı incelenmelidir.

**İzlenecek düşük riskli çözüm:** `.vscode/settings.json` içinde mevcut ayarları koruyarak
`"deno.config": "./deno.json"` ekle; `Developer: Reload Window` çalıştır. Düzelmezse
`Deno: Language Server Status` ile aktif workspace config kontrol et. `deno.json`
import'larını silme, gereksiz `deno add` yapma; `deno lint` ve `deno task check` çalışmaya
devam ediyor.

**Git öncesi kontrol:** `git status --short` ve `git diff --cached --name-only`. `tests/`
içinde yanlışlıkla oluşturulmuş `assignment5.code-workspace` dosyası varsa gerçekten
gerekli olup olmadığına bak; gereksiz dosyayı staging'e dahil etme. `.env`, `*.db`, JWT
secret ve test geçici dosyaları hiçbir koşulda Git'e alınmamalı. Testten sonra önerilen
anlamlı commit: `feat(api): implement authentication, tasks, RBAC and summary`; push
sonrası yeni GitHub CI koşusu doğrulanmalı.

**Devam hedefi:** Önce üçüncü commit + GitHub CI. Ardından gerçek HTTP smoke testleri,
README'de her endpoint'in gerçek curl çıktıları, bonus kanıtları, R8 teslim dokümantasyonu
ve kalan bonusların değerlendirilmesi. Testlerin geçmesi bütün ödevin tamamlandığı
anlamına gelmez.

**Doküman/kanıt ilkesi:** Geçmiş test bekleme kayıtları silinmedi, ancak güncel durum için
v1.7.3 esas alınır. Yeni özellik eklenmeden önce mevcut 42 yeşil test korunmalıdır.

---

## 22 Kasım 2026 — v1.7.2: ZIP bulunamadı ve VS Code Deno tanılama sorunu (çözüm bekliyor)

**Gerçek kullanıcı ekran görüntüsü:** `Assignment5_Quality_Fix_v1.7.1.zip`, `Downloads`
klasöründe bulunamadığı için `Expand-Archive` `InvalidArgument/PathNotFound` ile durdu.
Dosya yöneticisinde `Assignment5_RBAC_Summary_Combined_Patch_v1.7.zip` görünüyordu. Bu
yüzden v1.7.1 kod düzeltmelerinin uygulandığı **doğrulanmış değil**.

**Seçilen çözüm — ZIP kullanmadan:**

1. `tests/tasks_test.ts` dosyasında yalnız `async function call(` ifadesini
   `function call(` olarak düzelt. `require-await` lint hatası için.
2. `tests/auth_test.ts` dosyasında `assert(claims.exp > Math.floor(Date.now() / 1000));`
   satırını
   `assert(typeof claims.exp === "number" && claims.exp > Math.floor(Date.now() / 1000));`
   ile değiştir. `TS18048` için.
3. VS Code ekranında `Untitled (Workspace)` görünüyor; `File > Open Folder` ile doğrudan
   `assignment5` kökünü aç. Denoland'ın resmî **Deno** uzantısını yükle/etkinleştir ve
   `Deno: Initialize Workspace Configuration` komutuyla `.vscode/settings.json` oluştur.
   Backend için önerilen ayarlar: `deno.enable=true`, `deno.lint=true`,
   `deno.enablePaths=["./src","./tests","./scripts"]`; Vite `ui/` klasörü normal
   TypeScript servisinde kalabilir.
4. `Developer: Reload Window` ile editör dil servisini yeniden başlat. Problems'daki
   `Cannot find module '@std/assert'`, `drizzle-orm`, `jose` ve `Cannot find name 'Deno'`
   uyarıları editor yapılandırması ile ilgili olabilir; bunları CLI lint/check hatalarıyla
   karıştırma.
5. Tekrar `deno fmt`, `deno fmt --check`, `deno lint`, `deno task check`, `deno task test`
   çalıştır. **Bu testlerin sonuçları henüz görülmedi; 42/42 başarılı iddia edilmiyor.**

**Kaynak:** https://docs.deno.com/runtime/reference/vscode/ (Deno resmi VS Code setup ve
mixed workspace guidance).

**Repo durumu:** v1.7 kodunun push edildiği doğrulanmadı; commit atmadan önce tüm CLI
kontrollerinin geçmesi gerek. `.env`, `*.db`, JWT secret Git dışında tutulmalı. Bu v1.7.2
güncellemesi yalnızca dokümantasyon ve talimat değişikliğidir; yerel dosyaları
kendiliğinden değiştirmez.

---

## 22 Kasım 2026 — v1.7.1 kalite düzeltmesi (GERÇEK ÇIKTILAR)

**Durum:** `0002_colossal_multiple_man.sql` Drizzle Kit tarafından oluşturuldu; içeriği
``ALTER TABLE `users` ADD `role` text DEFAULT 'user' NOT NULL;``. Bu, mevcut `users`
kayıtlarını silmeden rol alanını ekleyen beklenen şema değişikliğidir. Kayıtların
korunduğuna ilişkin 0002 geçiş testi **henüz doğrulanmadı**.

- `deno fmt --check`: **39 dosya kontrol edildi; başarılı**.
- `deno lint`: **başarısız** — `tests/tasks_test.ts` içinde `call()` fonksiyonunun `async`
  niteliği gereksiz (`require-await`). **v1.7.1 ile düzenlendi**, tekrar test bekliyor.
- `deno task check`: **başarısız** — `tests/auth_test.ts` JWT `claims.exp` opsiyonel
  olduğu için `TS18048`. **v1.7.1 ile tip kontrolü eklendi**, tekrar test bekliyor.
- `deno task test`: **TESTLER BAŞLAMADI** — aynı TS18048 derleme hatası. **42 passed**
  ifadesi henüz gerçek bir sonuç değildir.
- `deno task summary:compare`: **başarılı** — naif yaklaşım 4 sorgu; optimize `GROUP BY` 1
  sorgu. Her iki yöntem de `{todo:1, in-progress:1, done:1}` sonucunu verdi. Bonus 3 için
  doğrulanmış sorgu kanıtı.
- `deno upgrade` bildirimi hata değil; güncelleme şu an zorunlu değil.
- **GitHub:** önceki uzak commit/CI durumuyla ilgili yeni kullanıcı kanıtı yok.
  v1.7/v1.7.1 kodlarının push edildiği varsayılmıyor.

**Sonraki iş:** Yama uygulandıktan sonra dört kalite komutunu tekrar çalıştır; çalışan 42
testin gerçek sonuçlarını kaydet. Kırmızı sonuç varsa commit yok. Ardından gerçek HTTP
kontrolleri ve README'deki bonus kanıtlarını tamamla.

### Kayıt edilen gerçek hatalar

- `2026-11-22` `error[require-await]` (`tests/tasks_test.ts:25`) → `call()` fonksiyonunda
  gereksiz `async`; Promise doğrudan döndürülür.
- `2026-11-22` `TS18048` (`tests/auth_test.ts:111`, biçimlendirme sonrası) → `decodeJwt`
  sonucundaki `exp` opsiyonel; karşılaştırmadan önce sayı olup olmadığı denetlenir.

---

## 21 Kasım 2026 — v1.7 B3 Summary + B9 RBAC (YENİ; TEST BEKLİYOR)

> **Sürüm:** 1.7 — Güncel kod paketi, **42 test tanımı / yalnız eski 4 test
> doğrulanmış**.\
> **GitHub ana dal son doğrulanmış commit:** `26b1036`, GitHub CI #2 başarılı.
> v1.5/v1.6/v1.7 henüz GitHub'a yüklenmedi.\
> **Talimat:** 0002 migration'ı kendimiz SQL yazarak eklemiyoruz; Deno `db:generate` ile
> gerçek dosyayı üretip doğrulayacağız.

### Bu sürümde hazırlanan gerçek dosyalar

- `src/schema.ts`: `users.role` enum (`user` / `admin`), NOT NULL, default `user`.
  **Sonraki Drizzle Kit migration 0002** gerektirir.
- `src/auth.ts`: JWT'nin mevcut `signToken(userId, secret, expiresAt?)` çağrılarını
  bozmadan rol claim'i, doğrulama, `requireRole` 401/403; JWT içinden alınan rol yalnızca
  girişte veritabanından üretilir, client rol seçemez.
- `src/http.ts`: Hono `AppEnv` rol context'i; `src/app.ts`: login rol claim'i,
  `/api/me/summary`, admin route kaydı.
- `src/admin_routes.ts`: sadece admin için `GET /api/admin/users` ve şifre hash'i
  içermeyen alanlar.
- `scripts/promote_admin.ts`: sadece yerel CLI ile mevcut hesabı `admin` yapar; HTTP
  üzerinden rol değiştirme endpoint'i yok. Yeni JWT için yeniden login gerekir.
- `src/summary.ts`: owner + active görev filtresi, 1 sorguda `GROUP BY status` vs öğretici
  4 sorgulu naive karşılaştırması.
- `scripts/compare_summary.ts`: geçici SQLite DB üzerinden gerçek Drizzle SQL loglarını
  almak için karşılaştırma aracı. Seed sırasında SQL logger kapalı; gerçek credential
  verisi loglanmaz.
- `tests/rbac_test.ts` (4), `tests/summary_test.ts` (3) ve `tests/migrations_test.ts` ek
  senaryo (1) = **8 yeni test**. 34 önceki test tanımı +8 = **42**. Testleri bu ortamda
  Deno ile çalıştırmadık.
- `deno.json`: `deno task admin:promote`, `deno task summary:compare`; `deno task check`
  içine `scripts/*.ts` dahil.
- `README.md`: Bonus 3/9 başlıkları, test/kurulum, güvenlik trade-off'ları; henüz gerçek
  çalıştırma logu yok.

### Mutlaka korunacak sınırlar

1. **Önce 0002 üret:** `deno task db:generate`; `drizzle/0002_*.sql` içinde yalnız rol
   alanı eklenmesini kontrol et. `drizzle/meta/0002_snapshot.json` ve `_journal.json`
   gereklidir.
2. Kullanıcının `.env` içindeki `PORT=8001`, `DATABASE_URL=file:./tasks_migrated.db`, özel
   JWT secret ve eski `tasks.db` korunur.
3. `deno fmt`, `deno fmt --check`, `deno lint`, `deno task check`, `deno task test`. 42
   test çalışmadan başarı iddia edilmez.
4. Ardından `deno task summary:compare`; **gerçek** SQL loglarını README'ye ekle.
   Kullanıcı başvurusunda 4/1 sorgu sayımı örnek olarak beklentidir, sonuç gibi sunulmaz.
5. Gerçek `POST /auth/register`, `POST /auth/login`, `GET /api/me/summary`, admin
   401/403/200 çıktıları ve tüm zorunlu endpoint `curl` kanıtları ayrıca kayıt altına
   alınmalı.
6. Git'te en az 5 anlamlı commit hedefi; v1.7 kontrol edilmeden **push/commit
   yapılmamalı**. `git status --short` ile `.env`, `*.db`, token ve credential dışarıda mı
   kontrol edilmeli.
7. JWT admin rolü bir saat boyunca geçerli claim; rol iptali anında uygulanmaz. Bu
   trade-off README'de açıkça belirtilmiştir.

### Test kanıtı ve güncel bonus durumu

- **Doğrulandı:** B1 Drizzle 0000/0001 migration, yerel 4 test, 8001 health; B18 ilk iki
  GitHub CI `success`.
- **Kodlandı, doğrulama bekliyor:** R3/R4/R5/R6/R7 genişlemesi, B2 soft
  delete/transaction, B3 summary, B7 JWT, B9 RBAC, B10 logs, B11 health/config, B15 rate
  limit.
- **B9 aşaması tam sayılmaz:** 0002 henüz Deno tarafından oluşturulmadı. Hatalar/ilerleme
  bu ana dosyada bir sonraki sürümde güncellenecek.

---

# SEN0415 — Assignment 5: Tasks API

## Ana Gereksinim, Mimari, Bonus ve İlerleme Takip Dosyası

> **Belge sürümü:** 1.6 — 21 Kasım 2026 (v1.5 Auth + R4/R5/R6 Tasks CRUD, Bonus 2 soft
> delete; yeni kodun Windows doğrulaması bekliyor)\
> **Güncel geliştirme:** v1.5 authentication + v1.6 Tasks API/soft-delete kodları
> birleştirildi. **Henüz Deno ile doğrulanmadı.** Eski 4 test + CI #1/#2 sonuçları
> korunuyor. **Durum:** Windows Deno 2.9.7 `fmt/lint/check` başarılı, **4 test geçti**;
> Drizzle `0000` ve `0001` migration, veri koruma testi ve GitHub Actions CI #1/#2
> başarılı. `.env` ile `PORT=8001` ve `DATABASE_URL=file:./tasks_migrated.db` yüklendi;
> `deno run --env-file=.env -A src/main.ts` terminalde **Listening on
> http://localhost:8001/** yazdı ve tarayıcıda `http://localhost:8001/health` →
> `{"ok":true}` görüntülendi. Sunucu çalıştırma engeli giderildi.\
> **Resmî kaynak:** 20 Kasım 2026 tarihli “Assignment 5: Tasks API” CATS HTML yönergesi;
> **kaynağın eksiksiz metni Ek A'da**. Aynı yönerge HTML ve TXT olarak karşılaştırıldı.\
> **Amaç:** 100 puanlık zorunlu kapsam + 20 bonusun **tamamını planın başından itibaren**
> dikkate almak; gereksinim kaybetmeden, hocanın belirlediği teknoloji ve sınırlarla
> uyumlu, açıklanabilir ve testli bir uygulama geliştirmek.

> [!IMPORTANT]
> **Güncel bilgi:** Yeni geliştirme için v1.6 bölümünü, önceki başarılı doğrulamalar için
> v1.4 bölümünü esas al. v1.5 ve altı kayıtlar tarihçedir; aşağıdaki eski sürüm notları
> tarihsel kayıt olarak tutuluyor. `PORT=8001` üzerinden yeni sunucunun `/health` yanıtı
> önceki turda gerçekten doğrulandı. Eski `tasks.db` korunacak.

> Bu belge **tasarım + gerçek ilerleme kaydıdır**. Kullanıcının Windows testlerinde
> fmt/lint/check temiz ve **4/4 test başarılı**. GitHub CI #1/#2 başarılı; Drizzle Kit
> 0000→0001 geçişi ve veri koruma testi doğrulandı. **8001 portundan yeni migrator ile
> `/health` başarıyla doğrulandı.** R3/R4/R5/R6 + Bonus 2 yeni kodu test bekliyor; toplam
> 34 test tanımı henüz doğrulanmadı.

---

## 21 Kasım 2026 — v1.6 Tasks API + Bonus 2 (YENİ KOD, TEST BEKLİYOR)

**GitHub durum doğrulaması:** `TUGW59/sen0415-tasks-api` main'in son commit'i hâlâ
`26b1036` ve CI #2 başarılı. v1.5 Auth paketi henüz GitHub'a yüklenmedi. Bu nedenle **v1.6
paketi v1.5'i de içerir**; mevcut doğrulanmış migration `0000/0001` ve yerel `.env`,
`.db`, `.git` korunur. Bu yeni kod için GitHub/Windows test sonucu yok.

**Yeni uygulama (çalıştırılmadan önce hazırlanmış):**

- `src/task_routes.ts`: R4 beş temel Tasks endpoint'i + Bonus 2 restore; her görev
  işleminde `userId` ve aktif görev koşulu DB seviyesinde; sadece `id` ile sorgulama
  yapılmaz.
- `src/task_routes.ts`: R5 strict Zod task-body ve query validation; gövde için `title`
  1-100, `status` ve `priority` default; istemcinin `userId` yazması reddedilir.
- `src/task_routes.ts`: R6 tutarlı `id ASC` pagination (page=1, limit=20, max100), status
  filtresi, filtered `total`; `deletedAt IS NULL`; tekrarlı/şüpheli query 400.
- Bonus 2: DELETE fiziksel silmek yerine `deletedAt=Unix seconds`; restore yalnız sahibi
  için ve yalnız silinmiş görevde; kayıttaki user+welcome task transaction ve rollback
  testi korunur.
- `src/app.ts`: JWT `requireAuth` sonrasında Tasks route modülü bağlandı; `/api/*` kapsamı
  değişmedi.
- `tests/tasks_test.ts`: **12 yeni gerçek endpoint testi**: POST, GET, PUT, 404 owner
  izolasyonu, invalid task body, query 400, page 2, status total, soft-delete, restore,
  yanlış id. Auth (15), config (3), eski DB/health/migration (4) ile toplam **34 test
  tanımı hedefi**. Yalnız **4 eski test geçmiştir**; geri kalanı henüz çalıştırılmadı.

**Gerekli doğrulama sırası:**

1. `deno fmt` → `deno fmt --check` → `deno lint` → `deno task check` → `deno task test`.
2. Test geçmezse **commit atma**: logdan gerçek hatayı düzelt, MD ve README'ye kaydet.
3. Yeni JWT gizli anahtarı `.env` içinde (`JWT_SECRET`), yerel DB
   `file:./tasks_migrated.db`, port 8001. Runtime
   `deno run --env-file=.env -A src/main.ts`; /health /healthz /readyz.
4. Gerçek HTTP kayıt/giriş/CRUD/restore çıktısını README'ye ekle; JWT/token gösterimini
   maskele (gerçek response değerlerini token hariç bozma).
5. `git add .` öncesi `git status --short` ile `.env`, `.db` ve sırlar git'e girmiyor mu
   kontrol. CI yeni commit'te yeşil olunca ilgili bonusları doğrulanmış durumuna getir.

**Bir sonraki bonus bağımlılığı:** B9 `users.role` için `0002` migration + admin
oluşturma, JWT claim/DB senkronizasyonu ve admin endpoint. B3 `/api/me/summary` için
gerçek SQL sayımı ve açıklaması. B8 OpenAPI aynı Zod şemaları üzerinden geliştirilecek.

---

## 21 Kasım 2026 — v1.5 Authentication + security implementation (TARİHÇE)

**Kaynak esası:** CATS resmî Assignment 5; GitHub `main` commit `26b1036` ve CI #2
`success`; yerel Windows sunucusu `8001` üzerinden `/health` başarılı (önceki kullanıcı
kanıtı).

**Yama dosyaları ve sorumlulukları:**

- `src/app.ts`: R3 register/login, Zod R5 auth validation, 409/401 ve tek hata biçimi; B10
  JSON log ve request-id; B11 healthz/readyz; B15 5 başarısız giriş sonrası 429 ve
  Retry-After; B2 welcome task transaction (soft delete henüz yok).
- `src/auth.ts`: Bonus 7 HS256 `signToken` / `verifyToken`, exp 1 saat, `requireAuth`
  Bearer middleware. **JWT oturum tablosunun yerine geçer**, R3 session yardımcıları artık
  kullanılmaz. `sessions` tablosu eski migration geçmişinde kalmıştır; gelecekte ayrı
  migration ile kaldırılması değerlendirilecek.
- `src/http.ts`: Ortak Hono Environment ve Zod issues + requestId hata yapısı.
- `src/config.ts`, `src/main.ts`: tek Zod doğrulamalı config, production default
  JWT_SECRET reddi, migrator korunarak port/DB config enjeksiyonu.
- `tests/auth_test.ts`: **15 yeni test** — kayıt, tekrar, invalid body, login, token
  middleware, bozulan/expired/wrong-secret JWT, 5/6 rate limit, logger/header, readiness,
  rollback vb.
- `tests/config_test.ts`: **3 yeni test** — valid, invalid port, unsafe production secret.
- `tests/helpers.ts`: izolasyonlu temp DB setup/cleanup.
- `deno.json`: `jose` import, `dev:test`, `start:production` görevleri; `.env.*.example`
  şablonları ve güvenli `.gitignore` istisnaları.
- `README.md` ve bu MD: neden, güvenlik sınırları, planlı testler ve gerçek/henüz beklenen
  ayrımı.

**Doğrulama durumu:** Bu çalışma ortamında `deno` komutu mevcut değil. Yeni TS dosyaları
TypeScript transpileModule **sözdizimi denetiminden geçti**, fakat Deno type-check, lint
ve testlerin **gerçek sonucu bekleniyor**. İlk dört test kullanıcı tarafından daha önce
4/4 başarılı çalıştırılmıştı; yeni beklenen sayı 4 + 15 + 3 = **22**. Başarı henüz iddia
edilmez. Yeni test başarısız olursa dosyalar/çıktılar üzerinden düzeltme yapılacak.

**Bağımlılıklar / sonraki adımlar:**

1. v1.5 yama dosyalarını Git deposuna uygulayıp `deno fmt`, `deno lint`,
   `deno task check`, `deno task test` çalıştır; `jose` yüzünden deno.lock değişebilir.
2. Mevcut `.env` içindeki `PORT=8001`, `DATABASE_URL=file:./tasks_migrated.db` korunur.
   JWT_SECRET dev placeholder yerelde kullanılabilir ama production'da reddedilir; gerçek
   gizli anahtar Git'e girmez.
3. `http://localhost:8001/healthz` ve `/readyz` ile gerçek endpoint kontrolü; kayıt/giriş
   curl çıktıları README'ye **yalnız gerçek sonuçtan** eklenir.
4. Testler ve GitHub Actions yeşilse ayrı üçüncü anlamlı commit:
   `feat(auth): add JWT, validation, rate limiting, and logging`.
5. Bir sonraki kod aşaması: R4/R6 Tasks CRUD+ownership+filter/pagination; Bonus 2
   soft-delete/restore. Ardından Bonus 9 RBAC için `users.role` ve Drizzle Kit `0002`
   migration (gerekirse eski unused sessions kaldırılması), Bonus 3 summary. Daha sonraki
   bonuslar MD'nin B1–B20 matrisinde takip edilir.

**Güvenlik notu:** Rate limit bellek içi/per email; yatay çoklu sunucuda ortak sayım
sağlamaz. JWT token'ı logout ile erken iptal edilemez. JSON logger body/Authorization
kaydetmez. R5 tüm isteklerde ancak R4/R6 ile tamamlanacaktır. Bonus 2 yalnız transaction
kısmıdır.

---

## 21 Kasım 2026 — v1.4 Port 8001 çalışma zamanı doğrulaması (EN GÜNCEL)

**Kaynak:** Kullanıcının 21.11.2026 tarihli iki Windows ekran görüntüsü.

- `Get-CimInstance Win32_Process ...` çıktısında `deno.exe` için dört işlem görüldü (PID:
  13864, 21052, 23620, 25080). `Stop-Process -Id 21052` uygulandı. Bunlar daha önceki port
  çakışmasının nedeniydi; tüm süreçlerin kapandığı ileri sürülmez.
- Doğru `deno eval --env-file=.env ...` komutu
  **`PORT: 8001 DB: file:./tasks_migrated.db`** döndürdü. Kullanıcı bunun ardından örnek
  çıktı `PORT: ...` satırını PowerShell komutu olarak yazdığı için
  `CommandNotFoundException` gördü; bu **sunucu/uygulama hatası değildir**.
- `Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue`
  çıktısı boş; sunucu başlamadan önce 8001'de dinleyici yoktu.
- `deno run --env-file=.env -A src/main.ts` başarılı başlatıldı:
  **`Listening on http://localhost:8001/`**. Bu aşamada `src/main.ts`, `await migrate(db)`
  çağrısından geçti ve ardından portu dinledi.
- Tarayıcı `http://localhost:8001/health` için **`{"ok":true}`** döndürdü. Bu, port
  8000'deki eski sunucudan değil **yeni port 8001'den** alınan yanıttır.
- **Port 8123 alternatifine geçilmedi ve ihtiyaç yok.** Yeni aktif geliştirme portu 8001;
  DB yolu `tasks_migrated.db`. Eski `tasks.db` silinmedi.
- Durum: **Aşama 1 — migration teknik kanıtı ve 8001 çalışma zamanı doğrulaması TAMAM
  ✅**; README'deki Bonus 1 kanıtlarının GitHub'a push edilmesi ve gerekiyorsa final
  kontrolleri hâlâ takip edilecek.
- Sıradaki adım: R5 ortak Zod hata formatı ve R3 authentication; JWT/rol/rate
  limit/transaction bonuslarını mevcut session uyumluluğunu bozmayacak sırada planla.
  İleride ayrıca `auth_test.ts` ve `tasks_test.ts` içindeki boş testleri doldur (şu an 4
  test).

---

## 21 Kasım 2026 — v1.3 Deno sunucu açılış hatası ve güvenli çözüm (tarihsel, v1.4 ile çözüldü)

**Yeni Windows ekran görüntüsü:** Aynı terminalde önce `deno task dev` için
`AddrInUse / os error 10048` görüldü. Ardından önerilen
`deno run --env-file=.env -A -e "..."` komutu `error: unexpected argument '-e' found`
sonucunu verdi. **`-e` önerisi hatalıydı; Deno'da doğru alt komut `deno eval`dir.** Bu
ikinci hata migration, kaynak kodu veya Drizzle kaynaklı değildir.

**Önemli ayrım:** Port 8000'i kullanan önceki süreç PID 21052 olarak gösterilmişti. `.env`
ekran görüntüsünde `PORT=8001` yazmasına karşın son başarısız `deno task dev` işleminin
hangi portu açmaya çalıştığı logdan anlaşılamıyor. Dolayısıyla hata kesinlikle hâlâ 8000
portundan geliyor diye varsayılamaz. `Get-NetTCPConnection` ile **her iki portun**
dinleyen süreçlerini kontrol et. VS Code terminalini temizlemek bir sunucu sürecini
durdurmaz; önce başarısız watcher'da `Ctrl+C`.

**Doğru tanılama komutları** (PowerShell, proje kökünde):

```powershell
# 1. Deno 2'de -e yerine eval alt komutunu kullan
# Bu çıktı gizli değerleri göstermez; sadece PORT ve DATABASE_URL
 deno eval --env-file=.env "console.log('PORT=' + Deno.env.get('PORT'), 'DB=' + Deno.env.get('DATABASE_URL'))"

# 2. Her iki portta dinleyen bir program var mı?
Get-NetTCPConnection -State Listen -LocalPort 8000,8001 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress,LocalPort,OwningProcess

# 3. Bir PID varsa, hangi program olduğunu doğrula
Get-Process -Id <GERCEK_PID>
```

`Get-Process` komutundaki `<GERCEK_PID>` bir yer tutucudur, gerçek PID ile
değiştirilmelidir. Yalnızca artık kullanılmadığı doğrulanan **eski Deno** süreci için
`Stop-Process -Id <GERCEK_PID>` uygulanabilir. **Rastgele PID öldürme ve tüm Deno
süreçlerini topluca kapatma yok.**

**Alternatif:** Port 8001 de doluysa `.env` içinde `PORT=8123` kullan (önce
`Get-NetTCPConnection -LocalPort 8123 -State Listen -ErrorAction SilentlyContinue` ile boş
olduğunu doğrula), `DATABASE_URL=file:./tasks_migrated.db` koru. Watcher kullanmadan
doğrudan `deno run --env-file=.env -A src/main.ts` komutunu çalıştır. Beklenen:
`Listening on http://localhost:8123/`, ardından `http://localhost:8123/health` için
`{"ok":true}`. Bu sonuç gelmeden yerel API başlatma doğrulandı denmeyecek.

**Durum:** Deno CLI yanlış sözdizimi açıklığa kavuştu ✅; eski PID ve 8001 portunun
**güncel durumu** henüz bilinmiyor ⬜; yeni migrator'la geliştirme sunucusunun başarıyla
başlaması hâlâ ⬜. `0000→0001` migration testinin geçtiği ve GitHub CI #2'nin başarılı
olduğu önceki kanıtlar geçerlidir.

**Gerçek olay günlüğü:** Hata #4 — `deno run ... -e` yanlış CLI kullanımı,
`unexpected argument '-e' found` çıktısı; çözüm `deno eval`. (Önceki lint, Git remote ve
port çakışması olaylarına ek.)

---

## 21 Kasım 2026 — v1.2 port tanılaması ve sonraki doğrulama

**Yeni kullanıcı ekran görüntüleri (3 adet):**

- `Get-NetTCPConnection -LocalPort 8000 -State Listen` sonucu: `0.0.0.0:8000` dinleyen
  işlem **PID 21052**.
- `Get-Process -Id 21052` çıktısında görünen işlem adı dar pencereye rağmen **deno**
  (`deno` karakterleri satırlara bölünmüş). Dolayısıyla 8000 çakışması gerçek ve çalışan
  eski bir Deno süreci var; bu, yeni server'ın açıldığı anlamına gelmiyor.
- Kullanıcı `.env` içeriğini editörde gösterdi: `PORT=8001` ve
  `DATABASE_URL=file:./tasks_migrated.db`. **Yapılandırma dosyası görünümde doğru;
  `deno task dev` yeniden başlatılıp 8001'e bağlandığı henüz gösterilmedi.** JWT_SECRET
  hâlâ örnek `change-me`; JWT bonusu kullanılmadan önce güvenli değerle değiştirilmesi
  gerekiyor. `.env` Git'te izlenmemeli.
- Aynı ekran görüntülerinde `deno task dev` eski `8000` denemesi nedeniyle
  `os error 10048` göstermeye devam ediyor. Bu hata veri/migration testi hatası değil.

**GEÇERSİZ (v1.3 düzeltmesi):** Bu eski kayıt `deno run ... -e` önerisini içeriyordu; Deno
2.9.7 bu seçeneği kabul etmiyor. Güncel doğru komut yukarıda
`deno eval --env-file=.env ...` olarak verildi; sonra `deno task dev` →
`Listening on http://localhost:8001/` ve yeni adresten `/health` → `{"ok":true}`.
Alternatif olarak yalnız eski süreç olduğu teyit edilen PID 21052 durdurulabilir; rastgele
süreç kapatılmayacak.

**Durum:** Port tanısı ✅, `.env` içeriği ekran görüntüsünde ✅, yeni `8001` çalışma
doğrulaması ⬜. Github'da kullanıcı kaynak kodunu değiştirmeden yeni test koşusu
yapılmadı. Port doğrulaması gelmeden bu başlık kapatılmayacak.

---

## 21 Kasım 2026 — v1.1 doğrulama ve açık sorunlar

**Gönderilen kullanıcı kanıtları:** `0001_snapshot.json`, `_journal.json`, Windows ekran
görüntüleri, GitHub `main` branch.

- `deno task db:generate` → `drizzle/0001_dizzy_masked_marvel.sql`; SQL:
  `ALTER TABLE tasks ADD deleted_at integer;`. Snapshot yedi `tasks` sütunu ve nullable
  `deleted_at` içeriyor. Journal `0000` + `0001` sıralamasını doğruluyor. GitHub'daki
  dosyalarla aynı migration kimlikleri.
- `deno fmt --check` **27 dosya geçti**; `deno lint` **15 dosya geçti**; `deno task check`
  geçti; `deno task test` **4 passed / 0 failed**. B1 testi geçişte kaydı ve ikinci
  çalıştırmada idempotence'i doğruladı.
- GitHub `main` ikinci commit:
  [`26b1036`](https://github.com/TUGW59/sen0415-tasks-api/commit/26b1036b6faa180bb8fd2a4fa0c4a808684d55e8);
  [CI #2 success](https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44924744044)
  (format/lint/check/test ayrı ayrı success).
- **Açık çalışma zamanı sorunu:** `deno task dev` → `AddrInUse` `(os error 10048)` at
  `src/main.ts:9:6`. Bu yeni süreç port 8000'e bağlanamadı. Tarayıcıdaki `/health` yanıtı
  önceki sunucuya ait olabilir. `Get-NetTCPConnection -LocalPort 8000 -State Listen` ile
  PID araştır; yalnızca doğrulanmış eski Deno sürecini durdur veya `.env` portunu `8001`
  yap. `.env` `DATABASE_URL=file:./tasks_migrated.db` kullanmalı; eski `tasks.db`
  korunsun. **Bu sorun giderildiği henüz doğrulanmadı.**
- **Açık editör sorunu:** VS Code `Problems 51` (önce 40). Terminal kontrolleri başarılı
  ama editör tanıları henüz sınıflandırılmadı.
- **Dokümantasyon:** GitHub README mevcut haliyle B1 için eski 'pending' yazıyor. `v1.1`
  README yaması bu çelişkiyi güncelliyor; yerel projeye kopyalanıp push edilmeden uzak
  README güncel sayılmaz.
- **Güvenlik/teslim:** `.env`, `tasks.db`, `tasks_migrated.db` ve diğer `*.db` dosyaları
  `.gitignore` kapsamında. Üç gerçek hata/incelik kaydı: (1) jsx button type lint, (2) git
  remote 400, (3) port 10048. **En az iki gerçek olay daha** gerekli. Bonus 20: iki commit
  mevcut; beş anlamlı commit planı sürüyor.

**Sonraki teknik işlem:** portu açan süreci belirle → migrator'lı yeni sunucuyu temiz
`tasks_migrated.db` ile doğrula → test/CI regresyonu → R5 ve R3 authentication
geliştirmesi. Bonus 2 `deletedAt` yalnızca şema olarak hazır; soft-delete davranışı henüz
yok.

---

## Sürüm geçmişi / oturum özeti

| Sürüm        | Tarih          | Doğrulanmış yeni bilgi                                                                                                                                                                                              | Kod değişikliği                                                                                                                                             |
| ------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v0.1         | 21.11.2026     | CATS gereksinimleri + 20 bonusu ve ön mimari/izleme planını topladı                                                                                                                                                 | Yok                                                                                                                                                         |
| v0.2         | 21.11.2026     | HTML, starter (24 girdi), Week 7 (61 sayfa), SQL (78 sayfa), DBeaver ve Week 5 (25 sayfa) incelendi; öğretim materyali/ödev çelişkileri çözüldü                                                                     | Kod yok                                                                                                                                                     |
| **v0.3**     | **21.11.2026** | `assignment5/` starter kopyası, güvenli ignore, CI iskeleti, gerçek README, R2 tablo/kısıtlar, 2 DB testi yazıldı; SQL bağımsız SQLite testi geçti; Deno yok                                                        | **İlk kod değişiklikleri var; henüz Deno testleri geçmedi**                                                                                                 |
| **v0.4**     | **21.11.2026** | **Windows Deno 2.9.7, fmt/check başarılı, 3 test ok, sunucu ve /health çalışıyor; lint 6 hata gösterdi**                                                                                                            | **6 UI button type düzeltildi; README/MD gerçek sonuçla güncellendi; lint tekrar testi bekliyor**                                                           |
| **v0.5**     | **21.11.2026** | **Windows yeniden çalıştırma: fmt/lint/check temiz; testler 3/3 geçti. Editör Problems 40 kaydedildi, tanıları incelenmedi.**                                                                                       | **`drizzle.config.ts`, `db:generate` ve `db:migrate` görevleri ve import eşlemeleri eklendi. El yazısı migrate şimdilik korundu; o aşamada migration 0/2.** |
| **v0.6**     | **21.11.2026** | **Windows: kalite kontrolü 3/3 test, lint/check temiz; `deno task db:generate` başarılı; `drizzle/0000_common_crusher_hogan.sql` ve `drizzle/meta/{0000_snapshot.json,_journal.json}` oluştu.**                     | **Kod değişikliği yok; GitHub repo + ilk commit için güvenli işlem planı ve kontrol listesi eklendi.**                                                      |
| **v0.7**     | **21.11.2026** | **Yeni Windows çıktı: `deno fmt --check`, lint, check, test (3/3) temiz. `git add .` ve ilk commit `48b286f` başarılı; `git push` HTTP 400: remote URL içindeki `<KULLANICI_ADIN>` örnek metin olarak bırakılmış.** | **Kod değişikliği yok; GitHub remote düzeltmesi belgelendi.**                                                                                               |
| **v0.8–0.9** | **21.11.2026** | **`origin` düzeltildi, ilk commit GitHub `main` branch'e push edildi, GitHub Actions CI #1 başarıyla bitti.**                                                                                                       | GitHub kaynaklarında doğrulandı.                                                                                                                            |
| **v1.0**     | **21.11.2026** | **Uzak kod/CI ve resmî Bonus 1 yönergesi yeniden incelendi.**                                                                                                                                                       | `deletedAt` ile ikinci migration değişikliği + Drizzle migrator + 0000→0001 veri koruma testi yaması hazırlandı. Windows çalıştırması bekleniyor.           |
| **v1.1**     | **21.11.2026** | **0001 SQL ve metadata, 4/4 Deno test, fmt/lint/check, GitHub CI #2, commit 26b1036 doğrulandı. 8000 port çakışması ve README eskimesi tespit edildi.**                                                             | README/ana MD kanıt güncelleme yaması hazırlandı; API kodu değiştirilmedi.                                                                                  |

| **v1.2** | **21.11.2026** | **Port 8000 dinleyicisi PID 21052 / deno olarak tespit
edildi. `.env` ekranında PORT=8001 ve yeni DB yolu gösterildi. Yeni 8001 sunucusu henüz
doğrulanmadı.** | Kod yok; yalnızca MD durum ve tanılama kaydı güncellendi. |

> **Yeni sohbet için devralma:** https://github.com/TUGW59/sen0415-tasks-api `main`;
> commit `48b286f`, GitHub CI #1 **success** `44916360728` (fmt/lint/check/test). Windows
> Deno test 3/3, lint/fmt/check green. `drizzle/0000_common_crusher_hogan.sql` ve
> `drizzle/meta` GitHub'da var. v1.0 yaması (`src/schema.ts` deletedAt nullable;
> `src/db.ts` Drizzle migrator; `tests/migrations_test.ts`; README; MD) hazır ancak
> kullanıcı henüz uygulamadı. Yama uygulanınca önce `deno task db:generate` ile Drizzle
> Kit `0001_*.sql` + `meta` üretmeli, bunun `ALTER TABLE` içerdiği doğrulanmalı; `.env`
> eski `tasks.db` yerine yeni `tasks_migrated.db` göstermeli. Sonra fmt/lint/check/test ve
> `/health`, commit/push/CI. İkinci migration ve testler başarılı olmadan Bonus 1
> tamamlandı denemez. Bonus 18 ilk başarı kanıtı var, Bonus 20 bir committe.

---

## 21 Kasım 2026 — v1.0 aşama günlüğü (güncel)

**GitHub kontrolü:** `https://github.com/TUGW59/sen0415-tasks-api`, ilk commit
`48b286f6497f51e5ad091dd87de182206d465824`; GitHub CI run `44916360728` completed/success.
Bonus 18 için ilk gerçek başarı kanıtı vardır. Bonus 20 için yalnız bir anlamlı commit
vardır; beş commit ve son README kanıtı bekliyor.

**Bonus 1 kriterleri:** (a) Drizzle Kit `0000_*.sql` ✅; (b) ikinci gerçek değişiklik ve
`0001_*.sql` (ALTER TABLE) ⬜; (c) `src/db.ts` el yazısı SQL yerine Drizzle migrator (v1.0
yaması hazır, Windows uygulanmadı); (d) başlatma/testlerde migration’ın çalışması ⬜; (e)
her iki SQL ve meta dosyalarının Git'te olması (0000 ✅ / 0001 ⬜); (f) README kanıtı
(taslak hazır, gerçek çıktı bekleniyor).

**ADR B1:** İkinci migration için hocanın örnek `dueDate` alanı yerine zaten Bonus 2'nin
istediği **nullable `tasks.deletedAt`** kullanılacak. Böylece resmi bonuslar dışında
gereksiz alan eklenmiyor. İlk `tasks` kaydının `status`, `priority`, `createdAt`
varsayılanları ve auth/route sözleşmesi değişmiyor. Drizzle Kit'in üreteceği ikinci SQL
elle oluşturulmaz. Soft-delete davranışı B2 aşamasında ayrıca uygulanacak.

**Veri güvenliği:** Eski `tasks.db`, starter el SQL'i ile kurulmuş ve Drizzle migration
journal'ı bulunmuyor. Yama uygulanınca **eski dosyada `db:migrate`/`dev`
çalıştırılmamalı**. Yerel `.env` yeni `DATABASE_URL=file:./tasks_migrated.db` kullanmalı.
Test geçici DB üzerinde `0000`→kayıt ekle→`0001`→veri aynı mı→tekrar migrate kontrolünü
yapacak.

**v1.0 yaması (hazır ama uygulanmadı):** `src/schema.ts` (deletedAt), `src/db.ts` (Drizzle
migrator), `tests/migrations_test.ts` (geçiş/veri koruma testi), `README.md`,
`docs/ASSIGNMENT5_MASTER_PLAN.md`. İş sırası: yama dosyalarını kopyala;
`deno task db:generate` ile `0001_*.sql` oluştur; SQL ve `meta` dosyalarını incele; `.env`
DB yolunu yeni boş dosyaya al; `deno fmt`, `deno fmt --check`, `deno lint`,
`deno task check`, `deno task test`, `deno task dev` ve `/health`; commit+push; GitHub
Actions doğrula. **`deno task db:generate` çalıştırılmadan yeni geçiş testi başarılı
olamaz.**

**Kanıt düzeyi:** v1.0 bu ortamda Deno ile yürütülmedi; eklenen test için henüz Windows
`ok` çıktısı yok. Test 4/4 varsayılmıyor; ikinci SQL henüz üretilmedi. İlk GitHub CI
yeşil.

---

## 0. Tek kaynak ve çalışma kuralları

1. **Önce starter'a sadakat:** `starter/` içinden devam et. Dosya/işlev isimlerini mevcut
   kodu görmeden kesinleştirme. Başka backend iskeleti ile değiştirme.
2. **İzin verilen teknik yığın:** TypeScript + Deno 2 + Hono + Drizzle ORM + SQLite +
   Zod + bcrypt. **Node.js runtime ve `npm install` adımı yok**. Deno `npm:` paketleri
   indirebilir. Starter'ın opsiyonel React UI'sı notlandırılmıyor, değiştirmek gerekmiyor.
3. **Tüm bonuslar önceden hesaba katılır:** Hiçbir bonus sonradan sürpriz ekleme olmamalı.
   Ancak kodu bağımlılık sırasına göre kademeli ekle; her aşamada çalışan temel API ve
   yeşil testler korunmalı.
4. **Zorunlu sözleşme korunmalı:** Endpoint, durum kodu, JSON dönüşü, ownership,
   validation, migration ve test davranışı hocanın tarif ettiği şekilde olacak. Bonus bu
   sözleşmeyi bilinçli biçimde değiştirirse (örn. session → JWT), README'de fark ve
   gerekçe açıklanacak; testler yeniden yazılacak.
5. **Özgünlük ama gereksiz özellik yok:** Ek görev alanı olarak _isteğe bağlı_ `dueDate`
   (Bonus 1'in ikinci migration örneği) değerlendirilebilir; diğer ekstra
   alan/endpoint'ler sadece yönergede açıkça geçen bonuslar için. Özgün görev örnekleri,
   test senaryoları, gerekçeler ve mesajlar geliştirilecek. Tahmini/gösterişli özellik
   ekleyip not riske atılmayacak.
6. **Dokümantasyon gerçek olacak:** `curl` çıktıları, loglar, test sayıları, zaman
   ölçümleri ve CI linkleri gerçekten üretilmeden kaydedilmiş gibi yazılmayacak. README
   `My own log` = gerçek hata, mesaj, teşhis ve çözüm (en az 5).
7. **Kimlik bilgisi ve gizlilik:** `.env`, `*.db`, şifreler, tokenlar, gerçek JWT secrets,
   kullanıcı yüklemeleri Git'e ve ZIP'e girmeyecek. `.env.example` yalnızca örnek
   değerlerle olacak. Loglar token/parola veya tam WebSocket query içermeyecek.
8. **Her aşamadan sonra doğrula:** `deno task test`, `deno task check`,
   `deno fmt --check`, `deno lint`; fonksiyon eklenince ilgili hata ve güvenlik testleri.
   Entegrasyon aşamaları ayrıca gerektiği gibi doğrulanır.
9. **Kapsam kararı:** Varsayılan hedef tüm 20 bonus; zaman/uyumluluk probleminde hangi
   bonusu neden ertelediğimiz bu dosyaya _karar kaydı_ olarak eklenir. Yapılmayan bonus
   README'de kazanılmış gibi işaretlenmez.
10. **İlerlemeyi kaydet:** Her tamamlanan iş için tarih, değişen dosyalar, denenen komut,
    gözlenen sonuç, commit ve varsa problem kaydedilir. Bu dosya sonraki sohbetlerde
    yeniden kullanılacak.

---

## 1. Ödev künyesi ve değerlendirme

| Alan             | Kesin yönerge                                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ders / ödev      | SEN0415 Advanced Web Programming — Assignment 5: Tasks API                                                                                                                          |
| Duyuru           | 20 Kasım 2026 23:13                                                                                                                                                                 |
| CATS teslim sonu | **30 Kasım 2026 23:55**                                                                                                                                                             |
| Format           | **Bireysel**                                                                                                                                                                        |
| Çıktı            | Tek `assignment5/` klasörünün ZIP'i; kaynak + testler + `deno.json` + `README.md` + iddia edilen bonus dosyaları                                                                    |
| Temel not        | **100** puan (R1–R8)                                                                                                                                                                |
| Bonuslar         | **20 kategori, kategori başına 5+ puan**; Bonus 6B **10+**, iki bonus sayılır. Gerçek tutar hocanın değerlendirmesine bağlıdır.                                                     |
| Kaynak           | `starter/`, `starter.zip`, ders slaytları ve bu yönerge                                                                                                                             |
| Geç teslim       | Yönergedeki 3–4 saatlik tolerans / sonrasındaki kesintiler; **asıl hedef CATS süresi**. Yönergede gecikme ifadeleri iki yerde farklı, ancak teslimi geciktirmeye gerekçe yapılamaz. |
| Sahiplik         | README başında **gerçek ad-soyad ve öğrenci numarası**, her kaynak dosyanın başında yorum olarak aynı bilgi — isim/numara henüz eklenmedi                                           |
| Git              | Repository zorunlu değil, **Bonus 20**. En az beş anlamlı commit ve hocaya erişim.                                                                                                  |

**Not hesabı:** 100 zorunlu + her bonusun hak edilen puanı. Yalnızca matematiksel örnek
olarak 19 kategori × 5 + Bonus 6B × 10 = en az 105 bonus potansiyeli, toplam 205
potansiyel puan; **bu bir garanti veya resmî üst sınır değildir**. Bonus puanlarının ders
notuna nasıl işleneceği konusunda dersin genel syllabus kuralları ayrıca geçerlidir; CATS
ödev rubriği ile karıştırılmamalı.

---

## 2. Kesin zorunlu gereksinimler (R1–R8)

| ID         |    Puan | Gereken davranış / kabul kriteri                                                                                                                                                                  | Durum                                                                                                  | Kanıt                                                |
| ---------- | ------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| **R1**     |       5 | `starter` üzerinden `deno task dev` açılıyor; `deno task check`, `deno fmt --check`, `deno lint` hatasız; `any` ve `@ts-ignore` yok                                                               | 🟢 Windows dev/check/fmt/lint/test ve health olumlu; kod kalite kuralı final kaynakta tekrar taranacak | Windows PowerShell + ekran, 21.11.2026               |
| **R2**     |      10 | `tasks`: `id`, `userId` (FK→users), `title`, `status`, `priority`, `createdAt`; durumlar `todo / in-progress / done`; `schema.ts` ve SQL şema eşleşir; `createdAt` **SQL default** ile set edilir | 🟢 Şema ve iki migration Windows testinde doğrulandı; yeni kod için regresyon bekliyor                 | Windows db_test.ts 2 × ok; SQL-only test de başarılı |
| **R3**     |      20 | register 201, bcrypt hash, hash yanıtı yok; duplicate email 409; login 200 token; yanlış email/parola aynı 401 mesajı; **başlangıçta session token**; `/api/*` `requireAuth` ile korunur          | 🟡 v1.5 kodlandı; auth Deno testleri bekliyor                                                          | 15 yeni auth testi yazıldı, çalıştırılmadı           |
| **R4**     |      20 | kullanıcıya özel 5 CRUD route; başka kullanıcının task'i GET/PUT/DELETE için **404**; sorgular Drizzle operator/parametre, string birleştirerek SQL yok                                           | 🟡 v1.6 CRUD ve owner koşulları kodlandı; Deno testleri bekliyor                                       | 12 task testi yazıldı, çalıştırılmadı                |
| **R5**     |      10 | bütün request body ve query alanları Zod `safeParse`/eşdeğer ile doğrulanır; geçersiz JSON, bad token, unknown route dahil **tek hata biçimi**                                                    | 🟡 auth ve task Zod doğrulaması kodlandı; Deno testleri bekliyor                                       | static TypeScript parse geçti                        |
| **R6**     |       5 | `GET /api/tasks`: `{items,page,limit,total}`; `page` varsayılan 1, `limit` 20, üst sınır 100; `status` filtresi; hatalı query 400; `total` aynı filtreye göre                                     | 🟡 v1.6 pagination ve filtre kodlandı; Deno testleri bekliyor                                          | page2/filter testleri yazıldı                        |
| **R7**     |      20 | **en az 10** bağımsız `Deno.test`; başarı ve hata, duplicate 409, wrong password 401, missing token 401, bad body 400, ownership 404, invalid status 400, sayfalama page2 dahil                   | 🟡 4 test gerçekten geçti; 34 toplam test tanımı var, yeni 30 test çalıştırılmadı                      | Windows `deno task test` çıktısı                     |
| **R8**     |      10 | README'de tablolar/route'lar/tasarım nedenleri, **8 route'un her biri için gerçek `curl` komutu + gerçek cevap**, başlığı tam `My own log` olan **en az 5 gerçek olay**                           | ⬜                                                                                                     | —                                                    |
| **TOPLAM** | **100** | Hepsi doğrulanmalı                                                                                                                                                                                | ⬜                                                                                                     | —                                                    |

### 2.1 HTTP sözleşmesi (starter / test / UI ile uyumlu tutulacak)

| Method | Path             | Auth   | Başarı                                           | Önemli hatalar |
| ------ | ---------------- | ------ | ------------------------------------------------ | -------------- |
| GET    | `/health`        | Hayır  | 200 `{"ok":true}`                                | —              |
| POST   | `/auth/register` | Hayır  | 201 `{"id": ..., "email": ...}`                  | 400, 409       |
| POST   | `/auth/login`    | Hayır  | 200 `{"token":"..."}`                            | 400, 401       |
| GET    | `/api/tasks`     | Bearer | 200 `{"items":[],"page":1,"limit":20,"total":0}` | 400, 401       |
| POST   | `/api/tasks`     | Bearer | 201 yeni task                                    | 400, 401       |
| GET    | `/api/tasks/:id` | Bearer | 200 task                                         | 401, 404       |
| PUT    | `/api/tasks/:id` | Bearer | 200 güncellenmiş task                            | 400, 401, 404  |
| DELETE | `/api/tasks/:id` | Bearer | 200 `{"ok":true}`                                | 401, 404       |

- **Task body (POST ve PUT aynı):** `title`: zorunlu, 1–100 karakter; `status`:
  `todo|in-progress|done`, varsayılan `todo`; `priority`: `low|medium|high`, varsayılan
  `medium`.
- **Auth body:** email geçerli formatta, parola en az 8 karakter. Yanlış email ve yanlış
  parola **aynı 401**; giriş doğrulaması kayıtla aynı Zod şemasını kullanacak.
- **Task ID:** Yol parametresini geçerli pozitif tam sayı olarak doğrula; `NaN` / negatif
  / kesirli değeri sorguya iletme. Durum kodunu starter/yönergeyle tutarlı seç, test et.
- **Temel hata şekli:**
  `{"error":"validation failed","issues":[{"path":["email"],"message":"Invalid email address"}]}`.
  Diğer hatalarda `error` mutlaka bulunur, `issues` yalnızca ilgiliyse; Bonus 10 ile
  `requestId` eklenir. 500'de gizli hata mesajı sızdırılmaz.
- **Auth konumu:** `Authorization: Bearer <token>`; auth rotaları herkese açık, `/api/*`
  korumalı; Bonus 9 admin de bunun içinde. Bonus 13'ün `/ws` rotası kendi yükseltme-öncesi
  auth kontrolünü yapmalı.
- **Veri erişimi:** `WHERE id = ? AND user_id = ?` (Drizzle `and` / `eq`); soft delete
  uygulanırsa buna `deleted_at IS NULL` eklenir. Liste filtreleri her zaman `user_id` ile
  birlikte uygulanır.

---

## 3. Starter ve ders materyali denetimi — DOĞRULANMIŞ (21.11.2026)

> **Kanıt türü:** Yerel ZIP/HTML/PDF/PPTX **statik içerik denetimi**. `deno` bu
> incelemenin yapıldığı yürütme ortamında kurulu bulunmadı; bu nedenle
> `deno task test/check/dev/fmt/lint` **çalıştırılmadı**. Bu sonuç kullanıcının Windows
> bilgisayarında Deno'nun bulunmadığı anlamına gelmez.

### 3.1 Gelen kaynaklar ve önem sırası

| Kaynak                                             | Gözlenen                                                                                                              | Bu ödev açısından rolü                                        |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `Assignment 5_ Tasks API (SEN0415).html`           | Resmî CATS dosyası; R1–R8, 10 adım, 20 bonus ve teslim kuralları                                                      | **En yüksek öncelikli bağlayıcı şartname**                    |
| `starter(1).zip`                                   | 24 ZIP girdisi: 5 ana `src/*.ts`, 3 test + helper, `deno.json`, `README`, `.env.example`, `.gitignore`, React UI      | **Başlangıç kodu; korunmalı**                                 |
| `starter.zip` (önceki kopya)                       | `starter(1).zip` ile SHA-256 birebir aynı (`f12a340a39de5ea8...`)                                                     | Tek starter üzerinden ilerlemek yeterli                       |
| `advance w p week6.zip` → `week7_backend_deno.pdf` | **61 sayfa**, 16 Kasım 2026; Deno, Hono, SQLite, SQL, Drizzle, migration, auth, tests ve bonusların ders karşılıkları | Güçlü teknik açıklama; şartnameyle çelişirse **HTML geçerli** |
| Aynı ZIP → `lecture-sql.pptx.pdf`                  | **78 sayfa**, eski CSE544 SQL ders notları                                                                            | Sadece SQL kavramları; hocanın API sözleşmesi değil           |
| Aynı ZIP → `DBeaver.pptx`                          | **4 slayt**, DBeaver Community kurulumu ve SQLite bağlantısı                                                          | İsteğe bağlı görsel DB inceleme aracı; API bağımlılığı değil  |
| Aynı ZIP → `yeni_belge.txt`                        | SQL execution order ve örnek `tasks` DDL/DQL/DML; örnekte `module` alanı var ama `user_id` yok                        | **Ders örneği**; R2 şeması yerine kullanılamaz                |
| `SEN0415 Advanced Web Programming Week5.pdf`       | **25 sayfa**, 9 Kasım; React Context/Zustand, 23. sayfada başka bir _Lab Assignment 5_                                | Tasks API göreviyle **farklı ödev**; API için kaynak sayılmaz |

**Kaynak çelişkisi / önem sırası (ADR-009):** 16 Kasım tarihli Week 7 slaytının 59.
sayfasındaki mini-project, login'de **JWT**, en az **5** test, 403/404 ownership öneriyor.
Fakat 20 Kasım CATS HTML şartnamesi **session token** ile temel R3, **en az 10** test ile
R7, başka kullanıcının task'i için **404** ve **JWT = Bonus 7** diyor. **Resmî HTML
üstün**: temel session akışı önce ayrı olarak doğrulanacak, sonra bonus JWT'ye kontrollü
geçilecek. Week 5 slaytının 23. sayfasındaki “Lab Assignment 5” ile bu proje
birleştirilmeyecek.

### 3.2 Gerçek starter dosyaları — hazır / eksik matrisi

| Mevcut dosya                          | Şu anda doğrulanmış içerik                                                                          | Yapılacak / dikkat                                                                                                                                                   |
| ------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/main.ts`                         | `createDb`, `migrate`, `createApp`, `Deno.serve`; URL/PORT fallback                                 | B11 config ve B14 cron entegrasyonu, B19 remote `authToken`; Deno'da `.env` yüklenmesi şimdilik kodda yok                                                            |
| `src/app.ts`                          | Sadece `GET /health` (200 `{ok:true}`), `app.notFound` JSON 404                                     | R3 register/login, R4 5 route, R5 ortak hata, B8 OpenAPI, bonus route'lar                                                                                            |
| `src/schema.ts`                       | `users` ve `sessions`; `createdAt` SQL `strftime` default                                           | R2 `tasks`; B2 `deletedAt`, B9 `role`, B12 `attachment`, B14 `completedAt`; B1 migration                                                                             |
| `src/db.ts`                           | `@libsql/client`, `drizzle`, `createDb(url)`, users/sessions için el yazısı `migrate()`             | R2 tasks SQL; B1 **migration'a geçince** eski SQL bootstrap'ı devreden çıkar; B6B pool ve B19 remote client konfigürasyonu                                           |
| `src/auth.ts`                         | `bcryptjs` hash/compare; **1 saatlik session** `createSession` ve `userIdFromToken` SQL parametreli | R3 `requireAuth`; B7 geçişten önce session davranışı gerçek testlerle kanıtlanmalı                                                                                   |
| `tests/helpers.ts`                    | `freshApp()` her çağrıda `Deno.makeTempFile(...db)` → migrate → app                                 | İzole SQLite testleri hazır; bonus rollback/pool için DB erişimi ve cleanup gerekebilir                                                                              |
| `tests/health_test.ts`                | **1 yazılmış** `Deno.test` health testi                                                             | İlk baseline testi; **çalıştırıldığı henüz kanıtlanmadı**                                                                                                            |
| `tests/auth_test.ts`                  | Sadece TODO ve import                                                                               | R3, R5, R7 ve bonus auth testleri yazılacak                                                                                                                          |
| `tests/tasks_test.ts`                 | Sadece TODO ve import                                                                               | R4–R7, ownership ve pagination testleri yazılacak                                                                                                                    |
| `deno.json`                           | `dev/start/test/check/fmt/lint/ui:install/ui:dev`; `npm:` ve `jsr:` import eşlemeleri               | **Node.js runtime / `npm install` gerekmez**; bonus özel task/import/izinleri eklenir                                                                                |
| `deno.lock`                           | Var; bağımlılık kilidi                                                                              | Git ve teslimde korunmalı; yeni bağımlılıklarla güncellenir                                                                                                          |
| `ui/src/App.tsx`, `ui/vite.config.ts` | Register → login, list, create, PUT ile status ilerlet, delete; `/auth` ve `/api` proxy             | Verilen UI **notlandırılmıyor**; UI değiştirmeden API sözleşmesini sağla. WebSocket'i otomatik dinlemiyor; B13 için küçük ayrı client/demo kabul edilebilir          |
| `README.md`                           | Öğrenci placeholder'ı, run, design, curl, `My own log`, bonus örnek başlıkları                      | R8 gerçek içerik; **starter içindeki örnek bonus isim/numaraları gerçek 20 bonusla uyuşmuyor, düzeltilmeli**                                                         |
| `.env.example`                        | `PORT=8000`, `DATABASE_URL=file:./tasks.db`, `JWT_SECRET=change-me`                                 | Örnek secret gerçek prod'da kullanılamaz; `.env` varsayılan `deno task dev` tarafından **açıkça yüklenmiyor**; B11 ile `--env-file` ya da dotenv yükleme ayarlanacak |
| `.gitignore`                          | `node_modules`, `dist`, `*.db`, `*.db-journal`, `.env`                                              | `*.db-wal`, `*.db-shm`, `uploads/`, `.env.production`, `.env.test` ve gerekiyorsa `.env.*` istisna `.env.example` ile kapsanmalı                                     |

**Statik TODO envanteri:** 3 ana üretim dosyasında R2/R3/R4/R5 TODO'ları (`schema.ts`,
`db.ts`, `app.ts`, `auth.ts`), iki boş test dosyası, eksik README. Starter'da **hazır 1
test** bulunuyor; zorunlu 10 teste ulaşmak için en az 9 yeni test gerekir; biz kalite için
daha fazlasını planlıyoruz. Bu bir **test sayısı tahmini değil, kaynakta var olan test
fonksiyonlarının sayımıdır**.

### 3.3 Görülen somut uyumluluk ve tuzaklar

1. **`.env` konusu:** `src/main.ts` sadece `Deno.env.get(...)` kullanıyor; `.env`
   dosyasını yükleyen bir import veya `--env-file` görevi mevcut değil. Varsayılan
   URL/PORT ile sağlık rotası yine başlayabilir, fakat `.env` içindeki özel değişkenlerin
   otomatik okunduğu varsayılmamalı. Week 7 slayt 17 çözüm olarak `jsr:@std/dotenv/load`
   gösteriyor; Bonus 11 ise ayrı `--env-file` görevleri tarif ediyor. Çift yükleme olmadan
   **tek yol** seçilecek.
2. **Drizzle/SQL:** `createDb()` zaten libSQL client + Drizzle döndürüyor. SQLite tablosu
   eklemek kolay; B1 migration'a geçişte önceki test DB oluşturma akışı da beraber
   değiştirilmelidir. Geçişten önce ve sonra migration testi gerekli.
3. **Test izolasyonu:** libSQL transaction nedeniyle `file::memory:` yerine geçici SQLite
   dosyası kullanılıyor (starter notu). Yeni test yardımcıları temp dosyalarını/olası pool
   bağlantılarını kapatmalı; eski `freshApp()` kullanımını kırmamalı.
4. **Frontend sözleşmesi:** UI, task oluştururken yalnız `title`, güncellerken `title` +
   `status` gönderiyor. Default `priority=medium` ve `status=todo` **server** tarafından
   verilmeli; UI'yı ek alan doldurmaya zorlamayacağız.
5. **Asıl güvenlik:** Bearer token / owner SQL koşulu, sadece UI'da filtre değil backend
   sorgularında uygulanmalı. Hatalar 404 ile veri varlığını ifşa etmemeli.
6. **Özgünlük sınırı:** R8 özgün tasarım istiyor, fakat gereksiz UI/özellik eklenmesi
   istenmiyor. Kendi isimlendirmemiz, gerçek test senaryoları, açıklanabilir hata
   mesajları ve **isteğe bağlı tek anlamlı task alanı** (örn. `estimatedMinutes`; ancak
   sözleşme bozulmadan) ile özgünlük sağlanabilir. `module` (SQL ders örneği) zorunlu
   değil; hiçbir ek alanı sırf slaytta var diye ekleme.
7. **Bonus 3 teknik açıklık:** Yönergede naive örnek “tüm task'ler + her status için
   sorgu” ve optimize `GROUP BY` isteniyor. Status sayısı sabit üç olduğu için naive sorgu
   sayısı task adediyle doğrusal büyümez; buna “klasik N+1” demek teknik olarak tam doğru
   olmaz. Gerçek sorgu sayılarını ölç; açıkça **gereksiz sorgu/taşınan veri maliyetini**
   ve klasik N+1'den farkı anlat, kanıt uydurma.
8. **Bonus 14 veri zamanı:** “30 günden uzun süredir done” için yalnız `created_at`
   yanlış; `completed_at` gerekir. Done'a geçişte set, başka duruma geçişte reset; B2
   restore ve B16 cache invalidation ile tutarlı tut.
9. **Bonus 6B + 19:** Yerel SQLite pool gerçekten SQLite dosyası kullanır; Deno Deploy'da
   kalıcı dosya değil **hosted libSQL** gerekir. `createDb` konfigürasyonuyla iki ortamı
   ayır; local pool'u production'da varmış gibi göstermeyeceğiz.
10. **Bonus 12 + 19:** Yerel `uploads/` ve Docker volume çalışsa bile Deno Deploy dosya
    persist etmez. Dağıtım koşulunda kalıcı upload desteği ayrıca doğrulanmadıkça, “tüm
    bonuslar production'da çalışıyor” denmemeli.
11. **B13 WebSocket:** UI'nın kodunda `WebSocket` istemcisi yok; verilen arayüzü
    geliştirme zorunluluğu bulunmuyor. Bonusun iki tab gösterimi için ufak test istemcisi
    veya minimal demo sayfası planlanabilir; görev arayüzünü yeniden tasarlamaya gerek
    yok.
12. **Deno sürümü:** Yönergenin Docker örneği `denoland/deno:2.6.3`, starter ise genel
    Deno 2 istiyor. Ortamda Deno yok; sürüm uyumluluğunu gerçek kullanıcı ortamında
    `deno --version` ile teyit et.

### 3.4 Mimari incelemenin sonucu

- **Korunacak mevcut sözleşmeler:** `createApp(db)` çağrısı, `createDb(url)` ve geçici
  dosyalı `freshApp()`, route path'leri ve UI'nın kullandığı JSON yanıtları.
- **Doğru modül sınırları:** `src/app.ts` yalnız route wiring; `src/db.ts`
  driver/migration; `src/auth.ts` token hashing/auth; `src/schema.ts` tablolar. Bonusların
  büyümesiyle **gerektiğinde** `validation.ts`, `errors.ts`, `tasks.ts`, `config.ts`,
  `pool.ts`, `purge.ts` ekle. Büyük servis framework'ü/ikinci API/microservice ekleme.
- **Önemli tasarım değişikliği:** Bonusların ihtiyaç duyduğu seçenekli servisleri
  `createApp(db, options?)` biçiminde **geriye uyumlu** eklemeyi değerlendireceğiz; testte
  gerçek disk, WebSocket, cron ve KV bağımlılığı zorunlu olmayacak.
- **Şimdiki sınır:** Tasarım önerileri doğrulandı ama **uygulanmadı**. Bütün R1–R8, B1–B20
  tamamlanma kutuları kod ve çalışma kanıtı gelene kadar boş kalır.

---

## 4. Önerilen mimari (starter dosyalarıyla karşılaştırıldı; yalnız ilk R2 parçası kodlandı)

### 4.1 Katmanlar ve sorumluluklar

```text
HTTP / curl / (verilen UI)
          │
          ▼
Hono App (createApp) ── request-id + access log + global error handling
          │
          ├── public: /health, /healthz, /readyz, /auth/*, /openapi.json, /docs
          │
          ├── protected: /api/* → Authentication → (gerekli yerde RBAC)
          │          │
          │          ├── Request Zod validation
          │          ├── Task routes / summary / admin / attachments
          │          └── Task service → owner-scoped Drizzle queries
          │
          └── authenticated upgrade: /ws
                                │
                          DB access boundary
                                │
             SQLite/libSQL + Drizzle + migrations
                 │                    │
          local/test file          hosted libSQL (deploy)
                 │
         optional SQLite pool (Bonus 6B)

Deno KV: task-detail cache (key=userId,taskId; TTL/invalidation)
Deno.cron: purgeOldDone(db, days) plain testable function
Filesystem: attachment storage (local/Docker); deployment uyumluluğu ayrıca test edilir
```

**Temel ilke:** `createApp(db, options?)` testte dışarıdan DB ve opsiyonel servis
alabilsin. Üretimde `main.ts` yalnızca config, DB, job ve sunucuyu birleştirsin; asıl iş
mantığı route fonksiyonlarının içinde birbirine dolaşmasın. _Ancak starter'ın API'sini
kıracak soyutlama yapılmayacak._

### 4.2 Önerilen klasörler — yalnızca gerekli oldukça ekle

```text
assignment5/
├── deno.json                      # starter task/importları korunur
├── deno.lock                      # varsa sürüm kilidi; Git'e eklenir
├── .env.example                   # yalnızca boş/güvenli örnek
├── .gitignore
├── README.md                      # hocanın teslime istediği belge
├── src/
│   ├── main.ts                    # starter
│   ├── app.ts                     # starter; Hono wiring
│   ├── db.ts                      # starter; DB client + migration bootstrap
│   ├── schema.ts                  # starter; users/tasks/opsiyonel kolonlar
│   ├── auth.ts                    # starter; sessions / JWT geçişi
│   ├── config.ts                  # B11 (onay sonrası)
│   ├── validation.ts              # Zod şemaları, tek doğruluk kaynağı (öneri)
│   ├── errors.ts                  # JSON hata formatlayıcı (öneri)
│   ├── tasks.ts                   # task sorguları / servis (öneri)
│   ├── pool.ts                    # B6B generic Pool<T> (seçilirse)
│   ├── purge.ts                   # B14: test edilebilir job
│   └── ...                        # diğer küçük modüller sadece ihtiyaç varsa
├── tests/
│   ├── helpers.ts                 # starter; freshApp
│   ├── health_test.ts             # starter
│   ├── auth_test.ts               # R3
│   ├── tasks_test.ts              # R4–R6
│   └── *_test.ts                  # yalnızca ilgili bonusun testleri
├── drizzle/                      # B1 migration dosyaları, Git'e dahil
├── scripts/seed.ts               # B5
├── .github/workflows/ci.yml      # B18 (GitHub ise)
├── Dockerfile                     # B17
├── .dockerignore                  # B17
├── ui/                            # verilen; değiştirmek zorunlu değil
└── docs/                          # yalnızca gerçekten üretilen ölçüm/kanıtlar gerekirse
```

**Dikkat:** Bu ağaç **mevcut starter'ın gerçek hali değildir**. Hoca tüm kodu `app.ts`
içine koymayı yasaklamıyor; dosya bölme yalnızca karmaşıklığı azaltıyorsa yapılacak. Aşırı
dosyalama/microservice/dependency injection framework yok.

### 4.3 Tablo tasarımı ve erken kararlar

- `users`: starter'ın mevcut kolonları ve kısıtları korunur. Gerekirse B9 için
  `role: user|admin DEFAULT user` eklenir.
- `tasks`: zorunlu `id, userId, title, status, priority, createdAt`; B2 için
  `deletedAt NULL`; B12 için `attachment NULL`; B1 ikinci migration örneği için **isteğe
  bağlı** `dueDate NULL`. B14 için _tamamlanma tarihi_ ihtiyacını ayrıca çöz: mevcut
  `createdAt` ile bitirilme zamanı karıştırılmaz; `completedAt NULL` ancak gereksinim
  gerçekten bunu gerektiriyorsa eklenir (yönerge “done more than 30 days ago” diyor).
- `sessions`: R3 için mevcut starter şemasıyla çalıştırılacak; B7 JWT ile **yerine geçme**
  sonrası kullanılmaması/çıkarılması README'de açıkça anlatılacak. JWT'ye geçişten önceki
  passing session testleri kaydedilecek.
- Tabloların kanonik şeması `schema.ts`; B1 tamamlanınca migration SQL dosyaları onunla
  oluşturulacak; eski hand-written SQL ile çifte migration çalıştırılmayacak.
- B4 index önerisi `user_id,status` ve B2 aktif kayıtlara ilişkin predicate'ler gerçek
  sorgu planlarıyla test edilecek; indeks körlemesine eklenmez.
- Unique email ve FK davranışı veritabanında doğrulanacak; seed script idempotent, B9 demo
  admin kullanıcı kontrollü.

### 4.4 Hata, güvenlik ve doğrulama sözleşmesi

- Hata helper'ı hata koduna karşılık JSON `error` üretir; validation için `issues`; B10
  için `requestId`.
- `401`: login başarısız / token eksik-geçersiz; `403`: B9 normal kullanıcı admin
  endpoint'ine eriştiğinde; `404`: task yok **veya başkasına ait**; `409`: email
  çakışıyor; `429`: B15, `Retry-After`; `413/415`: B12.
- Her kimliği doğrulanmamış hata dahil ortak JSON biçimi; WebSocket upgrade
  başarısızlığında da mümkünse aynı hata şekli. `app.onError` ayrıntıyı loglar, dışa
  güvenli mesaj verir.
- Kullanıcı sahipliğini sadece servis girişinde varsayma: her SQL task sorgusunda kapsamı
  uygula. B16 cache key `["task",userId,id]`, B13 userId başına socket listesi.
- Şifre düz metin yazılmayacak/loglanmayacak/geri dönmeyecek; login email enumeration
  olmasın. Register atomik B2 transaction ile yapılırken `tx` kullan.
- Zod şemaları **R5 ve B8 OpenAPI için tek kaynak** olmalı; Swagger dokümanı gerçek
  validasyonla ayrışmamalı.
- Config B11: startup'ta tek Zod doğrulaması; production `JWT_SECRET` zayıf/default değil;
  sadece JWT kullanılırsa gerekli olacak değişkenin zorunluluğunu doğru yönet.
- B13 token WebSocket URL query'de ise URL/query string veya token loglamama; tercihen
  kısa ömürlü token ve HTTPS/WSS; yönergenin biçimine sadık kal.

---

## 5. Bonus bağımlılıkları ve çatışma yönetimi (kritik)

| Konu                                                | Olası çakışma                                                      | Baştan önlem / karar kapısı                                                                                                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B1 migrations ↔ R2 SQL**                          | R2 el yazısı SQL, B1 bunları değiştirmeyi ister                    | İlk olarak schema ve starter SQL ile R2 doğrula; sonra B1 migration üret, başlangıç akışını **tek yöntem** ile yönet. Geçiş testi + ikinci migration gerekir.              |
| **B2 soft delete ↔ R4 delete**                      | DELETE fiziksel silme yerine işaretleme olur                       | Dış yanıt hâlâ `{ok:true}`; GET/list/update başka kullanıcının ve soft-deleted task'i göstermez; `restore` ayrı auth route.                                                |
| **B2 welcome task ↔ R6/B5 tests**                   | Her kayıt yeni task oluşturur; boş liste/pagination testleri şaşar | Test beklentisini bilinçli değiştir: yeni kullanıcıya welcome task; pagination için kayıtları ve beklenen total'ı buna göre kur. Öncesi/sonrası kanıtı.                    |
| **B2 soft delete ↔ B14 purge**                      | “delete” ve “done >30 gün” farklı anlam taşır                      | B14 için fiziksel purge ile soft delete arasındaki retention kararını **ayrı** belgeleyip test et; `completedAt` ölçütünü netleştir.                                       |
| **B6B SQLite pool ↔ B1 migrations/B2 transactions** | Paralel client, kilit ve migration race                            | Migration'ı **tek startup adımı** yap; transaction başladığı bağlantıda sonlanmalı; WAL + busy_timeout ve 20 eşzamanlı iş testi.                                           |
| **B6B local SQLite ↔ B19 hosted libSQL**            | Deno Deploy kalıcı yerel disk sunmaz                               | Yerelde SQLite pool; production'da uzaktaki libSQL (B19) için **uygun adapter**. B6B'nin yerel kullanım kanıtı korunur; deploy yığınına zorla SQLite file pool uygulanmaz. |
| **B7 JWT ↔ R3 sessions**                            | JWT, session table lookup'ı kaldırır                               | Session'ı önce gerçek testle çalıştır; B7'de auth token üretim/doğrulamayı değiştir, R3 sözleşmesini koru; README karşılaştırması ve 3 güvenlik testi.                     |
| **B7 JWT ↔ B9/B13**                                 | Role claim'i, WebSocket token doğrulaması                          | Bir ortak token verify fonksiyonu kullan, ancak admin role değişiklikleri/de-auth semantiğini açıkla; yalnızca signed role'a sonsuz güvenme.                               |
| **B8 OpenAPI ↔ app.ts Hono**                        | `OpenAPIHono` dönüşümü mevcut route tiplerini etkiler              | Şemalar ayrıştırıldıktan ve mevcut API testleri yeşilken dönüştür; 8 ana route + bonus route ve hata kodları birlikte belgelenir.                                          |
| **B10 logs ↔ B13 WebSocket query**                  | `?token=` loglara sızabilir                                        | Sadece `c.req.path` logla, search string/header/body loglama; gizli alanlara karşı manuel + otomatik kontrol.                                                              |
| **B12 uploads ↔ B17 Docker/B19 deploy**             | Yerel disk Docker volume ile kalır ama Deno Deploy kalıcı değildir | Local/Docker dosya sistemi için kanıt sağla; deployda dosya kalıcılığını garanti edemiyorsak bunu açıklayıp desteklenen stratejiyi belgele; gerçek olmayan vaat verme.     |
| **B14 cron ↔ B19 deploy**                           | Cron'un hosting'de çalışma koşulları farklı olabilir               | Job ayrı saf fonksiyon + test; prod tetikleyicisini hedef platformda doğrula, varsayma.                                                                                    |
| **B16 KV cache ↔ tests/deploy**                     | KV izinleri/başlatma, yanlış kullanıcı key'i, stale veri           | KV servisini uygulama başlatılırken bir kez aç; testte izole KV. POST/PUT/DELETE/restore/attachment/purge ile invalidation planını kapsa.                                  |
| **B18 CI ↔ tüm bonuslar**                           | CI harici servis/secret/cron bağımlılığından kırılır               | Offline/yerel izole testleri CI'ın zorunlu yolu; Deploy/Docker için ayrı aşama / koşullu test.                                                                             |

**Öncelik ilkesi:** Bonusların erken **tasarımını** yapıyoruz; hepsini bir anda
eklemiyoruz. Her dikey dilim bitince fonksiyonel test + regresyon zorunlu. Bazı bonuslar
bir bağımlılığa göre daha sonra kodlanabilir; bu “sonradan düşünülmüş” demek değildir.

---

## 6. Uygulama sırası: tüm bonusları içeren bağımlılık odaklı iş akışı

> Aşağıdaki iş kartlarının durumu başlangıçta **⬜ Yapılmadı**. Kod/komut çalıştırılmadan
> ✅ yazılmayacak.

### Faz 0 — kaynak, sürüm, Git ve sağlam başlangıç

- [x] **F00.1** `starter.zip`, resmî CATS HTML ve ilgili slaytları incele; dosya
      envanteri, TODO, sürüm listesi. **21.11.2026, statik kaynak incelemesi tamamlandı;
      sonuç Bölüm 3.**
- [x] **F00.2** ✅ Windows Deno 2.9.7, `fmt --check`, `lint`, `check`, `test` (3 passed /
      0 failed), sunucu ve `/health` doğru çıktı. R1 kalite kapısı geçti; sonraki kod
      değişikliklerinde tekrar test edilecek.
- [x] **F00.3** ✅ GitHub `main` üzerinde iki gerçek commit `48b286f`, `26b1036`
      doğrulandı. `.env` ve `tasks.db` staging listesinde yoktu. **B20 için erişim/teslim
      ve daha fazla anlamlı commit henüz tamamlanmadı.**
- [ ] **F00.4** 🟡 `README.md` iskeleti yazıldı; gerçek isim/numara, çıktılar ve
      açıklamalar eksik. İçerik: ad/numara, sistem gereksinimleri, tasarım, route,
      `My own log`, bonus başlıkları/kanıt alanları. Boş/gelecek işler başarı gibi
      gösterilmeyecek. **R8**.
- [x] **F00.5** ✅ GitHub Actions CI #1 (run 44916360728) ve CI #2 (run 44924744044)
      21.11.2026 `success`: format, lint, type-check, test. Yeni commitlerde CI tekrar
      doğrulanacak.
- [ ] **F00.6** İleride migration/DB yolu, config, token, upload, KV, cron, deploy
      kullanım senaryoları için ortam tablosunu belge. **B1/B6/B7/B11/B12/B14/B16/B17/B19
      tasarımı**.

### Faz 1 — veri modeli ve migration temeli

- [x] **F01.1** ✅ Starter users/session korunarak R2 `tasks` Drizzle+SQL eklendi; SQLite
      bağımsız kontrolü ve 2 Windows DB testi geçti. B1 geçişiyle R2 regresyonu yeniden
      yapılacak.
- [x] **F01.2** ✅ `tests/db_test.ts` içindeki iki Deno DB testi Windows üzerinde geçti;
      health ile toplam 3 test.
- [x] **F01.3** ✅ B1 `0000` ve `0001` Drizzle Kit ile üretildi ve GitHub'a gönderildi;
      `0001` ALTER TABLE ile `deleted_at` sütununu ekliyor. `src/db.ts` Drizzle migrator
      kullanıyor. Windows 4/4 test, `0000→0001` veri koruma/idempotence testi, GitHub
      Actions CI #2 success:
      https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44924744044. **B1 teknik
      kanıt tamam; README'nin güncellenmesi teslim gereği.**
- [ ] **F01.4** 🟡 B2 için nullable `deletedAt` gerçekten şemada ve `0001` migration'da
      mevcut. Silme, restore, kayıt transaction ve rollback testleri henüz yazılmadı.
- [ ] **F01.5** **B9** `role` default user ve **B12** attachment alanı ile **B14**
      tamamlanma tarihi ihtiyacının schema değişikliklerini migration'larla planla. Her
      alan yalnızca gerçekten implement edildiğinde eklenebilir.
- [ ] **F01.6** **B4** `user_id, status` index'inin migration yerini ayarla; EXPLAIN
      kanıtı ölçüm fazında.

### Faz 2 — Auth, tek hata sözleşmesi, güvenlik

- [ ] **F02.1** Credential ve Task Zod schema + error helper; malformed JSON / validation
      issues / unknown route güvenli. **R5**.
- [ ] **F02.2** Register: bcrypt, duplicate 409, 201 id/email, hiçbir yerde hash/plain
      password yok. **R3**.
- [ ] **F02.3** Login: session token, yanlış email/parola aynı 401, expiry davranışı;
      **R3**.
- [ ] **F02.4** `/api/*` auth middleware, token okunması, userId set, missing/invalid 401.
      **R3**.
- [ ] **F02.5** **B2** atomic register + welcome task, rollback testi. Buradan sonra veri
      seti/test expectation'ları yeni default'a göre düzenlenir.
- [ ] **F02.6** **B15** login başına email + 60 sn içinde 5 hata → altıncı 429
      `Retry-After`; başarıda reset, test için kontrollü clock.
- [ ] **F02.7** **B7** JWT geçişi: sign/verify, 1h expiry, secret,
      tamper/expired/wrong-secret 401, session↔JWT README karşılaştırması (korunan
      endpoint sözleşmesi değişmemeli).
- [ ] **F02.8** **B9** role auth ve admin-only `/api/admin/users`; 401/403/200 testleri.
- [ ] **F02.9** **B10** request-id, JSON access log, normal ve exception yanıtlarında
      header/error id, sızıntı testi.
- [ ] **F02.10** **B11** Zod config, `/healthz`, `/readyz`, yanlış config startup ret;
      prod secret kontrolü.

### Faz 3 — API işlemleri, pagination, cache, real-time

- [ ] **F03.1** POST/GET id/PUT/DELETE: auth+owner+Zod ve beklenen status/JSON; aynı
      kullanıcı kendi görevini yönetir. **R4**.
- [ ] **F03.2** **B2** DELETE yerine soft delete, yalnızca silinmiş task'e restore,
      liste/detail gizleme; testler.
- [ ] **F03.3** GET list: page/limit/status filtre, total; tutarlı sıralama (örn. `id`
      artan) ile pagination deterministik, bad query 400. **R6**.
- [ ] **F03.4** **B3** `/api/me/summary`: naive ve GROUP BY; query logundan sayı/SQL ve
      summary testi.
- [ ] **F03.5** **B16** Deno KV 60sn task cache, userId içeren key, write/restore/purge
      invalidation, cache hit/miss test.
- [ ] **F03.6** **B12** attachment POST/GET: File, max 1MB, PNG/JPEG, UUID isim, user
      ownership, binary test, `uploads/` dışla.
- [ ] **F03.7** **B13** `/ws?token=...`, auth upgrade öncesi; userId socket grupları;
      create/update/delete event yalnızca ilgili kullanıcıya. İki tab gösterimi.
- [ ] **F03.8** **B8** aynı Zod schema'dan OpenAPIHono + `/openapi.json` + docs + Bearer
      security + başarısız yanıtlar; gerçek test.

### Faz 4 — SQL, job, veri ve eşzamanlılık

- [ ] **F04.1** **B5** 2 demo user + ~20 tasks seed, duplicate çalıştırınca
      güvenli/idempotent, prod'da kesin ret.
- [ ] **F04.2** **B4** ~20.000 task / 20 user ile indeks öncesi-sonrası EXPLAIN plan ve
      süre ölç; sonuçları gerçekte kaydet.
- [ ] **F04.3** **B6B tercih**: genel `Pool<T>` class, 3 connection / 20 concurrent job
      testi, WAL, busy_timeout, `finally` release, API DB boundary ile bütünleştir,
      transaction ve migration regresyon. **Alternatif:** B6A Postgres 5+ puan; seçimi
      starter ve süre sonrasında kayıt altına al.
- [ ] **F04.4** **B14** `purgeOldDone(db,30)`: tamamlanma zamanı esaslı, yeniden
      çalıştırılabilir, eski/new test, cron 03:00 log; soft delete ve cache invalidation
      semantiği net.

### Faz 5 — teslimat altyapısı ve yayına alma

- [ ] **F05.1** **B17** Dockerfile, `.dockerignore`, non-root, izin flag açıklaması, DB
      volume; restart sonrası 409 kanıtı.
- [ ] **F05.2** **B19** Deno Deploy hesabı/uygulama/hosted libSQL URL+authToken, gerçek
      production route çalıştırma. KV, cron, WebSocket, upload ve SQLite pool'un
      platformla uyumunu ayrı doğrula; unsupported özellik varsa açıkça belirt.
- [ ] **F05.3** **B18** CI green + kasıtlı red + fix/green linkleri, repo secrets
      sızıntısı kontrolü.
- [ ] **F05.4** **B20** 5+ anlamlı commit, repo linki ve hocaya verilen erişim.
- [ ] **F05.5** README her route için gerçek `curl`, her iddia edilen bonus için istenen
      çıktılar, min 5 gerçek My own log girdisi; istek ve response'larda hassas verileri
      maskele.
- [ ] **F05.6** Çıplak klon/temiz Deno ortamında `deno task dev`, `test`, `check`,
      `fmt --check`, `lint`; kapanış denetimi.
- [ ] **F05.7** `assignment5/` ZIP; `node_modules`, `.env`, `.db`, `uploads/` yok;
      source/tests/readme/claimed bonus dosyaları var; CATS'a 30 Kasım 23:55'ten önce
      yükle.

**Kaynakta hocanın verdiği sıra:** Adım 1 starter, 2 tasks DB, 3 register, 4 login, 5 auth
middleware, 6 task routes, 7 validation+errors, 8 pagination, 9 tests, 10 README. Burada
**R5 ve test iskeletleri bilerek daha erken** ele alınıyor; çünkü tekrar yazmayı azaltır.
Zorunlu sonuç değişmiyor. Detaylı orijinal adımlar Ek A'da aynen duruyor.

---

## 7. 20 bonusun eksiksiz gereksinim ve kanıt matrisi

> Bonus kabulü yalnızca işin çalışması değil: README'de tam `Bonus N: Title` başlığı +
> hocanın istediği _gerçek kanıt_ + test/doğrulamadır. Bütün durumlar başlangıçta ⬜.
> Aşağıdaki puanlar yönergedeki **potansiyel** puandır.

| #        | Bonus / puan                               | Yapılacak minimum iş                                                                                                                        | Kanıt / teslim                                                                          | Bağımlılık             | Durum                                                       |
| -------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------- |
| **B01**  | Drizzle Kit migrations / **5+**            | `deno.json` drizzle-kit import, drizzle config/tasks; generated migrations; SQL `migrate()` yerine Drizzle migrator                         | **İki migration** (ikincisi ALTER gibi), README değişiklik öyküsü, Git'te `drizzle/`    | R2, DB bootstrap       | ✅ Kod+test+CI; README yaması uygulanmalı                   |
| **B02**  | Soft delete, restore, transaction / **5+** | `deletedAt`, DELETE işaretler, list/detail exclude; `/api/tasks/:id/restore`; register + welcome task tek tx                                | delete-hide-restore testleri + **rollback** testi                                       | R2–R4, B1              | 🟡 Kodlandı; Windows+CI testi bekleniyor                    |
| **B03**  | Joins & N+1 / **5+**                       | `/api/me/summary` status count; önce naive çoklu sorgu, sonra GROUP BY tek query                                                            | query sayıları, gerçek SQL logları, summary testi, büyüme açıklaması                    | R4, B2 filter          | ⬜                                                          |
| **B04**  | Indexes & EXPLAIN / **5+**                 | 20 user / ~20.000 task; `user_id,status` sorgusuna indeks; önce/sonra EXPLAIN ve süre                                                       | `SCAN`→`SEARCH ... USING INDEX` gerçek plan ve timing, index maliyeti                   | R2, B1/B5              | ⬜                                                          |
| **B05**  | Seed data / **5+**                         | `scripts/seed.ts`, 2 demo user/~20 tasks; idempotent, prod refusal                                                                          | iki kez çalıştırma, README demo login adımı                                             | R2/R3                  | ⬜                                                          |
| **B06A** | Postgres pool / **5+**                     | Docker/kurulu Pg; `npm:pg`, pgTable, `Pool`, DATABASE_URL driver selection; tests SQLite                                                    | Postgres curl + SQLite tests                                                            | veri katmanı değişimi  | ⬜ _alternatif_                                             |
| **B06B** | **Kendi SQLite pool'umuz / 10+ (2 bonus)** | generic Pool<T>, FIFO/waiters, always release, N libSQL clients WAL/busy_timeout; route borrow                                              | **3 pooled/20 concurrent test**, max in-flight=3, README pool rationale ve SQLite vs Pg | B1/B2, DB bootstrap    | ⬜ _önerilen_                                               |
| **B07**  | JWT instead of sessions / **5+**           | `jose`, `JWT_SECRET`, sign/verify 1 saat; middleware JWT kullanır                                                                           | tamper, expired, different secret 401 testleri; JWT/session artı-eksi                   | R3                     | 🟡 Kodlandı; Windows+CI testi bekleniyor                    |
| **B08**  | OpenAPI & docs / **5+**                    | `@hono/zod-openapi`, same Zod schema, `/openapi.json`, Swagger, Bearer scheme, error responses                                              | tüm route'lar JSON'da; docs UI login/authorize/test                                     | R5 + routes            | ⬜                                                          |
| **B09**  | RBAC / **5+**                              | `users.role` user/admin, role-aware auth, `requireRole`, `/api/admin/users`                                                                 | 401/403/200 testleri, admin provision, 401 vs 403 açıklaması                            | B1, R3, B7             | ⬜                                                          |
| **B10**  | Logging & request IDs / **5+**             | request id, `x-request-id`, 1 JSON log/request `{method,path,status,ms,requestId}`, errors id                                               | gerçek log kesiti, header testi, no password/token log                                  | R5                     | 🟡 Kodlandı; Windows+CI testi bekleniyor                    |
| **B11**  | Health/readiness/config / **5+**           | `/healthz`, `/readyz` DB `SELECT 1` / 503; Zod `PORT`, `DATABASE_URL`, `JWT_SECRET`, `APP_ENV`; `.env.production`/`.env.test` **sır hariç** | route testleri, invalid config fail testi; env task'leri                                | R1, B7                 | 🟡 Kodlandı; Windows+CI testi bekleniyor                    |
| **B12**  | File upload / **5+**                       | task attachment, POST multipart+GET bytes; only owner, UUID file; PNG/JPEG, ≤1MB                                                            | başarılı roundtrip + missing file 400 / too big 413 / type 415 testleri                 | R4, B1/B2              | ⬜                                                          |
| **B13**  | WebSocket / **5+**                         | `/ws?token=...`, auth before upgrade, userId→socket set; task change event same user only                                                   | bad token 401 test ve **iki tab canlı demo** / açıklama                                 | R3/R4, B7              | ⬜                                                          |
| **B14**  | Deno.cron / **5+**                         | `purgeOldDone` eski done (>30 gün), cron `0 3 * * *`, idempotence, removed count                                                            | old/new + twice tests, kısa süre `* * * * *` gerçek log                                 | R4, B2, B16            | ⬜                                                          |
| **B15**  | Rate limiting / **5+**                     | 5 wrong login/email/minute, 6. giriş 429 + Retry-After; success resets; expiry                                                              | rate limit testi, multi-server/many emails sınırlaması                                  | R3                     | 🟡 Kodlandı; Windows+CI testi bekleniyor                    |
| **B16**  | Deno KV cache / **5+**                     | 60sn cache GET task:id, key userId+id, mutation invalidation, `--unstable-kv`                                                               | hit / invalidation / user key testleri, DB read sayısı                                  | R4, B2                 | ⬜                                                          |
| **B17**  | Docker / **5+**                            | Deno image, permissions, non-root, DB `/data` volume, `.dockerignore`                                                                       | build/run curl; restart sonrası duplicate email 409, image boyutu ve flag açıklaması    | R1–R4, B1              | ⬜                                                          |
| **B18**  | CI / **5+**                                | GitHub Actions / GitLab pipeline on push: fmt/lint/check/test                                                                               | **yeşil + kasıtlı kırmızı** CI run URL'leri                                             | Git/B20, tests         | 🟢 CI #1 ve #2 GitHub başarıyla geçti; yeni kod CI bekliyor |
| **B19**  | Deploy / **5+**                            | Deno Deploy hosted libSQL (Turso vb.), URL + auth token env; public API                                                                     | public `/health`, public register/login curl ve gerçek çıktı, deploy günlüğü            | R3/R4, config, secrets | ⬜                                                          |
| **B20**  | Git repository / **5+**                    | GitHub/GitLab, secure `.gitignore`, **5+ anlamlı commit**, hocaya erişim, clone sonrası Deno test                                           | repo URL, geçmiş, README linki                                                          | Faz 0'dan başlar       | ⬜                                                          |

**Bonus 6 seçimi:** İkisini birden gerekmiyorsa yapmayacağız; yönerge A _veya_ B seçimi
diyor. Varsayılan mimari hedef **6B** (yüksek getirili ama eşzamanlılık riski var).
Yapılabilirlik, starter libSQL kullanımı ve süre doğrulamasıyla kesinleştirilecek. Bonus
6B'nin Deno Deploy'daki hosted libSQL'a aynı pool'u zorla uygulamak hatalı olabilir.

**Her bonusun README başlığı ve delil listesi** bu tabloda, yönerge içindeki kod parçaları
ve adım adım açıklaması ise Ek A'da var. Ek A silinmeyecek.

---

## 8. Test stratejisi (minimum 10 yerine kapsam odaklı)

### Zorunlu test matrisi

- [ ] `T01` health 200 `{ok:true}`.
- [ ] `T02` register success 201, password hash yanıt içinde yok ve DB'de hash.
- [ ] `T03` duplicate email 409.
- [ ] `T04` register bad email/password 400 + issues.
- [ ] `T05` login success 200 token.
- [ ] `T06` wrong password 401; wrong email **aynı** mesaj.
- [ ] `T07` protected no token 401, invalid token 401; common error shape.
- [ ] `T08` own task create 201, default status/priority/createdAt.
- [ ] `T09` own task GET 200.
- [ ] `T10` own task PUT 200 and changed DB row.
- [ ] `T11` own task DELETE 200 `{ok:true}`, ardından 404.
- [ ] `T12` **başka kullanıcı** GET/PUT/DELETE → **404**.
- [ ] `T13` bad task body / invalid status → 400 issues.
- [ ] `T14` list page2 limit2 / 3 task, deterministic order and total3 (_B2 welcome task
      eklendiyse test düzeni izole edilir_).
- [ ] `T15` filter status + total matching; page/limit invalid query 400; max100 boundary.
- [ ] `T16` unknown route 404 consistent error; malformed JSON 400 not 500.
- [ ] `T17` SQL injection-like input literal tutulur; kullanıcı başkasının verisini
      göremez.
- [ ] `T18` tests are isolated temporary file DB; test sırası bağımlılığı yok.

### Bonus test ve ölçüm matrisi

- [ ] `BT01` migration fresh db + ikinci migration sonrası mevcut veri korunuyor.
- [ ] `BT02` soft delete / restore; register transaction rollback.
- [ ] `BT03` summary counts with several statuses and correct owner.
- [ ] `BT04` index before/after real EXPLAIN and benchmark kayıtları (unit test değil,
      raporlu ölçüm).
- [ ] `BT05` seed twice no duplication, prod refusal.
- [ ] `BT06` pool 3 slots, 20 parallel jobs, max=3, all finish, exceptions release.
- [ ] `BT07` JWT manipulated/expired/another-key invalid 401.
- [ ] `BT08` OpenAPI paths + authenticated docs behavior.
- [ ] `BT09` admin no token 401, user 403, admin 200.
- [ ] `BT10` x-request-id, error requestId, log no secrets.
- [ ] `BT11` readiness healthy/unhealthy, config invalid throws.
- [ ] `BT12` attachment success, ownership, 400/413/415 cases.
- [ ] `BT13` bad WS token 401 + two tab demonstration user separation.
- [ ] `BT14` old completed deletion + recent retention + idempotence.
- [ ] `BT15` 5 failure threshold/429/Retry-After/success reset/window expiry.
- [ ] `BT16` cache hit, stale invalidation, two-user isolation.
- [ ] `BT17` Docker restart/volume real evidence.
- [ ] `BT18` CI red and green evidence.
- [ ] `BT19` public live API smoke.
- [ ] `BT20` 5+ commits, clone/test.

**Test ilkeleri:** `freshApp()` her test için ayrı temp **dosya** DB; ortak mutable state
(login failure map, cache, pool, WebSocket registry) testler arasında taşınmaz. Hataları
bilerek tetiklemek güvenlik/başarı senaryolarıyla aynı önemdedir. Bonus 2 welcome task ve
Bonus 7 JWT geçişinde test beklentileri bilinçli güncellenmeli.

---

## 9. README / gerçek kanıt şablonu

README'de şu iskelet doldurulacak (**bu takip dosyası teslim README'sinin yerini
tutmaz**):

1. `Full Name — Student Number` (gerçek bilgi, şimdilik placeholder).
2. Başlık, amaç, teknoloji yığını, nasıl kurulur (`deno task dev`, `test`, `check`, `fmt`,
   `lint`), gerekli Deno izinleri.
3. Tasarım kararları (users/tasks ve opsiyonel alanlar, 404 ownership, session/JWT,
   migration, validation, cache, soft-delete/purge, deploy adaptörü).
4. Endpoint tablosu (8 zorunlu + **gerçekten uygulanmış** bonus endpoint'leri).
5. Her route için **gerçekten çalıştırılmış `curl` komutu** ve sakıncasız şekilde
   maskelemiş gerçek response. Örnek çıktıları gerçek sayma.
6. `My own log`: **en az 5 gerçek olay**;
   `date | exact error | root cause | fix | validation | commit`.
7. Bonus bölümleri: `Bonus 1: Migrations with Drizzle Kit` ... `Bonus 20: Git repository`
   **sadece uygulanıp doğrulanan bonuslar için hak iddiası**, her bölümde yönergenin
   istediği deney/kanıt.
8. Git repo + CI green/red linkleri, Docker komutları, deploy URL, ölçüm ve canlı demo
   açıklaması (uygulanmışsa).
9. Kısıtlar, trade-off'lar (JWT revocation, SQLite pool yararı, rate limit map
   multi-server kısıtı, production upload persistence gibi).

### My own log — 1 gerçek olay kaydedildi (kalan 4+ bekliyor)

| # | Tarih | Gerçek hata / beklenmeyen durum | Neden | Değişiklik ve doğrulama | Commit |
| - | ----- | ------------------------------- | ----- | ----------------------- | ------ |
| 1 | —     | **Henüz olay yok**              | —     | —                       | —      |
| 2 | —     | —                               | —     | —                       | —      |
| 3 | —     | —                               | —     | —                       | —      |
| 4 | —     | —                               | —     | —                       | —      |
| 5 | —     | —                               | —     | —                       | —      |

### Gerçek çalışma kanıtları — Windows başlangıç çıktısı alındı (21.11.2026)

| Kontrol                        | Son sonuç                                                          | Tarih / çıktı konumu                       |
| ------------------------------ | ------------------------------------------------------------------ | ------------------------------------------ |
| `deno --version`               | ✅ Deno 2.9.7                                                      | Windows PowerShell 21.11.2026              |
| `deno task dev` + `/health`    | ✅ Dinleniyor localhost:8000, `{"ok":true}`                        | Windows PowerShell + tarayıcı 21.11.2026   |
| `deno task test` / test sayısı | ✅ 3 passed, 0 failed; auth/tasks 0 test                           | Windows PowerShell, 21.11.2026 ikinci koşu |
| `deno task check`              | ✅ Başarılı                                                        | Windows PowerShell, 21.11.2026 ikinci koşu |
| `deno fmt --check`             | ✅ 20 dosya kontrol edildi                                         | Windows PowerShell, 21.11.2026 ikinci koşu |
| `deno lint`                    | ✅ 13 dosya kontrol edildi, 0 hata                                 | Windows PowerShell, 21.11.2026 ikinci koşu |
| Migration 1 ve 2               | ⬜ 0/2 — v0.5 yalnız Drizzle Kit config ve task tanımlarını içerir | Windows CLI çalıştırması bekleniyor        |
| CI green / red                 | ⬜ Henüz yok                                                       | —                                          |
| Docker restart                 | ⬜ Denenmedi                                                       | —                                          |
| Deno Deploy public endpoint    | ⬜ Yayına alınmadı                                                 | —                                          |
| Git commit sayısı              | ⬜ Repo kontrol edilmedi                                           | —                                          |
| CATS ZIP upload                | ⬜ Gönderilmedi                                                    | —                                          |

---

## 10. Karar kaydı (ADR-lite)

| ADR     | Tarih      | Karar / durum                                                                    | Gerekçe / doğrulama ihtiyacı                                                                            |
| ------- | ---------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| ADR-001 | 2026-11-21 | **Kabul:** bütün 20 bonus baştan planlanacak                                     | Başlangıç mimarisi migration, auth, storage, cache ve dağıtımı gözetmeli                                |
| ADR-002 | 2026-11-21 | **Kabul:** kaynak starter temel alınacak                                         | Hocanın açık gereksinimi; yeni scaffold yok                                                             |
| ADR-003 | 2026-11-21 | **Öneri:** SQLite pool Bonus 6B                                                  | İki bonus sayılır; ancak gerçek starter ve testten önce kesin değil                                     |
| ADR-004 | 2026-11-21 | **Öneri:** önce session test sonra JWT geçişi                                    | R3 ve B7'nin amaçlarını ayrı ayrı göstermek                                                             |
| ADR-005 | 2026-11-21 | **Öneri:** B1 migration geçişinde tek migrator                                   | Çakışan schema yöntemlerini önlemek                                                                     |
| ADR-006 | 2026-11-21 | **Bekliyor:** completedAt / purge retention semantiği                            | 30 gün **tamamlanmadan** itibaren hesaplanmalı                                                          |
| ADR-007 | 2026-11-21 | **Bekliyor:** local files + Deno Deploy kalıcılığı                               | Bonus 12 ve 19 birlikte planlanmalı                                                                     |
| ADR-008 | 2026-11-21 | **Kabul:** UI kozmetik geliştirme yok                                            | Starter UI opsiyonel/notlandırılmıyor; kapsam sapması önlensin                                          |
| ADR-009 | 2026-11-21 | **Kabul:** CATS HTML > Week 7 slayt 59 > Week 5 React lab                        | Session / min 10 test / ownership 404 resmi şartname; JWT Bonus 7                                       |
| ADR-010 | 2026-11-21 | **Kabul:** `starter(1).zip` tek kanonik başlangıç                                | Önceki `starter.zip` ile SHA-256 aynı, yeni scaffold yok                                                |
| ADR-011 | 2026-11-21 | **Kabul:** `.env` yükleme B11'de tek yöntemle netleşecek                         | Starter `main.ts` yalnız `Deno.env.get` kullanıyor; yanlış ortam varsayımı riski                        |
| ADR-012 | 2026-11-21 | **Kabul:** Starter UI davranışı değiştirilmez                                    | Kök lint’i geçmek için yalnız button `type` niteliğinin eklenmesi istisnadır (ADR-015); yeni arayüz yok |
| ADR-013 | 2026-11-21 | **Değerlendirilecek:** `estimatedMinutes` gibi **tek**, gerekçeli opsiyonel alan | Hocanın “your own design” talebini karşılayabilir; gereksiz UI/endpoint genişlemesi yok                 |
| ADR-014 | 2026-11-21 | **Bekliyor:** B6B pool + B19 remote DB adapter uygulanabilirlik testi            | SQLite pool lokal, Deno Deploy remote libSQL; ikisini tek driver sanma                                  |

| ADR-015 | 2026-11-21 | **Kabul/doğrulandı:** 6 starter UI butonunda açık `type` tanımı |
Add `submit`, işlem butonları `button`; Windows tekrar `deno lint` temiz geçti. |

**Yeni karar kaydı formatı:**
`ADR-016 | YYYY-MM-DD | Karar + alternatifler | neden | etkilediği R/B | ilgili commit/test`.

---

## 11. Riskler, teslim kapıları ve ilerleme durumları

| Risk                                        | Etki                            | Korunma yolu                                                          |
| ------------------------------------------- | ------------------------------- | --------------------------------------------------------------------- |
| Baseline koşmadan modüler refactor          | Verilen davranışı bozma         | **Envanter tamamlandı**; bundan sonraki refactor öncesi baseline test |
| Tüm bonusları tek seferde yazmak            | Son aşamada regresyon           | Faz tabanlı, her merge/commit sonrası test                            |
| Session→JWT ve B2 welcome task              | R3/R6 eski testleri kırılır     | Geçiş öncesi ve sonrası ayrı doğrulama                                |
| SQLite connection concurrency / transaction | Locked DB, yanlış migration     | B6B havuz testi, WAL/busy_timeout, tek migration runner               |
| Deno Deploy kalıcı disk yok                 | DB/upload kalıcılığı kaybolur   | Hosted libSQL, upload için uygun platform stratejisi                  |
| KV/cron flags ve CI                         | Sadece yerelde çalışan uygulama | Deno tasks/permissions/sandbox/CI eşleşmesi                           |
| Sahte curl/log/time/CI kanıtı               | Not ve akademik dürüstlük riski | Komutları gerçekten çalıştır ve çıktıları kaydet                      |
| Son güne README ve zip                      | 10+ bonusun kanıtı eksik        | README ve ilerleme logu her fazda işlenir                             |

### Güncel ilerleme özeti — 21 Kasım 2026

| Alan                           | Son durum                                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| CATS yönergesi                 | ✅ Tam kaynak metni okundu; Ek A'ya korundu                                                                |
| 100 puan zorunlu gereksinimler | ✅ Analiz edildi / 🟢 R1 kalite kapısı ve R2 DB testleri geçti; R3–R8 işlevsel gereksinimleri tamamlanmadı |
| 20 bonus gereksinimleri        | ✅ Analiz edildi / ⬜ Kodlanmadı                                                                           |
| Bonus mimari bağımlılıkları    | ✅ İlk tasarım starter kodu ile statik karşılaştırıldı; runtime doğrulaması bekliyor                       |
| Starter inceleme               | ✅ `starter(1).zip` açıldı, önceki `starter.zip` ile aynı; tüm kaynak ve TODO dosyaları okundu             |
| Slayt inceleme                 | ✅ Week 7 / SQL / DBeaver / Week 5 dosyaları incelendi; iki ayrı “Assignment 5” ayrıştırıldı               |
| Test / CI / kurulum            | 🟢 3 test, fmt, lint, check ve health Windows’ta doğrulandı; 🟡 GitHub CI henüz çalıştırılmadı             |
| README gerçek kanıt            | 🟡 İlk gerçek hata ve baseline kanıtı eklendi; R8 curl/4+ log eksiği var                                   |
| ZIP teslim                     | ⬜ Henüz hazırlanmadı                                                                                      |

### Kontrol kapıları (her kapı geçilmeden sıradaki riskli adım yok)

- **G0 — Starter baseline:** starter'ı tanı, Deno 2 test/check/fmt/lint ve sağlık route
  doğrula.
- **G1 — Temel API sağlam:** R1–R6 davranışları, R7 temel testleri, R8 iskeleti.
- **G2 — Şema/auth değişiklikleri güvenli:** migration, soft-delete/transaction, JWT, RBAC
  ve rate-limit regresyonları.
- **G3 — Gelişmiş bonuslar tutarlı:** cache, websocket, cron, uploads, pool; ownership ve
  invalidation testleri.
- **G4 — Dağıtım kanıtı:** Docker, CI, Deploy; gerçek kanıtlar, güvenli config.
- **G5 — Teslim:** README'de uygulanmış bonus başlıkları, tüm çıktılar, ZIP hijyeni ve
  CATS upload.

---

## 12. Takip güncelleme protokolü (yeni sohbette de uygulanacak)

Her yeni çalışma oturumunda sırayla:

1. **Bu MD'nin en güncel sürümünü aç.** Önceki konuşma hafızasına dayanarak tamamlandı
   sayma.
2. En son **ilerleme tablosu**, **karar kaydı**, **açık riskler**, **next actions**
   bölümünü kontrol et.
3. Gelen `starter.zip` / yeni kod / test çıktısını incele, belgenin varsayımlarını
   güncelle; kaynak değiştiyse dosya ve tarih yaz.
4. Üzerinde çalışılacak kartların durumunu `⬜`→`🟡`→`✅` (ya da `⛔` bloke) olarak
   kaydet. İş başladıysa **hangi dosya ve test** de yaz.
5. Her teknik değişimden sonra `test/check/fmt/lint` sonuçlarını ve varsa kısa gerçek logu
   işle.
6. Yeni komut, bug, çözüm, karar ve commit'i aynı dosyaya ekle. **Her oturum sonunda
   güncel MD dosyasını tekrar kullanıcıya ver.**
7. Eski gerçekleşmiş kanıtları sessizce silme; yanlışsa düzeltme notu ekle. Hiç
   gerçekleşmemiş işleri yeşil gösterme.

**Durum anahtarı:** `⬜ yapılmadı` • `🟡 üzerinde çalışılıyor` • `✅ testli tamamlandı` •
`⛔ bloke` • `↪ alternatife geçildi`.

### Bir sonraki somut adımlar

1. **TAMAMLANDI:** Starter, HTML ve Week 7 materyali dosya dosya incelendi (Bölüm 3 /
   F00.1).
2. **AKTİF:** Windows baseline alındı; **v0.4 `ui/src/App.tsx` düzeltmesinden sonra
   `deno fmt`, `deno fmt --check`, `deno lint`, `deno task check`, `deno task test` tekrar
   çalıştırılacak** (**F00.2**).
3. Git repository / `.gitignore` güvenliği, README isim-öğrenci numarası ve ilk commit
   (**F00.3–F00.4**).
4. **F00.5–F00.6:** CI başlangıcı, environment matrisi ve önemli kararların dondurulması.
5. **F01:** Orijinal R2 `tasks` + test; B1 migration geçişi ve B2/B9/B12/B14 alanlarının
   birlikte planlanması. Başarı kanıtı olmadan kutu işaretlenmeyecek.

---

## 13. Kaynak karşılaştırmasından çıkan uygulanacak sıra (ilk teknik commitler)

**Amaç:** 20 bonusu ilk günden göz önüne alırken, 30 Kasım teslimini ve 100 puanlık
şartnameyi korumak. Her satırın kanıtı bir gerçek komut, test veya commit olacak.

| Sıra | Yatay mimari kararı / dikey iş                                                                                           | Bağlı R / B                  | Geçiş koşulu                                                          |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------- | --------------------------------------------------------------------- |
| 0    | `deno --version`; starter baseline, `.gitignore`, depo, ilk CI; README taslak                                            | R1, R8, B18, B20             | 1 başlangıç testi gerçek yeşil, lint/check/fmt yeşil                  |
| 1    | SQL/Drizzle `tasks`; DB migration stratejisi; `deletedAt`, `role`, `attachment`, `completedAt` etkilerini önceden planla | R2, B1, B2, B4, B9, B12, B14 | FK + SQL default + migration iki aşama doğrulandı                     |
| 2    | Zod ve ortak error shape; session ile register/login/requireAuth; transaction+welcome; rate limiter; request-id/config   | R3, R5, B2, B10, B11, B15    | 401/409/400, rollback ve log tests geçer                              |
| 3    | JWT'ye geç; auth rol bilgisi ekle, protected admin route                                                                 | R3, B7, B9                   | JWT tamper/expiry/other-secret 401 + temel testleri tekrar yeşil      |
| 4    | Kullanıcıya özel task CRUD, soft delete/restore, pagination, summary; cache ve websocket için domain events sınırı       | R4, R6, B2, B3               | 404 isolation, 400 invalid status/page, deterministic page 2 testleri |
| 5    | Cache ve invalidation; attachment; canlı kullanıcıya özel WebSocket; OpenAPI docs                                        | R5, B8, B12, B13, B16        | KV stale test, dosya güvenlik testleri, WS 2-tab demo, docs authorize |
| 6    | Demo seed, index ölçümü, SQLite pool, done cron purge                                                                    | B4, B5, B6B, B14             | Gerçek EXPLAIN/timing, pool 3/20, purge idempotence                   |
| 7    | Docker kalıcılığı, CI kırmızı/yeşil, Deno Deploy remote DB, README gerçek kanıt/ZIP                                      | R7, R8, B17, B18, B19, B20   | Deno temiz klon, public curl, no secrets, CATS teslim                 |

**Kritik uygulama testi:** 1.2/2. fazında yazılan session testlerini JWT bonusuna geçerken
silmeyip **önceki tasarımı belgeleyen kayıt** olarak sakla; nihai çalışan testler JWT
davranışını doğrulasın. B2 welcome task nedeniyle `GET /api/tasks` boş sayfa örneğinin
**gerçek sonuç** olmadığını ve pagination fixture'ının welcome task'i içereceğini unutma.
Bonuslar biri diğerini gölgelemeden README'de ayrı ayrı kanıtlanacak.

**Kapsam dışı:** Yeni bir web sitesi, Grafana/Superset plugin'i, ikinci front-end, Node.js
server, npm install komutu, herhangi bir AI çıktı logunu gerçek test sonucu olarak
gösterme, `.env`/`.db`/`uploads` dosyalarını teslim etme, ödev dışı SQL `module` alanını
körlemesine kopyalama.

---

## 14. Aktif yürütme planı ve ilk gerçek uygulama kaydı — v0.3 (21.11.2026)

### 14.1 Çalışma ortamı ve kapsam sınırı

- **Asıl proje kaynağı:** `assignment5/` — `starter(1).zip` içindeki 24 girdinin
  tamamından türetildi. Orijinal ZIP değiştirilmedi.
- **Ana ilerleme kaydı:** Bu `ASSIGNMENT5_MASTER_PLAN.md`. Aynı içerik çalışma projesinde
  `docs/ASSIGNMENT5_MASTER_PLAN.md` olarak da tutulur. Her yeni işlem iki kopyaya
  yansıtılır.
- **Test koşulları:** Bu inceleme makinesinde `deno` bulunmuyor; ağdan Deno dağıtımı
  indirilemiyor (DNS çözümlemesi başarısız). **`deno task test`, `check`, `fmt`, `lint`,
  `dev` çalıştırılmadı**. Bu, kullanıcının Windows bilgisayarında Deno olmadığı anlamına
  gelmez.
- **Git:** Bu çalışma ortamındaki kopyada `git init -b main` yapıldı. İndirilecek temiz
  kaynak ZIP'inde `.git/` **bulunmaz**; Windows'ta ZIP açıldıktan sonra `git init -b main`
  komutuyla gerçek yerel repo başlatılmalı. Henüz commit yok; kullanıcının Git kimliğini
  taklit eden commit oluşturulmadı. Repo uzakta yayınlanmadı; Bonus 20 talep edilmez.
- **CI:** Workflow dosyası mevcut, fakat push / GitHub Actions çalıştırması olmadı; Bonus
  18 talep edilmez.
- **Özgünlük:** Aynı starter korundu; yalnız görev veri modeli için CHECK SQL constraints
  ve özgün örnek test başlıkları eklendi. Ek ürün, gereksiz sayfa, farklı runtime, Grafana
  vb. eklenmedi.

### 14.2 Sabit 7 kapı ve bu kapılardaki bonuslar

| Kapı                               | Alt işler (sıra)                                                                                                       | Zorunlu  | Bonuslar                  | Bitmiş sayılma ölçütü                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------- | ------------------------------------------------------------------------ |
| **G0 Ortam ve kalite**             | Starter kopyası → Git ignore → README → CI iskeleti → gerçek Deno baseline                                             | R1/R8    | B18, B20                  | `deno --version`, 4 kalite komutu, health çıktısı; gerçek commit/CI ayrı |
| **G1 Veritabanı ve migration**     | Tasks R2 → roundtrip → Drizzle Kit 2 migration → `deletedAt`, `role`, `completedAt`, attachment alanları → index planı | R2       | B1, B2, B4, B9, B12, B14  | İki gerçek migration; SQL/FK/default/schema testleri                     |
| **G2 Authentication/güvenlik**     | Zod + tek error shape → bcrypt session → welcome transaction → rate limiter → JWT → RBAC → request-id → config         | R3/R5    | B2, B7, B9, B10, B11, B15 | Başarı/hata/expire/role/transaction/regresyon testleri                   |
| **G3 Tasks API ve özet**           | CRUD+owner → soft delete/restore → pagination/filter → summary+tek sorgu                                               | R4/R6    | B2, B3                    | 404 izolasyon, 400 validate, page 2, toplam/summary                      |
| **G4 Harici/ileri API servisleri** | OpenAPI → KV cache + invalidation → upload → WS kullanıcı izolasyonu                                                   | R5/R7    | B8, B12, B13, B16         | Docs spec; ownership/cache/WS/upload testleri                            |
| **G5 SQL/operasyonel**             | Seed → EXPLAIN → SQLite pool (6B) → cron purge                                                                         | R7       | B4, B5, B6B, B14          | Çift seed güvenli; gerçek index planı; pool 3/20; cron testi             |
| **G6 Dağıtım/teslim**              | Docker → GitHub CI → Deno Deploy → gerçek curl/README/5 hata → ZIP                                                     | R1/R7/R8 | B17, B18, B19, B20        | Docker volume, CI kanıt, URL, test, gerçek README, temiz ZIP             |

**Önemli:** G kapıları katmanlıdır ama belgede bonuslara hazırlık baştan yapılmıştır.
Altyapı uyumsuzluğu görülen bonus ayrı ayrı engellenir; 100 puanlık yol korunur. Bu
uygulama sırası, Bölüm 6'daki ayrıntılı kartların özetidir; onları ikame etmez.

### 14.3 Bu oturumda yapılan gerçek değişikliklerin envanteri

| Dosya                             | İşlem                                                                                            | Kabul / test durumu                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `.gitignore`                      | Genişletildi: .env, db/wal/shm, uploads, node_modules, dist, log                                 | `git check-ignore` ile seçili gizli/dosyalar doğrulandı |
| `.github/workflows/ci.yml`        | Deno v2, fmt/lint/check/test koşuları                                                            | Yalnız yapılandırma hazır; GitHub sonucu yok            |
| `deno.json`                       | `dev` görevi `.env` dosyasını açıkça yükler (`--env-file=.env`); diğer starter görevleri korundu | Deno runtime henüz doğrulanmadı                         |
| `src/schema.ts`                   | `tasks` Drizzle şeması, FK, defaults, status/priority CHECK                                      | Deno/Drizzle check bekliyor                             |
| `src/db.ts`                       | Aynı `tasks` SQLite CREATE TABLE SQL ve constraints                                              | **SQLite3 bağımsız uygulama testi geçti**               |
| `tests/db_test.ts`                | **2 yeni Deno test**: SQL defaults + invalid status                                              | Test dosyası yazıldı; Deno çalıştırılmadı               |
| `README.md`                       | PowerShell kurulum, mimari, route tablosu, gerçek log/bonus alanları                             | Gerçek `curl` çıktısı yok; R8 henüz bitmedi             |
| `docs/ASSIGNMENT5_MASTER_PLAN.md` | Bu yürütme, uyumluluk, bonus ve ilerleme kaydı                                                   | Sadece yerel takip dokümanı, ayrı puan talebi yok       |

**Bağımsız SQLite kontrolünün gerçek sonucu (Deno testi değildir):** Python `sqlite3` ile
`src/db.ts` içindeki üç `CREATE TABLE` SQL ifadesi çalıştırıldı; tablolar `users`,
`sessions`, `tasks` oluştu; user+task insert sonucu `(1,1,"todo","medium",<SQL time>)`;
yanlış status → `CHECK constraint failed: tasks_status_check`, yanlış priority →
`CHECK constraint failed: tasks_priority_check`, var olmayan userId →
`FOREIGN KEY constraint failed`. SQL-only PASS. Bu sonuç Drizzle runtime, server veya Deno
testlerinin geçtiği anlamına gelmez.

### 14.4 Şimdi kullanıcının Windows bilgisayarında yapılacak gerçek kapı testi

`assignment5/` klasörünü ZIP'ten çıkarıp VS Code içinde proje kökünde PowerShell terminali
aç:

```powershell
# Önce ortam (Deno 2 olmalı)
deno --version
# Proje kökünden:
Copy-Item .env.example .env
# Yazılmış kodu Deno formatına getir:
deno fmt
# Zorunlu kalite ve testler:
deno fmt --check
deno lint
deno task check
deno task test
# Ayrı terminalde sunucu:
deno task dev
# Tarayıcı: http://localhost:8000/health
```

Komut başarısız olursa **tam hata metnini** buraya ve gerçek README `My own log` bölümüne
ekle; nedenini düzelttikten sonra testleri tekrarla. Çalıştırmadan “test passed” yazma.
`deno fmt` kaynak biçimini değiştirirse bu da değişiklik günlüğüne eklenecek. Windows'ta
Git kuruluysa gerçek kullanıcı kimliğiyle ilk commit bu komutlardan sonra atılacak; `.env`
asla commit edilmeyecek.

### 14.5 Sonraki teknik işler (sıralı ve tek tek kanıtlı)

1. **Deno baseline**: `deno task test`, `deno task check`, `deno fmt --check`, `deno lint`
   gerçek çıktılarını al; sorun varsa düzelt.
2. **İlk Git commit**: B20'nin 5+ açıklanabilir commit zincirinin başlangıcını gerçek
   kullanıcı Git kimliğiyle oluştur.
3. **Bonus 1 gerçek Drizzle migration**: İlk şema için generate; sonra opsiyonel anlamlı
   yeni kolon için ikinci migration; SQL `migrate()` yerine migrator. Eski test
   yardımcılarıyla testleri yenile.
4. **Zod/auth güvenlik katmanı**: Register/login/requireAuth + 401/409/400; B2 welcome
   transaction, B15 rate-limit, B7 JWT, B9 RBAC, B10 logs, B11 config ile regresyon.
5. **Owner-scoped CRUD ve bonuslar**: JSON sözleşmesini koru; R4/5/6 testleri, B2 restore,
   B3 summary, B8/12/13/16 servisleri, B4/5/6B/14 ve dağıtımı G sırasına göre ekle.

### 14.6 Açık kararlar / risk işaretleri

- **Mimari prensip onaylı, impl. ertelendi:** B1 migrator'ın gerçek CLI çıktıları
  uydurulmayacak. Şimdilik zorunlu `migrate()` SQL'i kaynakta tutuluyor; gerçek Drizzle
  Kit çalıştığında güvenli geçiş yapılır.
- **JWT geçişi:** R3 session token önce çalışır; B7 uygulanınca kimlik doğrulama
  yönteminin değiştiği hem kodda hem README'de açıkça belirtilir. Başarılı
  token/RBAC/expiry testleri korunur.
- **Önce tüm bonuslar düşünülmüş olsa da 30 Kasım hedefi var:** B6B ve B19 gibi platforma
  bağımlı özellikler başarısızsa bunlar kazanılmış sayılmaz ve 100 puanlık işlev tehlikeye
  atılmaz.
- **Öğrenci bilgisi:** Kaynaklarda `STUDENT NAME, STUDENT NUMBER` yer tutucuları var.
  Gerçek bilgiyi öğrenci eklemeli; asistan kişisel bilgiyi tahmin etmemeli.

---

## 15. Windows gerçek sonuçları ve lint düzeltmesi — v0.4 (21.11.2026)

> **TARİHSEL v0.4 KAYDI.** Buradaki `lint tekrar testi bekleniyor` ifadeleri v0.4
> oluşturulduğu andaki durumdur; en güncel sonuç için **Bölüm 16.1** ve belgenin en
> üstündeki v0.5 durumuna bak. v0.3 tarihli Bölüm 14 de eski sürüm kaydıdır.

### 15.1 Kullanıcının PowerShell ve tarayıcı kanıtları

| Kontrol                          | Gözlenen sonuç                                                                                          | Durum                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `deno --version`                 | Deno **2.9.7**, TypeScript **6.0.3**                                                                    | ✅                                                     |
| `deno fmt` ve `deno fmt --check` | README, docs/MD ve db_test.ts formatlandı; ardından `Checked 20 files`, hata yok                        | ✅ v0.3 Windows kopyası                                |
| `deno task check`                | `src/*.ts` ve `tests/*.ts`, 10 dosya; hata yok                                                          | ✅ v0.3 Windows kopyası                                |
| `deno task test`                 | `health_test.ts`: 1 ok; `db_test.ts`: 2 ok; `auth_test.ts` ve `tasks_test.ts`: 0 test                   | 🟡 3 olumlu test, R7 henüz tamam değil                 |
| `deno task dev`                  | `Listening on http://localhost:8000/`                                                                   | ✅                                                     |
| Tarayıcı `GET /health`           | `{"ok":true}`                                                                                           | ✅                                                     |
| `deno lint`                      | **6 × `error[jsx-button-has-type]`** — `ui/src/App.tsx` orijinal satırları 126, 127, 134, 149, 154, 155 | ⛔ v0.3; v0.4 düzeltmesi Windows yeniden test bekliyor |
| GitHub Actions CI                | Henüz push/CI koşusu gösterilmedi                                                                       | ⬜                                                     |

**Doğrulama sınırı:** Bu asistanın bulunduğu konteynerde Deno kurulu değildir.
Kullanıcının gönderdiği gerçek Windows çıktısı doğrudan kanıttır. Yeni v0.4 ZIP için
`fmt`, `lint`, `check`, `test` henüz tekrar koşulmadı; tüm komutlar yeşil olarak rapor
edilmez.

### 15.2 Gerçek geliştirme olayı — README `My own log` #1

- **Hata:** ``error[jsx-button-has-type]: `button` elements must have a `type` attribute``
  (`deno lint`, altı kez).
- **Neden:** Kökten `deno lint` çalıştırıldığında notlandırılmayan starter React UI da
  taranıyor.
- **Düzeltme:** `ui/src/App.tsx` içinde Login/Register/Logout/Advance/Delete düğmelerine
  `type="button"`, formdaki Add düğmesine `type="submit"` eklendi; lint kuralı devre dışı
  bırakılmadı, UI davranışı korunuyor.
- **Durum:** Dosya üzerinde altı düğmenin her birinde doğru nitelik bulunduğu statik
  olarak denetlendi. **Windows'ta yeniden `deno lint` çalıştırma bekleniyor.**
- **R8 hedefi:** 5 gerçek problem/öğrenme olayı; şu anda **1/5**. Ek dört olay
  uydurulamaz.

### 15.3 Şu anki uygulanacak adım

Mevcut Windows klasöründeki `.env` ve formatlanmış diğer dosyaları koru; sadece
düzeltilmiş `ui/src/App.tsx` dosyasını değiştir. Ardından proje kökünde:

```powershell
deno fmt
deno fmt --check
deno lint
deno task check
deno task test
```

Yalnız hepsi gerçek ortamda başarılı olursa G0 kalite kapısı kapanır. Sonraki iş: Git ilk
anlamlı commit ve Bonus 1 Drizzle migration. Hiçbir bonus şu anda tamamlandı olarak
işaretlenmez.

---

## Ek A — Hocanın 20 Kasım 2026 tarihli ödev yönergesinin eksiksiz kaynak metni

> Aşağıdaki bölüm kullanıcı tarafından gönderilmiş orijinal CATS metnidir; **özetlenmeden
> korunur**. Yönergenin örnek kodları ve tam bonus adımları burada yer alır. Üstteki
> Türkçe mimari/plan önerileriyle karıştırılmamalıdır; çelişki varsa hocanın özgün
> gereksinimi üstündür. Platform menü bilgisi de kaynakla birlikte kalmıştır.

```text
Assignment 5: Tasks API
Ödevin gönderildiği tarih: 20.Kas.2026 23:13

Taslak - İşlem devam ediyorTeslim edildi:Geri Dönen
Başlık
Assignment 5: Tasks API
Süre
30.Kas.2026 23:55
Maksimum gönderi sayısı
Sınırsız
Yeniden gönderimler için son teslim tarihi:
30.Kas.2026 23:55
Ödev Durumu
Teslim edildi: 20.Kas.2026 23:13
Not Türü
Notlandırılmamış
Açıklamalar
SEN0415 Advanced Web Programming, Fall 2026

Assignment 5:
Tasks API
Build a complete backend: a Tasks API with Deno, Hono, Drizzle and SQLite. Users register and log in, every user manages only their own tasks, input is validated, failures have one shape, and tests prove that it works. The required part is planned for two weeks and is worth 100 points. Everything else in the slides is a bonus, with its own step by step guide.

Format: Individual assignment.
Language: TypeScript on Deno 2. No Node.js and no npm install step: Deno fetches the packages.
Source: The starter project in starter/ and the course slides.
Time: Two weeks for the required part. Bonuses can use a third week. The deadline set in CATS (the course platform) tells you which.
Points: 100 for the assignment and 5 or more for each of the 20 bonuses. Bonus 6, option B (your own pool on SQLite) counts as two bonuses.
Abbreviations and Key Terms
API: Application Programming Interface: the routes a program offers to other programs.
bcrypt: A slow hash function made for passwords. You store the hash, never the password.
CATS: The course platform: you download materials and upload assignments there.
CI: Continuous Integration: a service that runs your checks on every push.
CRUD: Create, Read, Update, Delete: the four basic operations on stored data.
Deno: A JavaScript and TypeScript runtime with a built-in test runner, formatter and permission flags.
Drizzle: A type-safe ORM and query builder for SQL databases.
Hono: A small web framework. A route handler receives a context c and returns a response.
HTTP status: The number in a response: 200 OK, 201 Created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 too many requests.
JWT: JSON Web Token: a signed string that proves who the caller is without a database lookup (a bonus here).
KV: Key-Value store: Deno KV keeps values under keys, with an expiry if you want.
middleware: A function that runs before (and after) a route handler, for example to check the login.
OpenAPI: A standard JSON description of an API, from which documentation pages are made.
ORM: Object-Relational Mapper: code that reads and writes table rows as objects.
RBAC: Role-Based Access Control: what you may do depends on your role.
session: A server-side record that a user is logged in. The token is its random key.
SQL: Structured Query Language.
SQLite: A database that lives in one file, so there is no server to install.
transaction: A group of database changes that all succeed or are all undone.
Zod: A library that describes the shape of data and checks it at run time.
The assignment (Required, 100 points)
A front end needs somewhere to keep its data and a way to know who is asking. In this assignment you build that part. The result is a server that you can drive with curl, with a test, or with the given UI.

Part	You hand in	Points
The Tasks API (steps 1 to 10)	a zip of the Deno project: source, tests and a README.md	100
Bonus 1: Migrations with Drizzle Kit	Replace the hand-written SQL in migrate() with migration files that Drizzle Kit generates from schema.ts	5+
Bonus 2: Soft delete, restore and a transaction	Deleting marks a task instead of removing it, it can be restored, and registering creates the user and a first welcome task in one transaction	5+
Bonus 3: Joins and the N+1 problem	Add GET /api/me/summary that returns the number of tasks per status, and show how a naive version sends many queries and a good one sends one	5+
Bonus 4: Indexes and EXPLAIN	Make a list query faster with an index, and prove it with the query plan	5+
Bonus 5: Seed data	A script that fills a fresh database with demo users and tasks, safe to run twice	5+
Bonus 6: A connection pool (Postgres or SQLite)	Put a pool of connections between your routes and the database	5+ (A), 10+ (B)
Bonus 7: JWT instead of sessions	Replace the session table with a signed token (JWT), so that the server knows who calls without a database lookup	5+
Bonus 8: OpenAPI and a docs page	Serve /openapi.json and a docs page built from the same Zod schemas you validate with	5+
Bonus 9: Roles (RBAC)	Add an admin role and an admin-only route	5+
Bonus 10: Logging and request ids	Every request leaves one JSON log line, and every response carries a request id that also appears in error bodies	5+
Bonus 11: Health, readiness and configuration	Health checks for a platform, and one validated configuration object instead of loose Deno.env.get calls	5+
Bonus 12: File upload	Attach an image to a task and download it again	5+
Bonus 13: WebSocket live updates	A browser that has the task list open sees a change made from another tab at once	5+
Bonus 14: A background job with Deno.cron	A scheduled job that deletes tasks that were done more than 30 days ago	5+
Bonus 15: Rate limit on login	After 5 failed logins for one email within a minute, answer 429 with a Retry-After header	5+
Bonus 16: A cache with Deno KV	Cache GET /api/tasks/:id for 60 seconds and clear the cache entry when the task changes	5+
Bonus 17: Docker	An image that builds and runs the API, with the database on a volume so that data survives a restart	5+
Bonus 18: Continuous integration	Every push runs formatting, lint, type-check and the tests automatically	5+
Bonus 19: Deploy	Put the API on the internet with Deno Deploy	5+
Bonus 20: Git repository	Keep the project in a Git repository on GitHub or GitLab and give the instructor access as announced in CATS	5+
Total with all bonuses	everything above	100 + 5 per bonus or more
Every optional part is a bonus. A bonus is worth 5 points, and more when your work goes deeper than the minimum. The instructor decides the exact number from what you implemented, how correct and tested it is, and how well it shows that you understood the topic. Bonus points are added to the score of this assignment. The bonuses together cover everything in the slides that the required part does not (see the table near the end), so you choose what to explore; you do not need to do them all.

What we want to see
Your own design. Choose your own task fields beyond the required ones, your own messages and your own tests. A project that matches a tutorial line by line is easy to recognise.
Real output. Every curl output in your README is copied from a real run.
Your own log. A section of README.md lists what went wrong or surprised you, with the exact error message, and what you changed.
No credit for output with no effort behind it. Code you cannot explain, or a README that reads like unedited AI output with no sign of your own work, earns no points. The instructor may ask you to explain any file in person, and the score follows that explanation.
The plan
When	Steps	What
Week 1	Steps 1 to 5	Run the starter, the tasks table, register, login and the auth middleware (R1, R2, R3). End of the week: you can register, log in and get a token with curl.
Week 2	Steps 6 to 10	The task routes, validation and errors, pagination, the tests and the README (R4 to R8). End of the week: everything required is done and tested.
Week 3 (optional)	Bonuses	Pick bonuses. Each one is independent, so you can take any in any order. The deadline in CATS says whether this week exists.
Finish a step before the next one, and run deno task test after each. A bug found in step 4 costs minutes; the same bug found in step 9 costs an evening.

Where to start
The starter is a small Deno project in the starter/ folder that comes with this handout (and as starter.zip). Install Deno 2 from deno.com, open a terminal in the folder and run:

Terminal

cd starter
cp .env.example .env
deno task dev      # the API on http://localhost:8000
deno task test     # the tests
deno task check    # type-check

# second terminal: the given UI (optional)
deno task ui:install   # once
deno task ui:dev       # http://localhost:5173
The starter already has the server, a health route, the users table, the password and token helpers and one passing test. The rest is marked TODO. Work inside this project.

The ui/ folder holds a small React page (also started with Deno, no Node.js needed). It logs in, lists, adds, advances and deletes tasks by calling your API through the routes in this handout, so it begins to work as soon as register, login and the task routes do. It is there to let you see your API in a browser. It is not graded and you do not have to change it. Start your API first, then the UI.

Files

src/
  main.ts      starts the server (given)
  app.ts       createApp(db): the routes live here (health given)
  db.ts        createDb() and migrate() (users table given)
  schema.ts    Drizzle tables (users given)
  auth.ts      hashPassword, checkPassword, createSession, userIdFromToken (given)
tests/
  helpers.ts   freshApp(): a new empty database per test (given)
  health_test.ts   one worked test
  auth_test.ts  tasks_test.ts      yours
ui/            a small React page that calls your API (given, not graded)
deno.json      tasks and imports
README.md      the document you fill in
Requirements
Your solution meets all eight requirements. The step by step guide below shows how to reach each one.

R1. The project runs. It is made from the starter, deno task dev starts it, and deno task check, deno fmt --check and deno lint report nothing. No any and no @ts-ignore.
R2. The database. A tasks table next to users: id, userId (a reference to a user), title, status, priority and createdAt. The status is one of todo, in-progress and done. The Drizzle table in schema.ts and the SQL in migrate() describe the same table. Use a SQL default for createdAt.
R3. Registration and login. Register stores a bcrypt hash and never returns it. Login checks the password and returns a session token (the given createSession makes it). A wrong email and a wrong password give the same 401 message. Write requireAuth as a middleware and use it on every /api route. Signed tokens (JWT) are a bonus.
R4. Tasks with ownership. The routes below work for the logged-in user only. Asking for another user's task answers 404, as if it did not exist. Queries use Drizzle's operators or placeholders, never strings joined together.
R5. Validation and errors. Every request body and query string is checked with a Zod schema. Every failure, including an unknown route and a bad token, answers with the one shape shown below.
R6. Pagination and filtering. GET /api/tasks?page=2&limit=10&status=done returns { items, page, limit, total }. Defaults: page 1, limit 20, and limit at most 100. A bad value is a 400, not a crash.
R7. Tests. At least ten deno test tests, covering the success and the failure of the routes. See the section on tests.
R8. README. Your design (tables, routes, and why), a curl example with real output for every route, and a section titled My own log with at least five real things that went wrong or surprised you.
Requirement	What is graded	Points
R1	project runs, type-checks and formats	5
R2	database: users and tasks tables, schema and SQL agree	10
R3	registration, login, password hashing, sessions and the auth middleware	20
R4	tasks CRUD with ownership, no string-built SQL	20
R5	validation with Zod and one error shape	10
R6	pagination and filtering	5
R7	tests: at least 10, covering success and failure	20
R8	README: design, curl examples, your own log	10
Total	 	100
The error shape

{ "error": "validation failed", "issues": [ { "path": ["email"], "message": "Invalid email address" } ] }
The routes
Method and path	Needs a token?	Success	Failures
GET /health	no	200 { ok: true }	(given in the starter)
POST /auth/register	no	201, the new user without the hash	400 bad body, 409 email taken
POST /auth/login	no	200 { token }	400 bad body, 401 wrong email or password
GET /api/tasks	yes	200, only your tasks, one page	400 bad query, 401
POST /api/tasks	yes	201, the new task	400, 401
GET /api/tasks/:id	yes	200, one task	401, 404
PUT /api/tasks/:id	yes	200, the updated task	400, 401, 404
DELETE /api/tasks/:id	yes	200 { ok: true }	401, 404
The body of POST and PUT on a task has the same shape: title (1 to 100 characters, required), status (default todo) and priority (low, medium or high, default medium). A password has at least 8 characters.

Tests
The tests call app.request(...), so no server and no port are needed, and freshApp() gives each test an empty database in a temporary file. Between them your ten or more tests must include: a duplicate email (409), a wrong password (401), a missing token (401), a bad body (400), another user's task (404), an invalid status (400), and pagination (page 2 holds the right items).

How a test talks to the API (no server needed)

Deno.test("login with a wrong password is 401", async () => {
  const app = await freshApp();
  await app.request("/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "a@example.com", password: "secret123" }),
  });
  const res = await app.request("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "a@example.com", password: "wrong" }),
  });
  assertEquals(res.status, 401);
});
README.md: one curl example per route, with the real output

curl -s -X POST localhost:8000/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"a@example.com","password":"secret123"}'
# {"token":"eyJhbGciOi..."}

curl -s localhost:8000/api/tasks -H "Authorization: Bearer $TOKEN"
# {"items":[],"page":1,"limit":20,"total":0}
Step by step
This guide walks through the required part in the order that works. The code is the frame and the tested patterns, not the whole solution: you write the rest. Each step names the requirement it serves and ends with a check you can run.

Step 1: Run the starter R1
Unzip the starter, install Deno 2 and make sure the three commands pass before you change anything. A clean start tells you later that a failure is yours.

cp .env.example .env
deno task test: one test passes.
deno task check, deno fmt --check and deno lint: no problems.
deno task dev and open http://localhost:8000/health.
You are done when the health route answers { "ok": true }.

Step 2: The tasks table R2
Add the table in two places: the Drizzle definition in schema.ts (what TypeScript knows) and the SQL in migrate() in db.ts (what the database creates). Both must describe the same columns.

Copy the users table in schema.ts and change it: id, userId (references users.id), title, status, priority, createdAt.
Restrict status to todo, in-progress and done with the { enum: [...] } option, and give it a default.
Write the matching CREATE TABLE IF NOT EXISTS tasks (...) in migrate(), with a SQL default for created_at.
Delete your tasks.db file if you change a table later: CREATE TABLE IF NOT EXISTS does not alter an existing table.
schema.ts (the shape; fill in the rest the same way)

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  status: text("status", { enum: ["todo", "in-progress", "done"] })
    .notNull().default("todo"),
  // priority and createdAt: your turn
});
You are done when a test inserts a task row through Drizzle and reads it back.

Step 3: Register R3
Start with the body check, then the three outcomes: bad body, email taken, created.

Describe the body with Zod: a valid email and a password of at least 8 characters.
Parse with safeParse. On failure answer 400 with the error shape from step 7.
Look the email up. If it exists, answer 409.
Insert the user with await hashPassword(password) (given in auth.ts). Never store or return the plain password.
Answer 201 with { id, email } only: leave the hash out.
app.ts (the frame)

const Credentials = z.object({
  email: z.email(),
  password: z.string().min(8),
});

app.post("/auth/register", async (c) => {
  const parsed = Credentials.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) {
    return c.json({ error: "validation failed", issues: parsed.error.issues }, 400);
  }
  // 1. email taken? answer 409
  // 2. insert with the hashed password
  // 3. answer 201 with id and email
});
You are done when a test registers a user (201), registers again (409) and sends a bad body (400).

Step 4: Login and the token R3
Login answers the same message for a wrong email and a wrong password, so that nobody can find out which emails exist. The token is a random string that the starter stores in the sessions table (createSession); the server finds the user by looking the token up.

Validate the body with the same schema.
Find the user by email.
If there is no user or checkPassword is false, answer 401 with one message.
Otherwise answer 200 with { token: await createSession(db, user.id) }.
You are done when a test logs in with the right password (token) and the wrong one (401).

Step 5: The auth middleware R3
A middleware runs before the route. It reads the token, and either stops with 401 or stores the user id for the route to use. Because it needs the database, write it as a function that takes db and returns the middleware.

Read Authorization: Bearer <token>. Call userIdFromToken(db, token) (given in auth.ts).
If it returns null (unknown or expired), answer 401 and do not call next().
Otherwise c.set("userId", id) and await next().
Attach it to every task route with app.use("/api/*", requireAuth(db)).
auth.ts (tested pattern)

import type { MiddlewareHandler } from "hono";

export type Env = { Variables: { userId: number } };

export const requireAuth = (db: Db): MiddlewareHandler<Env> => async (c, next) => {
  const token = (c.req.header("authorization") ?? "").replace("Bearer ", "");
  const id = await userIdFromToken(db, token);
  if (id === null) return c.json({ error: "unauthorized" }, 401);
  c.set("userId", id);
  await next();
};
You are done when a request without a token gets 401, with a token it reaches the route.

Step 6: The task routes R4
Write the five routes. The one rule that matters: every query includes the owner. Then another user's data can never leak by mistake, and you answer 404 as if it did not exist.

POST /api/tasks: validate, insert with userId from the token, answer 201.
GET /api/tasks/:id: select where the id AND the owner match; no row means 404.
PUT and DELETE: the same where, then update or delete. Use .returning() to know whether a row was changed.
Never build SQL by joining strings. Use Drizzle's eq, and and sql placeholders, so user input is always a parameter (SQL injection defence).
one route (tested pattern)

const own = (id: number, userId: number) =>
  and(eq(tasks.id, id), eq(tasks.userId, userId));

app.get("/api/tasks/:id", async (c) => {
  const [task] = await db.select().from(tasks)
    .where(own(Number(c.req.param("id")), c.get("userId")));
  return task ? c.json(task) : c.json({ error: "not found" }, 404);
});
You are done when a test shows that user B cannot read, change or delete user A's task (404 each).

Step 7: Validation and one error shape R5
Every failure leaves the server in the same shape, so a client needs one way to read errors.

A Zod schema for the task body. Use safeParse and, on failure, answer 400 with { error, issues }.
app.notFound answers 404 in the same shape; app.onError answers 500 with a short message and logs the real error to the console only.
Check that the 401 from your middleware has the same shape, too.
app.ts (tested pattern)

app.notFound((c) => c.json({ error: "not found" }, 404));

app.onError((err, c) => {
  console.error(err); // details go to the log, not to the client
  return c.json({ error: "internal error" }, 500);
});
You are done when every failing test in your suite asserts on the status and on the error field.

Step 8: Pagination and filtering R6
Read page, limit and status from the query string, validate them like a body, and return a page plus the total.

Describe the query with Zod. z.coerce.number() turns the text "3" into 3, and a default covers a missing value.
A bad value (page=abc, limit=1000) is a 400, not a crash.
limit(limit).offset((page - 1) * limit) gives the page; a second query with count() gives total. Both use the same owner and status filter.
Answer { items, page, limit, total }.
app.ts (tested pattern)

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
});
// Query.parse({})            -> { page: 1, limit: 20 }
// Query.parse({ page: "3" }) -> page 3
You are done when a test creates 3 tasks and asks for page 2 with limit=2: one item, total 3.

Step 9: Write the tests as you go R7
Write each test right after its route, not at the end. A test is a few lines: build a fresh app, send requests with app.request(), check status and body.

Put shared helpers (register and log in, make a task) in tests/helpers.ts.
Cover the success and the failure of each route; the list in the Tests section below names seven you must have.
Run deno task test after every route. A red test tells you which step you broke.
You are done when ten or more tests pass, and a test fails when you break a route on purpose.

Step 10: The README R8
The README is part of the grade and the easiest points. Write it while you work, not on the last evening.

Design: your tables and routes in a few sentences, and the decisions (for example why 404 and not 403 for another user's task).
curl: after the API works, run one command per route and paste the real command and the real output.
My own log: whenever something fails, write down the exact error message, what you thought, and what fixed it. At least five entries.
You are done when a classmate could run your API from the README alone.

The bonuses
There are 20 bonuses in four tracks. Each is independent of the others, so you can take any of them in any order once the required part works. Each has the same layout: what you build, the steps, and what you hand in. The code boxes were run on Deno 2.6.3 with the given starter, except where a bonus says that it was not tested for you. Claim a bonus by starting its section in your own README.md with the line Bonus N: Title.

Bonus track: Data and SQL
Bonus 1: Migrations with Drizzle Kit 5+ points
Replace the hand-written SQL in migrate() with migration files that Drizzle Kit generates from schema.ts.

Add "drizzle-kit": "npm:drizzle-kit@^0.31" and "drizzle-orm/libsql/migrator": "npm:drizzle-orm@^0.44/libsql/migrator" to the imports in deno.json.
Create drizzle.config.ts (below) and two tasks: db:generate and db:migrate that run deno run -A npm:drizzle-kit generate and ... migrate.
Run deno task db:generate. A drizzle/0000_*.sql file appears: read it.
Make a real change (for example a nullable dueDate column), generate again, and read the second file: it is an ALTER TABLE.
At start-up call migrate(db, { migrationsFolder: "./drizzle" }) instead of your own SQL. Commit the drizzle/ folder.
drizzle.config.ts (tested)

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: "file:./tasks.db" },
});
You hand in: two migration files in drizzle/, and a README paragraph on how you made the second change. Start your answer in README.md with the line Bonus 1: Migrations with Drizzle Kit.

Bonus 2: Soft delete, restore and a transaction 5+ points
Deleting marks a task instead of removing it, it can be restored, and registering creates the user and a first welcome task in one transaction.

Add a nullable deletedAt column. DELETE sets it to now; every list and lookup adds isNull(tasks.deletedAt).
Add POST /api/tasks/:id/restore that clears it (404 when the task is not deleted).
In register, wrap the user insert and the welcome task insert in db.transaction(async (tx) => {...}). Use tx, not db, inside it.
Prove the rollback: make the second insert throw in a test, and check that no user was left behind.
In tests use a temporary file database (the given freshApp() already does). An in-memory database loses its tables after a libSQL transaction.
transaction (tested)

await db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({ email, passwordHash }).returning();
  await tx.insert(tasks).values({ userId: user.id, title: "Welcome!" });
});
// if anything inside throws, both inserts are rolled back
You hand in: tests for delete then not listed, restore, and a rolled-back registration. Start your answer in README.md with the line Bonus 2: Soft delete, restore and a transaction.

Bonus 3: Joins and the N+1 problem 5+ points
Add GET /api/me/summary that returns the number of tasks per status, and show how a naive version sends many queries and a good one sends one.

Write the naive version first: load the tasks, then for each status run another query.
Turn on query logging: drizzle(client, { schema, logger: true }). Count the queries in the console.
Write the good version: one GROUP BY status query (or one join). Count again.
Put both counts, with the logged SQL, in the README and say why the first one grows with the data and the second does not.
one query instead of many (tested idea)

const rows = await db
  .select({ status: tasks.status, n: count() })
  .from(tasks)
  .where(eq(tasks.userId, userId))
  .groupBy(tasks.status);
You hand in: the two query counts and the SQL in the README, and a test for the summary numbers. Start your answer in README.md with the line Bonus 3: Joins and the N+1 problem.

Bonus 4: Indexes and EXPLAIN 5+ points
Make a list query faster with an index, and prove it with the query plan.

Fill the database with about 20,000 tasks for 20 users (a loop with insert().values([...]) in batches).
Run EXPLAIN QUERY PLAN SELECT * FROM tasks WHERE user_id = ? AND status = ? through client.execute(...). Without an index it says SCAN tasks.
Create CREATE INDEX idx_tasks_user_status ON tasks(user_id, status) and run the plan again: it says SEARCH ... USING INDEX.
Time the query before and after with performance.now(). Write both plans and times in the README, and one sentence on what an index costs.
the two plans (tested)

EXPLAIN QUERY PLAN SELECT * FROM tasks WHERE user_id = 2;
-- before: SCAN tasks
CREATE INDEX idx_tasks_user ON tasks(user_id);
-- after:  SEARCH tasks USING INDEX idx_tasks_user (user_id=?)
You hand in: both plans and both timings in the README, and the index in your schema or migration. Start your answer in README.md with the line Bonus 4: Indexes and EXPLAIN.

Bonus 5: Seed data 5+ points
A script that fills a fresh database with demo users and tasks, safe to run twice.

Create scripts/seed.ts that opens the same database as the app and inserts 2 users and about 20 tasks.
Make it safe to rerun: onConflictDoNothing() on the users, and skip the tasks if the users already have some.
Refuse to run when APP_ENV is production.
Add a task "seed": "deno run -A scripts/seed.ts" and explain in the README how to log in as a demo user.
You hand in: deno task seed works on an empty database and does nothing harmful the second time. Start your answer in README.md with the line Bonus 5: Seed data.

Bonus 6: A connection pool (Postgres or SQLite) 5+ points, 10+ for option B
Put a pool of connections between your routes and the database. Choose option A (Postgres, with a pool library) for 5+ points, or option B (a pool you write yourself on SQLite, no Docker or Postgres needed) for 10+ points: option B counts as two bonuses, because you build the pool instead of configuring one.

Option A, Postgres: start Postgres with docker run -d --name pg -e POSTGRES_PASSWORD=pw -e POSTGRES_DB=tasks -p 5432:5432 postgres:17-alpine (or use a Postgres you installed). Add npm:pg, write the schema again with pgTable, create a Pool with max and idleTimeoutMillis, and use drizzle(pool) from drizzle-orm/node-postgres. Choose the driver by the DATABASE_URL scheme in createDb(); tests keep a SQLite file.
Option B, SQLite: write a small generic Pool<T> class (code below): acquire() gives an idle item or waits in a queue, release() hands it to the next waiter, and use(fn) always releases in a finally.
Open N libSQL clients on the same file and turn on PRAGMA journal_mode=WAL (readers do not block the writer) and PRAGMA busy_timeout=5000 (wait instead of failing when the file is locked). Build drizzle(client) for the client you borrowed.
Use the pool in your routes (or at least in the task routes) so that each request borrows one connection and gives it back.
Test it: start 20 concurrent jobs on a pool of 3, count how many run at the same time, and check that the maximum is 3 and that all 20 finish.
In the README say what pool size you chose and why, what happens when all connections are busy, and (option B) why SQLite gains little from a pool compared with Postgres.
option B: a pool of your own (tested: 20 jobs, never more than 3 at once)

export class Pool<T> {
  #idle: T[];
  #waiting: ((item: T) => void)[] = [];
  constructor(items: T[]) {
    this.#idle = [...items];
  }
  acquire(): Promise<T> {
    const item = this.#idle.pop();
    if (item) return Promise.resolve(item);
    return new Promise((resolve) => this.#waiting.push(resolve));
  }
  release(item: T) {
    const next = this.#waiting.shift();
    if (next) next(item); // hand it straight to the next waiter
    else this.#idle.push(item);
  }
  async use<R>(fn: (item: T) => Promise<R>): Promise<R> {
    const item = await this.acquire();
    try {
      return await fn(item);
    } finally {
      this.release(item); // always give it back
    }
  }
}
You hand in: option A: the API runs against Postgres (a curl output) and the tests still pass on SQLite. Option B: the pool class, its test, and the README answers. Say in your README which option you did. Start your answer in README.md with the line Bonus 6: A connection pool (Postgres or SQLite).

Bonus track: API quality
Bonus 7: JWT instead of sessions 5+ points
Replace the session table with a signed token (JWT), so that the server knows who calls without a database lookup.

Add "jose": "npm:jose@^6" to the imports in deno.json.
Write signToken(userId) and verifyToken(token) (code below): the user id goes in the sub claim and the token expires after one hour. verifyToken returns null for a bad, tampered or expired token.
Login now answers { token: await signToken(user.id) }, and requireAuth calls verifyToken instead of userIdFromToken. The routes and the tests of the required part keep working.
Read the secret from JWT_SECRET. Refuse to start in production with the default value.
Test: a tampered token (change one character), an expired token, and a token signed with another secret all give 401.
In the README compare the two designs: what a JWT saves (no lookup, works across servers) and what it costs (it cannot be taken back before it expires, unlike deleting a session row).
auth.ts (tested)

import { jwtVerify, SignJWT } from "jose";

const secret = () => new TextEncoder().encode(Deno.env.get("JWT_SECRET") ?? "dev-secret");

export function signToken(userId: number): Promise<string> {
  return new SignJWT({}).setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId)).setExpirationTime("1h").sign(secret());
}

export async function verifyToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return Number(payload.sub);
  } catch {
    return null; // bad signature, malformed or expired
  }
}
You hand in: the three tests, and the README comparison of sessions and JWT. Start your answer in README.md with the line Bonus 7: JWT instead of sessions.

Bonus 8: OpenAPI and a docs page 5+ points
Serve /openapi.json and a docs page built from the same Zod schemas you validate with.

Add "@hono/zod-openapi": "npm:@hono/zod-openapi@^1" and make the app an OpenAPIHono.
Describe each route with createRoute (method, path, request body schema, responses) and register it with app.openapi(route, handler).
app.doc("/openapi.json", {...}) serves the document. Add a Swagger UI page that loads it.
Register a Bearer security scheme and mark the task routes with it, so the docs page has an Authorize button.
Include the 400, 401 and 404 responses of every route, not only the success.
security scheme (tested)

app.openAPIRegistry.registerComponent("securitySchemes", "Bearer", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});
app.doc("/openapi.json", {
  openapi: "3.0.0",
  info: { title: "Tasks API", version: "1.0.0" },
});
You hand in: /openapi.json lists every route, and you can log in and try a protected route from the docs page. Start your answer in README.md with the line Bonus 8: OpenAPI and a docs page.

Bonus 9: Roles (RBAC) 5+ points
Add an admin role and an admin-only route.

Add a role column to users: user by default, or admin.
Make the role available in your auth middleware next to userId: read it from the users table, or, if you did the JWT bonus, from a claim you add in signToken. RBAC does not need JWT.
Write requireRole(...roles) as a middleware: 401 if nobody is logged in, 403 if the role is not allowed.
Add GET /api/admin/users for admins only. Choose how an admin comes to exist (a seed script or an ADMIN_EMAIL setting) and explain it.
Test all three outcomes: no token (401), a normal user (403), an admin (200).
requireRole (tested)

const requireRole = (...roles: Role[]): MiddlewareHandler<Env> =>
  async (c, next) => {
    const role = c.get("role");
    if (!role) return c.json({ error: "unauthenticated" }, 401);
    if (!roles.includes(role)) return c.json({ error: "forbidden" }, 403);
    await next();
  };
You hand in: the three tests, and a README paragraph on 401 versus 403. Start your answer in README.md with the line Bonus 9: Roles (RBAC).

Bonus 10: Logging and request ids 5+ points
Every request leaves one JSON log line, and every response carries a request id that also appears in error bodies.

Write a middleware that records the time, awaits next(), then logs { method, path, status, ms } as one JSON line.
Create an id with crypto.randomUUID(), set it as the x-request-id response header, and add it to the log line.
Add the same id to the body of your 500 and 404 errors.
Check that no log line contains a password or a token, and say how you checked.
log middleware (tested)

app.use("*", async (c, next) => {
  const start = performance.now();
  await next(); // run the route first, then log
  console.log(JSON.stringify({
    method: c.req.method, path: c.req.path,
    status: c.res.status, ms: Math.round(performance.now() - start),
  }));
});
You hand in: a pasted log excerpt in the README and a test that the header is present. Start your answer in README.md with the line Bonus 10: Logging and request ids.

Bonus 11: Health, readiness and configuration 5+ points
Health checks for a platform, and one validated configuration object instead of loose Deno.env.get calls.

GET /healthz answers 200 when the process is up. GET /readyz runs SELECT 1 on the database and answers 503 when it fails.
Create src/config.ts: read PORT, DATABASE_URL, JWT_SECRET and APP_ENV once, validate them with Zod, and stop at start-up with a clear message when one is missing or wrong.
In production refuse the default dev-secret secret.
Make a .env.production and .env.test and start with deno run --env-file=.env.production ...; add the commands to deno.json tasks.
readyz (tested)

app.get("/readyz", async (c) => {
  try {
    await db.run(sql`SELECT 1`);
    return c.json({ ready: true });
  } catch {
    return c.json({ ready: false }, 503);
  }
});
You hand in: tests for both routes, and a test that bad configuration is refused. Start your answer in README.md with the line Bonus 11: Health, readiness and configuration.

Bonus 12: File upload 5+ points
Attach an image to a task and download it again.

Add a nullable attachment column. POST /api/tasks/:id/attachment reads the form with c.req.parseBody().
Check that it is a File (400), at most 1 MB (413) and image/png or image/jpeg (415).
Save it with Deno.writeFile under a generated name (crypto.randomUUID()), never under the user's file name. Keep the folder out of Git.
GET /api/tasks/:id/attachment returns the bytes with the right content-type, only to the owner.
Test with FormData and new File([...], "a.png", { type: "image/png" }).
validation (tested)

const f = (await c.req.parseBody())["file"];
if (!(f instanceof File)) return c.json({ error: "file required" }, 400);
if (f.size > 1_000_000) return c.json({ error: "too large" }, 413);
if (!["image/png", "image/jpeg"].includes(f.type)) {
  return c.json({ error: "type not allowed" }, 415);
}
You hand in: tests for the three failures and for a successful upload and download. Start your answer in README.md with the line Bonus 12: File upload.

Bonus track: Live and background
Bonus 13: WebSocket live updates 5+ points
A browser that has the task list open sees a change made from another tab at once.

GET /ws?token=...: check the token before calling Deno.upgradeWebSocket (401 otherwise), the same way requireAuth does. A browser cannot set headers on a WebSocket, so the token travels in the query.
Keep a Map<number, Set<WebSocket>>: user id to that user's sockets. Add on onopen, remove on onclose.
After a create, update or delete, send { type, task } as JSON to that user's sockets only, never to everyone.
Show it working with the given UI or a small client script, and write down what you observed.
authenticate, then upgrade (tested)

app.get("/ws", async (c) => {
  const userId = await userIdFromToken(db, c.req.query("token") ?? "");
  if (userId === null) return c.text("Unauthorized", 401);
  const { socket, response } = Deno.upgradeWebSocket(c.req.raw);
  socket.onopen = () => clients.add(socket); // better: keyed by userId
  socket.onclose = () => clients.delete(socket);
  return response;
});
You hand in: a test that a bad token gets 401, and a recording or description of two tabs updating. Start your answer in README.md with the line Bonus 13: WebSocket live updates.

Bonus 14: A background job with Deno.cron 5+ points
A scheduled job that deletes tasks that were done more than 30 days ago.

Write the work as a plain function purgeOldDone(db, days) and test it directly (insert old and new rows, run it, check which remain).
Register it with Deno.cron("purge", "0 3 * * *", () => purgeOldDone(db, 30)) in main.ts. Run the server with --unstable-cron (add it to your dev and start tasks).
Make the job idempotent: running it twice changes nothing the second time.
Log how many rows each run removed.
registration (tested)

// run with: deno run -A --unstable-cron src/main.ts
Deno.cron("purge old done tasks", "0 3 * * *", async () => {
  const removed = await purgeOldDone(db, 30);
  console.log(JSON.stringify({ job: "purge", removed }));
});
You hand in: the unit test of purgeOldDone, and the cron line running (use "* * * * *" briefly and paste the log). Start your answer in README.md with the line Bonus 14: A background job with Deno.cron.

Bonus 15: Rate limit on login 5+ points
After 5 failed logins for one email within a minute, answer 429 with a Retry-After header.

Keep a Map from email to { count, resetAt } (or use Deno KV so it survives a restart).
On a failed login, count it. Before checking the password, if the count is 5 or more and the window is still open, answer 429.
A successful login clears the counter. An old window starts again from 0.
Test: five failures, then the sixth gets 429 and a Retry-After value, even with the right password.
the idea (tested)

const fails = new Map<string, { n: number; reset: number }>();

function tooMany(key: string, max = 5) {
  const e = fails.get(key);
  return !!e && e.reset > Date.now() && e.n >= max;
}
function recordFailure(key: string, windowMs = 60_000) {
  const e = fails.get(key);
  if (!e || e.reset < Date.now()) fails.set(key, { n: 1, reset: Date.now() + windowMs });
  else e.n++;
}
You hand in: the test, and a README note on what this does not protect against (several servers, many emails). Start your answer in README.md with the line Bonus 15: Rate limit on login.

Bonus 16: A cache with Deno KV 5+ points
Cache GET /api/tasks/:id for 60 seconds and clear the cache entry when the task changes.

Open KV once: const kv = await Deno.openKv(). Run with --unstable-kv (add it to your tasks).
On a read: kv.get(["task", userId, id]). A hit returns the value; a miss loads from the database, then kv.set(key, row, { expireIn: 60_000 }).
Include the user id in the key, so one user can never get another user's cached task.
On update and delete, kv.delete(key). Test that a changed task is not served stale, and count database reads to show the cache hit.
get or load (tested)

async function getCached(id: number) {
  const hit = await kv.get<Task>(["task", id]);
  if (hit.value) return hit.value;
  const row = await loadFromDb(id);
  await kv.set(["task", id], row, { expireIn: 60_000 });
  return row;
}
// on update or delete: await kv.delete(["task", id]);
You hand in: tests for a hit, for invalidation, and for the key including the user. Start your answer in README.md with the line Bonus 16: A cache with Deno KV.

Bonus track: Ship it
Bonus 17: Docker 5+ points
An image that builds and runs the API, with the database on a volume so that data survives a restart.

Write the Dockerfile below and a .dockerignore (ui, tests, *.db, .env).
docker build -t tasks-api . then docker volume create tasksdata and docker run -d --rm -p 8000:8000 -v tasksdata:/data tasks-api.
Register a user, stop the container, start it again, and show that registering the same email now answers 409: the data is still there.
Show the image size and say one thing you did (or could do) to make it smaller. Dependencies are copied and cached before the source, so a code change does not download them again.
Dockerfile (tested: builds, runs and keeps the data)

FROM denoland/deno:2.6.3
WORKDIR /app
COPY deno.json deno.lock* ./
COPY src ./src
RUN deno cache src/main.ts
RUN mkdir /data && chown deno:deno /data
USER deno
ENV DATABASE_URL=file:/data/tasks.db PORT=8000
EXPOSE 8000
CMD ["run", "--allow-net", "--allow-env", "--allow-read", "--allow-write", "--allow-ffi", "--allow-sys", "src/main.ts"]
You hand in: the commands and a curl output against the container in the README. More points for running as a non-root user (the file above does) and for explaining each permission flag. Start your answer in README.md with the line Bonus 17: Docker.

Bonus 18: Continuous integration 5+ points
Every push runs formatting, lint, type-check and the tests automatically.

On GitHub create .github/workflows/ci.yml (below). On GitLab create .gitlab-ci.yml with the denoland/deno:2.6.3 image and the same four commands as script.
Push. Open the Actions (or Pipelines) page and wait for a green run.
Make a test fail on purpose in a branch, show the red run, then fix it.
Put a link to a green run in the README.
ci.yml

name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: denoland/setup-deno@v2
        with:
          deno-version: v2.x
      - run: deno fmt --check
      - run: deno lint
      - run: deno task check
      - run: deno task test
You hand in: a link to one green and one red run. We could not run your hosting account for you, so describe what you did in your log. Start your answer in README.md with the line Bonus 18: Continuous integration.

Bonus 19: Deploy 5+ points
Put the API on the internet with Deno Deploy.

A file database cannot live on Deno Deploy (the disk is not kept). Use a hosted libSQL database (Turso has a free plan): pass its URL and token from environment variables to createClient({ url, authToken }).
Create an account and an application with deno deploy create (it asks questions), set the environment variables in the dashboard, and deploy with deno deploy --prod.
Open the public URL, register and log in with curl, and put the commands and outputs in the README.
Never put the secrets in Git.
You hand in: a public URL that answers /health, and a description of the steps. This bonus needs an account and was not tested for you, so the log of what went wrong and how you solved it matters most. Start your answer in README.md with the line Bonus 19: Deploy.

Bonus 20: Git repository 5+ points
Keep the project in a Git repository on GitHub or GitLab and give the instructor access as announced in CATS. Put the link in README.md.

A .gitignore that leaves out .env, *.db, node_modules and uploads/.
It must run after git clone and deno task test on a machine that has only Deno.
Commit in steps over several days: at least five commits (more is better) with messages that say what changed. One commit with everything earns little, and it makes it hard to see that the work is yours.
You hand in: the link, and a history that shows the steps of this guide. Start your answer in README.md with the line Bonus 20: Git repository.

The slides, topic by topic
Everything in this week's slides is used somewhere in this assignment: either in the required part or in a bonus.

In the slides	Where it is in this assignment
Deno basics, permissions, tasks, project structure	R1, Bonus 17
Hello HTTP, routing with Hono, middleware	R3, R4
Config and environment, .env	R1 (given), Bonus 11
Logging	Bonus 10
Testing with deno test, end-to-end testing	R7
SQL refresher, schema design, DB choices	R2, Bonus 6 (option A)
Connection pooling	Bonus 6
Migrations (strategy and Drizzle)	Bonus 1
Drizzle schema, CRUD, query builders	R2, R4
Pagination	R6
Soft delete, transactions	Bonus 2
Relations, joins, the N+1 problem	Bonus 3
Validation with Zod, error handling	R5
Logging in, passwords and the auth middleware	R3
JWT	Bonus 7
RBAC	Bonus 9
REST conventions, status codes	R4, R5
OpenAPI documentation	Bonus 8
SQL injection defence	R4
Indexes and performance	Bonus 4
Caching (Deno KV)	Bonus 16
File upload	Bonus 12
WebSocket and realtime	Bonus 13
Background jobs and scheduling	Bonus 14
Observability, health checks	Bonus 10, Bonus 11
Rate limiting	Bonus 15
Seed data and fixtures	Bonus 5
CI/CD, lint and test automation	Bonus 18
Docker, Deno Deploy	Bonus 17, Bonus 19
Submit your work
Put your project in one folder named assignment5, zip it, and upload the zip to the Assignment 5 entry on CATS before the deadline shown there. Leave out .env, every *.db file, uploads/ and node_modules. The zip holds your source, your tests, deno.json and README.md, and the files of the bonuses you claim (for example Dockerfile and .github/). A repository link is not required: it is Bonus 20. Write your full name and student number at the top of README.md and in a comment at the top of each source file. The project must run after deno task dev and pass deno task test on a machine that has only Deno.

Checklist
Check each item before you upload.

[ ] The project is made from the starter, and deno task dev starts it (R1).
[ ] deno task check, deno fmt --check and deno lint report no problems (R1).
[ ] The tasks table exists in schema.ts and in migrate(), and they agree (R2).
[ ] Register and login work; the password is stored as a bcrypt hash; login returns a session token (R3).
[ ] requireAuth protects every /api route (R3).
[ ] Tasks CRUD works, a user never sees another user's task, and no SQL is built by joining strings (R4).
[ ] Every body and query is validated with Zod; every failure uses the same error shape (R5).
[ ] GET /api/tasks supports page, limit and status (R6).
[ ] deno task test runs at least 10 tests and all pass (R7).
[ ] README.md has the design section, a curl example with real output for every route, and your own log (R8).
[ ] Your name and student number are at the top of README.md and of every source file.
[ ] Each bonus I claim has its own heading Bonus N: Title in README.md, with the proof asked for.
[ ] Everything is in one assignment5 folder, without .env, *.db, uploads/ and node_modules, zipped and uploaded to CATS.
Rules that apply
Late work. Up to 3-4 hours after the deadline is accepted without penalty. After that, 25% is deducted for each day, and late work is accepted until the end of the third day after the deadline. Work submitted later is graded out of 0.
AI tools. AI coding assistants are allowed. You must be able to explain and defend every line of code and every sentence you submit. Work in which your own effort cannot be seen earns no points, and presenting work you cannot explain as your own is academic dishonesty.
Claiming a bonus. Say which bonuses you did in your own README.md, each with a heading Bonus N: Title as shown in its section. A bonus you do not claim is not graded.
Secrets. Never put a real password or secret in the zip or in a repository. Use the environment, and give .env.example placeholders only.
Troubleshooting
What you see	Why, and what to do
PermissionDenied: Requires net access	Deno asks for permission. The tasks in deno.json already pass -A; run the task, not a bare deno run.
SQLITE_ERROR: no such table: tasks	The table is in schema.ts but not in migrate(). Add it there too, and delete the old .db file.
Every created task has the same createdAt	The default was written in JavaScript (Date.now()), which runs once at start-up. Use a SQL default, as the users table does.
error.errors is empty or undefined	In Zod 4 the list is error.issues. Prefer safeParse and read result.error.issues.
A test passes alone but fails with the others	Tests share a database. Use freshApp() in every test so each starts empty.
401 right after a login that worked	The token is unknown or expired, so userIdFromToken returned null. Check that you send Authorization: Bearer <token> with the exact token, and that the clock did not pass the one-hour expiry.
Tables vanish after a transaction in a test	An in-memory libSQL database starts empty again after a transaction. Use a temporary file database, as the given freshApp() does.
Requires --unstable-kv or --unstable-cron	Deno KV and Deno.cron are unstable APIs. Add the flag to the dev, start and test tasks that need it.
SEN0415 Advanced Web Programming, İstanbul Kültür University.
```

---

## 16. Windows ikinci kalite doğrulaması ve Bonus 1 güvenli hazırlık — v0.5 (21.11.2026)

### 16.1 Kanıtlanan kalite çıktısı (kullanıcının ekranından)

- `deno fmt` bir React TSX dosyasını biçimlendirdi. Sonraki `deno fmt --check`: **Checked
  20 files**.
- `deno lint`: **Checked 13 files**, hata mesajı yok. Önceki altı `jsx-button-has-type`
  hatası giderildi.
- `deno task check`: TypeScript kaynak/test denetimi tamamlandı, hata görülmedi.
- `deno task test`: **3 passed, 0 failed**. Bunların ikisi SQLite tests, biri health test.
  `auth_test.ts` ve `tasks_test.ts` içinde **0 test** var.
- `deno task dev` ve `/health`: önceki Windows ekranında HTTP sunucusu ve `{"ok":true}`
  görüldü. Yeni kod yazıldığında yeniden denenmeli.
- VS Code **Problems 40** rozeti de görüntüde duruyor; bu editör uyarılarının içeriği
  paylaşılmadığından, kökeni ve önemi **bilinmiyor**. Terminalin yeşil olması bu uyarıları
  otomatik açıklamaz.

### 16.2 Bonus 1 ilk işlem — v0.5 kodu

**Bu sürümün değişen dosyaları:** `drizzle.config.ts` **(yeni)**, `deno.json` (2 Drizzle
CLI görevi + 2 import), `README.md` (gerçek lint sonucu + migration geçiş güvenliği),
`docs/ASSIGNMENT5_MASTER_PLAN.md`. `src/db.ts` ve `src/schema.ts` **özellikle
değiştirilmedi**: mevcut üç testi kırmamak ve gereksinimin ilk migration'ının eski
başlangıç şemasını tam temsil etmesini sağlamak için.

**Kesin çalıştırma sırası — proje kökünde PowerShell:**

```powershell
# İsteğe bağlı ilk Git commit'ini kendi gerçek kimliğinle oluştur; .env/tasks.db dahil etme.
# İlk Drizzle migration'ı üreten komut (veritabanını değiştirmez):
deno task db:generate
Get-ChildItem drizzle -Recurse
Get-Content drizzle\0000_*.sql

# Yukarıdaki çıktıları doğrulamadan ve mevcut SQLite dosyasını güvenli
# taşımadan bu komutu ŞİMDİLİK ÇALIŞTIRMA:
# deno task db:migrate
```

**Neden burada duruyoruz?** Hocanın B1 yönergesi ilk migration'ı **Drizzle Kit gerçekten
üretmeli** diyor. Bu çalışma kabuğunda Deno yok, ağdan kurulamadı; sahte `0000_*.sql` ve
Drizzle JSON snapshot dosyaları oluşturulmadı. Kullanıcının Windows'u Deno 2.9.7
çalıştırabiliyor. Drizzle Kit orada ilk migration'ı üretince bunu kaynakta koruyacağız;
**sonra** `dueDate` gibi opsiyonel ve NULL kabul eden gerçek bir alan değişikliği yapıp
ikinci `ALTER TABLE` migration'ını üreteceğiz. İki gerçek dosya oluşunca eski el yazısı
`migrate()` yerine Drizzle migrator kullanılacak.

**Önemli güvenlik kararı (ADR-016):** Kullanıcının klasöründe `tasks.db` mevcut, çünkü
starter'ın `migrate()` fonksiyonu zaten tabloları oluşturmuş. Drizzle'ın ilk migration'ını
bu veritabanına doğrudan uygulamak `table already exists` hatası oluşturabilir. Dosya
yedeklenmeden silinmeyecek; güncel SQLite DB vs migration journal ayrı ele alınacak. İlk
generate komutu DB'nin verilerini silmez.

**Bonus ilerlemesi:** B1 = **yalnız config ve generate komutu hazır**; **0/2 migration**,
bonus henüz kazanılmış değil. R1 testleri önceki v0.4'ten yeşil; v0.5 için yeni yerel
komutlar çalıştırılmadı.

---

## 17. Windows migration doğrulaması ve GitHub başlangıcı — v0.6 (21.11.2026)

### 17.1 Kullanıcının gerçekten çalıştırdığı komutlar

- `deno fmt`: README ve docs MD tekrar formatlandı; `Checked 21 files`.
- `deno task check`: `src/*.ts tests/*.ts` kapsamındaki dosyalar hata vermedi.
- `deno lint`: `Checked 14 files`, hata yok.
- `deno task test`: **3 passed / 0 failed**: DB 2, health 1; `auth_test.ts` ve
  `tasks_test.ts` henüz **0 test**.
- `deno task db:generate`: **başarılı**; çıktı `3 tables`, `sessions 3 columns`,
  `tasks 6 columns`, `users 4 columns`, `users` için 1 unique index ve beklenen 2 FK.
- Üretilen dosyalar: `drizzle/0000_common_crusher_hogan.sql`,
  `drizzle/meta/0000_snapshot.json`, `drizzle/meta/_journal.json`.
- Kullanıcının yapıştırdığı SQL'de `sessions`, `tasks`, `users` tabloları,
  `users_email_unique` indeksi, `tasks_status_check` ve `tasks_priority_check` CHECK
  kısıtları var. `tasks.created_at` SQL `strftime('%s','now')` varsayılanını kullanıyor.
- **Kesin sınır:** `db:generate` yalnızca dosya üretir. `deno task db:migrate`
  **çalıştırılmadı**; Drizzle migrator ile temiz DB, ikinci migration ve veri korunumu
  testleri hâlâ açık. B1 **henüz tamamlanmadı**.

### 17.2 GitHub başlangıcı — Bonus 20 (hazırlık, henüz kazanılmadı)

**Karar (ADR-016):** GitHub'a ilk anlamlı commit **şimdi** atılacak. Git geçmişi geriye
dönük uydurulmayacak. İlk commit'te mevcut starter + R2 + üretilmiş ilk migration ve hazır
CI iskeleti aynı başlangıç durumu olarak kaydedilir. Sonraki ayrı işler için **gerçekten**
4+ yeni anlamlı commit atılır. `README.md` içine gerçek URL, öğretmen erişimi ve kanıtlar
ancak doğrulanınca yazılır.

**Git öncesi doğrulama:**

```powershell
# Mevcut proje kökünde, en içteki assignment5 klasöründe
Get-Location
git --version
git status
# 'not a git repository' hatası varsa yalnız bir kez:
git init -b main
# Aşağıdakilerin ikisi de .gitignore kapsamında olmalı:
git check-ignore -v .env tasks.db
# Gereken migration dosyalarını doğrula:
Get-ChildItem drizzle -Recurse
```

**İlk commit:**

```powershell
git add .
git status --short
git diff --cached --name-only
# ÖN KOŞUL: .env, tasks.db, *.db-*, node_modules/, uploads/ staging'de YOK;
#          drizzle/0000_*.sql ve drizzle/meta/* staging'de VAR.
git commit -m "chore: initialize Deno Tasks API and baseline migration"
git branch -M main
```

**Uzak depo:** GitHub web arayüzünden `sen0415-tasks-api` adında yeni bir depo oluştur.
İlk oluştururken README/.gitignore/lisans ekleme (mevcut yerel dosyalarla çift başlangıç
olmasın). İlk etapta **Private** seçimi; hocanın duyurduğu GitHub hesabına erişim vermek
gerektiğinde repo **Settings → Collaborators** bölümünden davet et. URL'yi gerçek
kullanıcı adına göre değiştirdikten sonra:

```powershell
git remote add origin https://github.com/<GITHUB_KULLANICI_ADI>/sen0415-tasks-api.git
git push -u origin main
```

`origin` zaten varsa `git remote -v` ile incele; yanlış URL varsa
`git remote set-url origin <GERCEK_REPO_URL>` kullan. Push sonrası **Actions** sekmesinde
`fmt`, `lint`, `check`, `test` sonucu kontrol edilir. B18 için **ilk başarılı workflow**
ve yönergede istenen hata örneği ayrıca kanıtlanacaktır; başarısızsa hata metni günlüğe
kaydedilir.

**GitHub'da bulunması gerekenler:** `src/`, `tests/`, `ui/`, `drizzle/` + `meta/`,
`drizzle.config.ts`, `deno.json`, `deno.lock`, `.github/workflows/ci.yml`, `.gitignore`,
`.env.example`, `README.md`, `docs/`. **Bulunmaması gerekenler:** `.env`, `tasks.db`,
diğer `*.db`, `node_modules`, `uploads/`, gerçek parola veya token.

**B20 kalite ölçütleri:** Repo erişilebilirliği, en az beş _gerçek_ anlamlı commit, gizli
veri sızmaması, `git clone` sonrası yalnız Deno ile `deno task test` geçmesi ve hocaya
erişim. **Şu an:** 1 doğrulanmış yerel commit (`48b286f`) / repo URL doğrulanmadı / CI
koşusu yok; durum 🟡.

**Takip:** İlk push sonrası gerçek commit SHA, uzak URL, CI koşu sonucu, hata/çözüm ve
`README.md` Bonus 20 kaydı eklenerek v0.7 hazırlanacak. Burada verilmemiş bir GitHub
kullanıcı adı, repo adresi veya öğretmen hesabı **tahmin edilmez**.

## 18. GitHub ilk commit gerçekleşti, push URL hatası — v0.7 (21.11.2026)

**Kullanıcının PowerShell çıktısıyla doğrulanan:**

- `deno fmt` Drizzle meta JSON ve README dosyalarını biçimlendirdi; `deno fmt --check` 24
  dosya ile başarılı.
- `deno lint` 14 dosyada temiz; `deno task check` hatasız; `deno task test` sonucunda
  `3 passed | 0 failed`.
- `git add .` başarıyla tamamlandı; Windows'taki `LF will be replaced by CRLF` uyarıları
  satır sonu dönüştürmesiyle ilgili, commit'i engellemedi.
- `git status --short` 27 yeni dosya gösterdi: `.github/workflows/ci.yml`, SQL migration,
  Drizzle snapshot ve diğer proje dosyaları dahil. Liste `.env`, `tasks.db` veya
  `node_modules` **içermiyor**. Bu, sadece gösterilen staging listesinin kanıtıdır; ayrıca
  `git check-ignore -v .env tasks.db` ile kontrol edilebilir.
- İlk Git commit **başarıyla oluşturuldu**: `48b286f`
  (`chore: initialize Deno Tasks API and baseline migration`), 27 dosya. **Bir anlamlı
  commit** mevcut.
- `git remote add origin https://github.com/<KULLANICI_ADIN>/sen0415-tasks-api.git` örnek
  metni aynen kullandığı için `git push -u origin main` **HTTP 400 ile başarısız**. Bu,
  Deno veya SQL hatası değildir. GitHub repo varlığı ve erişim yetkisi henüz doğrulanmadı.

**Çözüm (yerel PowerShell; mevcut commit korunur):**

```powershell
git remote -v
# Önce https://github.com/new üzerinde sen0415-tasks-api reposunu gerçek hesapta oluştur;
# var olanı tekrar oluşturma; başlangıçta ek README/.gitignore/license seçme.
# Repo sayfası -> Code -> HTTPS -> gerçek URL'yi kopyala.
git remote set-url origin https://github.com/GERCEK_KULLANICI_ADI/sen0415-tasks-api.git
git remote -v
git push -u origin main
```

`GERCEK_KULLANICI_ADI` **yer tutucudur**, aynen yazılmamalıdır. Önerilen görünürlük
`Private`; gerekirse hocaya collaborator izni. İşlem sonrası `git status -sb`, GitHub
repository sayfası ve Actions koşusu doğrulanacak. **GitHub'a push başarılı olduğunu
söylemek için başarı mesajı görülmelidir.**

**Sıradaki kayıt:** remote gerçek URL (gizli bilgi yoksa), ilk push sonucu, Actions
fmt/lint/check/test ve varsa hata logu. İkinci migration ve migrator adımı hâlâ beklemede;
mevcut `tasks.db` üzerinde `db:migrate` çalıştırılmayacak.

## 19. GitHub repo bağlantısı doğrulandı, yanlış `origin` düzeltmesi — v0.8 (21.11.2026)

**Doğrulanmış yeni bilgiler:** GitHub bağlantısıyla `TUGW59/sen0415-tasks-api` deposu
sorgulandı; depo **mevcut**, varsayılan dalı `main`, görünürlüğü **public**, klon URL'si
`https://github.com/TUGW59/sen0415-tasks-api.git`. Bağlı hesapta push yetkisi görülüyor.
Sorgu sırasında repo boyutu **0**; yerel commit henüz GitHub'a yüklenmiş olarak
kanıtlanmadı.

**Yerel hata:** Kullanıcı yanlışlıkla Markdown/yer tutuculu
`https://github.com/<KULLANICI_ADIN>/sen0415-tasks-api.git` ifadesini `origin` olarak
girmiş; `git push -u origin main` HTTP 400 ile sonuçlandı. İlk yerel commit `48b286f`
**başarılı ve korunmuş**; yeniden init/add/commit gerekmiyor.

**Doğru PowerShell adımları:**

```powershell
git remote set-url origin https://github.com/TUGW59/sen0415-tasks-api.git
git remote -v
git push -u origin main
git status -sb
```

**Güvenlik ve teslim kontrolü:** Public repo, önceki Private önerisinden farklıdır;
isteniyorsa GitHub **Settings → General → Danger Zone → Change repository visibility**
altında Private yapılabilir. Push sonrası repo dosyalarında `.env` ve `tasks.db`
bulunmadığı ayrıca kontrol edilecek. `LF/CRLF` mesajları Windows satır sonu uyarılarıdır,
push başarısızlığının sebebi değildir. **CI koşusu ve Bonus 18/20 henüz doğrulanmadı**.
Deno/SQL tarafında son doğrulama `3 passed, 0 failed`, `fmt/lint/check` temiz.

---

## 20. GitHub ilk push başarılı — v0.9 (21.11.2026)

**Kaynak:** Kullanıcının PowerShell ekran görüntüsü; ayrıca GitHub bağlı hesap üzerinden
commit doğrulaması.

- `git remote set-url origin https://github.com/TUGW59/sen0415-tasks-api.git`
  çalıştırıldı.
- `git remote -v`: fetch ve push URL'leri aynı ve doğru.
- `git push -u origin main`: `[new branch] main -> main`; `main` uzak `origin/main` dalını
  izliyor.
- İkinci `git push -u origin main`: `Everything up-to-date` — beklenen, hata değil.
- Uzak GitHub commit doğrulandı:
  [`48b286f`](https://github.com/TUGW59/sen0415-tasks-api/commit/48b286f6497f51e5ad091dd87de182206d465824),
  `chore: initialize Deno Tasks API and baseline migration`.
- Repo adresi: `https://github.com/TUGW59/sen0415-tasks-api`; GitHub sorgusunda görünürlük
  **public**. Bu durumda öğretmen erişimi açısından ayrı erişim daveti gerekmeyebilir;
  ödev politikasına göre kararlaştırılacak.
- Push öncesindeki yerel kalite sonuçları: `deno fmt --check` başarılı, `deno lint`
  başarılı, `deno task check` başarılı, `deno task test` **3 passed, 0 failed**.
- İlk SQL migration dosyası üretildi ve commit'e eklendi, ancak `db:migrate` ile **henüz
  uygulanıp doğrulanmadı**. **Bonus 1 tamamlandı denemez.**
- **GitHub Actions sonucu henüz doğrulanmadı**. İlk workflow koşusunun `fmt`, `lint`,
  `check`, `test` adımlarını ve sonuçlarını GitHub Actions üzerinden incele; Bonus 18 şu
  anda tamamlanmış sayılmaz.
- Bonus 20 için gerçek ilk commit doğrulandı (**1 / en az 5 anlamlı commit**); diğer
  commit'ler kod geliştikçe atılacak. **Bonus 20 de henüz tamamlanmadı.**

### Sıradaki net adımlar

1. `https://github.com/TUGW59/sen0415-tasks-api/actions` üzerinden ilk CI koşusunun
   sonucunu gör, hata varsa logunu kaydet. Çıktı yeşilse ekran görüntüsü veya workflow
   linkini README'ye ekle.
2. `git status -sb` ile yerel çalışma ağacını kontrol et;
   `docs/ASSIGNMENT5_MASTER_PLAN.md` güncellemesinin GitHub'dakiyle aynı tutulması
   gerekir.
3. Mevcut **`tasks.db` üzerinde** ilk migration'ı çalıştırma; tablolar `initDb` tarafından
   zaten oluşturulduğu için `CREATE TABLE` çakışır. Önce geçici, boş SQLite DB üzerinde
   ilk migration'ı uygula ve sorgu/test ile doğrula. Verilerin korunduğu ikinci şema
   değişikliğini bundan sonra ekle.
4. Ayrı, anlamlı kod değişikliğini kendi `git commit` mesajıyla kaydet ve `git push` yap.
   Yeni repository oluşturulmayacak.

**Durum:** Repo/ilk push ✅; yerel format/lint/check/3 test ✅; Github CI ⏳; B1 ikinci
migration ⏳; auth/tasks CRUD/test sayısı ⏳.

## 2026-11-22 - GitHub CI #3

- Commit b575928 was pushed successfully to main.
- Local validation: 42 tests passed; formatting, lint and type-check passed before the
  documentation update.
- GitHub Actions run 45008519948 failed during Format check.
- Cause: docs/ASSIGNMENT5_MASTER_PLAN.md was not formatted.
- Lint, type-check and tests were skipped in CI.
- Fix: reformat this document and push a documentation correction.
- CI re-verification pending.

---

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

## 2026-11-30 - Assignment 5 final verification

- Recovery clone: `C:\Users\EXCALIBUR\SEN0415-Recovery\assignment5`.
- Windows Deno fmt, lint and check passed; 44/44 tests passed.
- Seed verification: 2 demo users / 20 tasks on first run; 0 new records on second run.
- HTTP evidence: 16 live requests and responses captured; credentials redacted in README.
- Student attribution updated in 32 source files and README.
- Fifth commit `f5186ec` pushed successfully; GitHub CI run 46314786796 succeeded.
- Local package created as `assignment5_submission.zip`; actual archive inspection and
  CATS submission still pending.
- Previous README finalizer v1.8.1 could not match an outdated sentence and made no
  changes; the section-based v1.8.2 script fixes this documentation-only issue.
