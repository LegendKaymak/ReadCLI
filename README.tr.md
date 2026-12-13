<div align="center">

<img src="docs/library.png" alt="ReadCLI kitaplığı: blok karakterlerle çizilmiş bir sultan papağanı ve yanında okuma ilerlemesiyle beş kitap" width="760">

<h1>ReadCLI</h1>

Terminal için sakin bir kitap okuyucu.<br>
Windows CMD ve Linux · Node.js 18+ · bağımlılık yok

<a href="https://github.com/LegendKaymak/ReadCLI/archive/refs/heads/main.zip">ZIP indir</a>
&nbsp;·&nbsp;
<a href="README.md">English</a>
&nbsp;·&nbsp;
<a href="#tuslar">Tuşlar</a>

</div>

<br>

ReadCLI, en son okuduğun kitap seçili hâlde kitaplığınla açılır. **Enter**'a bastığında kaldığın sayfadasın. Siyah zemin, beyaz yazı; ekranda başka bir şey yok.

İlk açılışta kitaplıkta *Son Sefer* adlı kısa bir öykü bulunur; kendi kitaplarını eklemeden önce onunla deneyebilirsin.

## Başlarken

ZIP'i indir, çıkar ve o klasörde bir terminal aç.

**Windows** — `ReadCLI.cmd` dosyasına çift tıkla veya bir kitapla çalıştır:

```bat
ReadCLI.cmd "C:\Kitaplar\Gece Yolculuğu.epub"
```

**Debian / Ubuntu** — Node.js 18+ zaten kuruluysa ilk iki satırı atla:

```sh
sudo apt update
sudo apt install nodejs
node readcli.js
```

Diğer Linux dağıtımlarında da aynı `node readcli.js` komutu çalışır. Tam görünüm için en az **76 × 23** boyutunda UTF-8 bir terminal kullan.

## Okuma

<div align="center">
<img src="docs/reader.png" alt="ReadCLI okuma ekranı: Son Sefer öyküsünün 4 sayfadan 2. sayfası, ilerleme çubuğu ve kalan dakika" width="620">
</div>

<br>

Alt satır ne kadar ilerlediğini ve yaklaşık kaç dakika kaldığını gösterir (dakikada 220 kelime). Konumun her sayfa çevirişinde kaydedilir.

**Z** odak modunu açar: başlık, ilerleme çubuğu ve tuş ipuçları gizlenir, yalnızca metin kalır. **+** ve **−** ile sütunu genişletip daraltabilirsin.

## Kitap ekleme

Kitaplıkta **A**'ya bas ve dosya yolunu yapıştır. Komut satırından ekleyip okuyucuyu açmadan kitaplığı listelemek için:

```sh
node readcli.js "roman.epub" "notlar.md" "deneme.docx" --list
```

| Biçim | Ne görürsün |
| --- | --- |
| `.txt` `.md` | Metin olduğu gibi, Markdown işaretleriyle birlikte |
| `.epub` | Bölümler okuma sırasıyla (yalnızca DRM'siz kitaplar) |
| `.docx` `.html` `.htm` `.fb2` | Paragraf aralarıyla metin |

Metin dosyaları UTF-8, Windows-1254 veya BOM'lu UTF-16 LE olabilir. Resimler, dipnotlar ve karmaşık düzenler atlanır. PDF desteklenmez. Dosya başına sınır 32 MiB'tır; EPUB veya DOCX'ten açılan metin için de aynı sınır geçerlidir. Yalnızca güvendiğin dosyaları ekle.

<h2 id="tuslar">Tuşlar</h2>

| | Kitaplık | Okuma |
| --- | --- | --- |
| **↑ ↓** | Kitap seç | Sayfa çevir |
| **← →** | **→** kitabı açar | Sayfa çevir |
| **Enter** | Aç veya devam et | Sonraki sayfa |
| **Boşluk** | | Sonraki sayfa |
| **Home · End** | | İlk · son sayfa |
| **G** | | Sayfaya git |
| **/** | Başlık ara | Metinde ara |
| **N** | | Sonraki sonuç |
| **B** | | Bu sayfaya isteğe bağlı notla ayraç ekle |
| **M** | | Ayraçları listele: gitmek için numara, silmek için eksi numara |
| **F** | Yıldız ekle veya kaldır | |
| **S** | Yalnızca favoriler / tüm kitaplar | |
| **P** | Sultan papağanı portresi | |
| **Z** | | Odak modu |
| **Esc** | Başlık aramasını temizle | Kitaplığa dön |
| **K** | | Kitaplığa dön |
| **+ −** | | Sütunu genişlet · daralt |
| **?** | Yardım | Yardım |
| **Q** | Çık | Çık |

## Sultan papağanı

Kitaplık, blok karakterlerle çizilmiş bir sultan papağanının yanında durur. Elle hazırlanmış üç boyutu vardır ve ReadCLI pencerene sığan en büyüğünü seçer; özgün çizim için yaklaşık **101 × 36** gerekir. Portreyi tek başına görmek için **P**'ye bas; bu görünümde özgün boyut için **65 × 36** yeterlidir. Geri dönmek için yine **P**.

Başlık yerine kendi çizimini kullanmak için en fazla altı satırlık ASCII'yi kitaplık klasörüne `logo.txt` olarak kaydet. 60 sütun civarı en iyi sonucu verir.

## Kitaplığın nerede

| Sistem | Klasör |
| --- | --- |
| Linux | `~/.readcli` |
| Windows | `%USERPROFILE%\.readcli` |

Klasörde her kitabın düz metin kopyası, ayraçların, yıldızların ve konumların bulunur. Kitaplığını başka bir bilgisayara taşımak için bu klasörü kopyala. Başka bir yerde tutmak istersen `READCLI_HOME` değişkenini ayarla. Orijinal dosyaların hiç değişmez; biçimlendirmeleri için onları sakla. Aynı kitaplığı iki ReadCLI penceresinde aynı anda açma.

İlk açılışta `.readcli` klasörü henüz yoksa ve eski bir `.pagehaven` kitaplığı varsa ReadCLI onu kopyalar.

## Testler

```sh
node test.js
```

Testler geçici bir kitaplıkta çalışır; tüm aktarma biçimlerini, üç portre boyutunu, yıldızları, sayfa gezinmesini ve kaldığın yerden devam etmeyi kapsar.

<br>

<div align="center"><sub>ReadCLI · By LegendKaymak</sub></div>
