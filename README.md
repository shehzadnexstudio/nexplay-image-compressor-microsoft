# Image Compressor by Nex Play — Microsoft Store package (Electron AppX route)

PWABuilder ka Windows package baar-baar silent fail ho raha tha, file mil hi
nahi rahi thi. Ye folder dusra free route hai: wahi tool Electron app ke roop
me band karke `electron-builder` ke `appx` target se asal Microsoft Store
package (`.appx`) banata hai. Package GitHub Actions ke free
`windows-latest` runner par banta hai.

**Sach pehle:** is folder me package abhi bana nahi hai. Package tabhi bana
mana jayega jab GitHub Actions workflow chal kar artifact de aur `.appx` file
verify ho jaye. Yahan koi payment, certificate kharidna, GitHub push ya
Partner Center submit nahi hua hai.

## Exact Store identity (Partner Center se, badalna mat)

| Field | Value |
| --- | --- |
| Product ID | `9N2CQ0T1ST8V` |
| Package/Identity/Name (`appx.identityName`) | `SelfEarningZone.ImageCompressorbyNexPlay` |
| Package/Identity/Publisher (`appx.publisher`) | `CN=ADBF9F7D-BF5C-44CE-86AD-3D6D0C8D9D7B` |
| Package/Properties/PublisherDisplayName (`appx.publisherDisplayName`) | `Self Earning Zone` |
| Display name (`appx.displayName`) | `Image Compressor by Nex Play` |
| Application ID (`appx.applicationId`) | `SelfEarningZone.ImageCompressorbyNexPlay` |
| Version | `1.0.0` (package me `1.0.0.0` banega; 4th part Store ke liye `0` rehta hai) |
| Live PWA (alag chalta rahega) | https://shehzadnexstudio.github.io/nexplay-image-compressor/ |

Ye identity values `package.json` ke `build.appx` me exact dali hui hain.
`npm run verify` chalane par ye sab, required files aur tile asset sizes
check ho jate hain.

## Do route ka sach comparison

### Route 1 — Electron + electron-builder AppX + GitHub Actions (pehle yehi)

- **Package:** ek unsigned `.appx` (x64) banta hai. PWA route wale
  `.msixbundle` + `.classic.appxbundle` is route me nahi hote; Partner Center
  me sirf ye ek `.appx` upload hoga.
- **Certificate:** kharidna nahi hai. MSIX/AppX package Microsoft Store
  certification ke dauran Microsoft khud re-sign karta hai.
- **Payment:** package banane ke liye koi payment nahi. GitHub Actions public
  repo par free hai; private repo par free minutes ki limit hoti hai.
- **ID / bank / tax:** package banane ke liye nahi chahiye. Partner Center me
  tax/payout page aaye to wo Shehzad ka apna step hai, wahan rukna hai.
- **First submission:** Partner Center draft pehle se bana hai (Pricing,
  Properties, Age ratings, Store listings complete; sirf Packages baki hai).
  Artifact milte hi wahi draft me package upload karke submit ho sakta hai.
- **App kaam:** tool ke local files (`app/index.html` aadi) package ke andar
  band hain, internet par nirbhar nahi. Photo device par hi compress hoti
  hai, upload nahi hoti. Sirf privacy policy link default browser me khulta
  hai.
- **Kami:** Electron ki wajah se package PWA package se bada hoga (lagbhag
  70–100 MB ke aas-paas). UI ya tool badle to naya version bana kar phir
  submit karna padega; Store update khud dega.

### Route 2 — Microsoft msstore CLI / official GitHub Action (PWA package)

- Microsoft ka official CLI hai aur PWA ke liye `msstore init <PWA URL>` aur
  `msstore package` support karta hai. Official GitHub Action
  (`microsoft/microsoft-store-apppublisher`, naya naam
  `microsoft/setup-msstore-cli`) runner par CLI install karta hai.
- **Lekin pehla package isse nahi banega.** Microsoft ke official docs ke
  hisab se CLI use karne ke liye Partner Center account ke saath Microsoft
  Entra ID tenant juda hona chahiye, sign-in Entra ID credentials se hota hai
  (normal Microsoft account / MSA se nahi), aur CI me tenant ID, seller ID,
  client ID aur client secret secrets ke roop me dene padte hain.
- Sabse badi shart: **app ki pehli publication Partner Center se complete
  honi chahiye.** Docs saaf kehte hain ki CLI se first publication nahi ho
  sakti; CLI baad ke updates automate karne ke liye hai. Hamara app abhi
  pehli baar bhi publish nahi hua hai, isliye ye route abhi atka rahega.
- **Faisla:** pehle Route 1 se package bana kar pehli submission complete
  karo. App live ho jaye, uske baad chaaho to Entra tenant jod kar msstore
  CLI se updates automate kar sakte hain.

PWABuilder par dobara time nahi lagana hai — uska package service silent fail
ho raha hai.

## Files

```text
package.json                              Electron + electron-builder config (identity yahi hai)
main.js                                   App window, local file load, save dialog, privacy link
preload.js                                Renderer ko koi system access nahi, sirf read-only info
app/index.html                            Tool ki copy (PWA folder se), professional English UI wahi
app/manifest.webmanifest                  Tool ki copy
app/offline.html                          Tool ki copy
app/icons/icon-192.png, icon-512.png      Tool ke icons ki copy
build/icon.png                            512x512 master icon (electron-builder .ico banayega)
build/appx/StoreLogo.png                  50x50 tile asset
build/appx/Square44x44Logo.png            44x44 tile asset
build/appx/Square150x150Logo.png          150x150 tile asset
build/appx/Wide310x150Logo.png            310x150 tile asset
scripts/verify-config.js                  Identity/files/assets local check (npm run verify)
.github/workflows/build-microsoft-appx.yml  windows-latest par package + artifact upload
```

### Assets note

Tile assets asal app icon (`microsoft-pwa/image-compressor/icons/icon-512.png`)
se resize karke banaye gaye hain. Wide tile me icon theme colour `#5B3DF5`
(manifest ka `theme_color`) ke canvas par beech me rakha hai. Icon badle to
ye chaaro file dobara banao aur `npm run verify` se size check karo.
electron-builder ke official docs ke hisab se AppX ke liye ye chaar file
`build/appx/` me exact naam aur size ke saath chahiye hoti hain.

### App files copy plan

`app/` ke andar PWA folder
(`workspace/tool-apps-publish/microsoft-pwa/image-compressor/`) se
`index.html`, `manifest.webmanifest`, `offline.html` aur dono icon copy kiye
gaye hain. Screenshots, `sw.js`, `worker.js` aur `wrangler.toml` Electron app
ke liye nahi chahiye, isliye copy nahi kiye. Live PWA apni jagah chalta
rahega. Tool ki UI me kabhi badlav ho to PWA folder aur is `app/` copy dono
jagah update karna hoga, warna dono version alag ho jayenge.

## Package banane ke steps (parent karega)

1. Is `microsoft-electron/` folder ko ek naye GitHub repo ka root bana kar
   push karo. (Agar bade repo ke andar subfolder rakho, to workflow file ko
   repo root ki `.github/workflows/` me le jao aur har step me
   `working-directory: microsoft-electron` jodo, artifact path bhi
   `microsoft-electron/dist/*.appx` kar do.)
2. GitHub repo me **Actions** tab kholo, **Build Microsoft Store AppX**
   workflow chuno aur **Run workflow** dabao. Push par bhi ye khud chalega.
3. Workflow `windows-latest` par `npm install`, `npm run verify` aur
   `npm run dist:win` (electron-builder `--win appx --x64`) chalayega.
   Koi signing certificate nahi lagega.
4. Run complete hone par artifact download karo:
   - **Artifact naam:** `microsoft-store-appx-image-compressor`
   - **Uske andar expected file:** `Image-Compressor-by-Nex-Play-1.0.0-x64.appx`
5. File verify karo: extension `.appx` ho, size 0 se bada ho (Electron
   package bada hota hai), aur file HTML/text na ho. Ye verify hue bina
   "package ban gaya" mat kaho.

Local test (kisi bhi computer par): `npm install`, phir `npm start` se app
khulega; sample image compress karke download dabao, Windows save dialog aana
chahiye. `npm run verify` bina install ke bhi chalta hai.

## Package milne ke baad Partner Center upload steps

1. Partner Center me **Image Compressor by Nex Play** (Product ID
   `9N2CQ0T1ST8V`) ka draft submission kholo.
2. **Packages** section me jao aur artifact se mili
   `Image-Compressor-by-Nex-Play-1.0.0-x64.appx` file upload karo.
3. Upload ke baad identity validation pass hona chahiye (identity name aur
   publisher upar wali table se exact match karte hain). Error aaye to exact
   error note karo, guess fix mat karo.
4. **Save** karo. Pricing (Free), Properties, Age ratings aur Store listings
   pehle se complete hain — ek baar phir dekh lo ki sab Complete dikh raha hai.
5. **Submit for certification** enable ho jaye to Shehzad ki haan ke baad hi
   submit karo.
6. Tax, bank, PAN, ID ya card wala page kahin aaye to wahi ruk jao — wo
   Shehzad khud secure tareeke se bharega. Free app ke liye payout setup ki
   zaroorat nahi padni chahiye.
7. Certification pass hone par hi app live mana jayega. Usse pehle "live"
   mat kaho.

Update ke liye: `package.json` me version badhao (jaise `1.0.1`), workflow
phir chalao, naya `.appx` nayi submission me upload karo.

## Official sources (2026-12-26 ko check kiye)

- electron-builder AppX config: https://www.electron.build/docs/appx
- electron-builder icons/AppX tile assets: https://www.electron.build/docs/features/icons-and-images/
- Microsoft: Store MSIX package re-sign hota hai, certificate nahi kharidna: https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/publish-first-app
- Microsoft: distribution path comparison (Store signing free): https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/choose-distribution-path
- msstore CLI prerequisites (Entra tenant, first publication Partner Center se): https://learn.microsoft.com/en-us/windows/apps/publish/msstore-dev-cli/overview
- msstore CLI commands (init/package PWA support, CI secrets): https://learn.microsoft.com/en-us/windows/apps/publish/msstore-dev-cli/commands
