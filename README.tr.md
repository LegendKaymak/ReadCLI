# ReadCLI
**By LegendKaymak**

Windows CMD ve Debian/Linux için çevrimdışı kitap okuyucu. Node.js 18 veya üstü gerekir. npm paketi gerekmez.

## Windows
ZIP arşivini çıkar. Gerekirse [Node.js LTS](https://nodejs.org/) kurup CMD'yi yeniden aç. Klasörde ReadCLI.cmd dosyasına çift tıkla veya CMD'de çalıştır.

    ReadCLI.cmd
    ReadCLI.cmd "C:\Kitaplar\Gece Yolculuğu.epub"

## Debian
Arşivi çıkar ve ReadCLI klasöründe terminal aç.

    sudo apt update
    sudo apt install nodejs
    node -v
    node readcli.js

Sürüm 18'den eskiyse güncel Node.js LTS kullan. Diğer Linux dağıtımlarında da Node.js ile aynı komut çalışır.

## Kullanım
A tuşuna basıp dosyanın tam yolunu yapıştır ve Enter'a bas. Birden fazla kitabı komut satırından da ekleyebilirsin.

    node readcli.js "roman.txt" "öyküler.docx" "kitap.epub"
    node readcli.js --list

Tuşlar için ? tuşuna bas veya help.txt dosyasını aç. En az 76 × 23 boyutunda UTF-8 terminal önerilir. Dar ekranlarda menü sonları kesilebilir. Arka plan siyah, yazılar beyazdır. Kalan süre dakikada 220 kelime üzerinden yaklaşık hesaplanır. Yüzde, ekrandaki sayfanın sonunu gösterir. Kitaplıkta ilerleme kitabı açtığında ve sayfa değiştirdiğinde güncellenir.

## Kitaplar ve gizlilik
TXT ve MD düz metin olarak okunur. HTML, HTM, FB2, DOCX ve DRM korumasız EPUB dosyalarından temel metin çıkarılır. Karmaşık düzenler, resimler, dipnotlar ve bazı özel biçimler kaybolabilir. PDF desteklenmez. UTF-8 önerilir. Windows-1254 ve UTF-16 LE (BOM) desteği vardır. Dosya başına 32 MiB sınır vardır. Yalnızca güvendiğin kitapları aç.

Metin kopyaları, ayraçlar ve konumlar kullanıcı klasöründeki .readcli altında tutulur. Windows'ta %USERPROFILE%\.readcli, Linux'ta ~/.readcli klasörünü yedekleyebilirsin. Aynı kitaplığı iki pencerede eşzamanlı düzenleme. Orijinal dosyalar değişmez. İlk boş açılışta örnek öykü eklenir.

Test için node test.js çalıştır.


İlk açılışta .readcli henüz yoksa eski .pagehaven kitaplığı otomatik olarak kopyalanır.

## Görünüm
Sultan papağanı kitaplıkta pencere boyutuna göre üç farklı boyutta görünür. 101 × 36 ve üzeri bir terminalde özgün çizim kitaplığın yanındadır. P tuşuyla portreyi tek başına görüntüleyebilirsin. Bu görünümde özgün çizim için 65 × 36 yeterlidir. Geri dönmek için tekrar P tuşuna bas. Kitabı açtığında çizim gizlenir.

Okurken Z ile odak modunu açıp kapat. Kendi ASCII logonu kullanmak için kullanıcı klasöründeki .readcli dizinine logo.txt kaydet. En fazla 6 satır ve 60 sütun önerilir. 
