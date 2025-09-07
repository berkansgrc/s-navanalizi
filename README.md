# KazanımVizyon: Öğrenci Performans Analiz Aracı

KazanımVizyon, eğitimcilerin ve öğretmenlerin öğrenci sınav performansını, önceden tanımlanmış öğrenme hedeflerine (kazanımlara) göre detaylı bir şekilde analiz etmelerini sağlayan modern bir web uygulamasıdır. Bu araç, geleneksel notlandırmanın ötesine geçerek, hangi öğrencinin hangi kazanımda ne kadar başarılı olduğunu ve sınavın genel kalitesini ölçen istatistiksel veriler sunar.



## ✨ Öne Çıkan Özellikler

- **Kazanım Yönetimi:** Sınavınız için öğrenme hedeflerini (kazanımları) kolayca tanımlayın, her birine özel maksimum puanlar atayın.
- **Esnek Veri Girişi:** Öğrenci verilerini ve puanlarını manuel olarak girin ya da zaman kazanmak için hazırlanmış Excel şablonu üzerinden toplu olarak içe aktarın.
- **Hızlı Performans Paneli:** Hedeflerin ortalama başarı oranlarını ve öğrencilerin hedeflerdeki genel uzmanlık yüzdelerini bir bakışta görün.
- **Detaylı İstatistiksel Analiz:**
    - **Genel Bakış:** Sınıf ortalaması, standart sapma, test güvenirliği (KR-20), ortalama güçlük ve başarı dağılımı grafiği gibi temel metriklerle sınavınızın genel bir fotoğrafını çekin.
    - **Öğrenci Analizi:** Her öğrencinin toplam puanını, başarı yüzdesini, ve sınıftaki göreceli konumunu gösteren Z ve T puanlarını inceleyin.
    - **Hedef (Madde) Analizi:** Her bir kazanımın madde güçlüğünü (Pj) ve bilen öğrenciyle bilmeyeni ayırt etme düzeyini gösteren madde ayırt edicilik indeksini (rjx) analiz edin.
- **Şube Bazlı Filtreleme:** Sınıfları veya şubeleri tek bir analizde birleştirin veya her bir şubenin performansını ayrı ayrı görmek için filtreleyin.
- **Kazanım Bazlı Öğrenci Listeleri:** Bir kazanıma tıklayarak o kazanımda başarılı ve başarısız olan öğrencileri anında listeleyin.
- **PDF Raporlama:** Tüm detaylı analiz sonuçlarını, düzenli ve sayfa yapısı bozulmayan bir PDF dosyası olarak dışa aktarın.

## 🛠️ Kullanılan Teknolojiler

- **Next.js:** Sunucu taraflı render ve statik site oluşturma yetenekleri için React çatısı.
- **React & TypeScript:** Modern, ölçeklenebilir ve tip güvenli bir kullanıcı arayüzü oluşturmak için.
- **Tailwind CSS:** Hızlı ve özelleştirilebilir arayüz tasarımı için.
- **Shadcn/UI:** Erişilebilir ve yeniden kullanılabilir UI bileşenleri için.
- **Recharts:** Etkileşimli ve anlaşılır grafikler oluşturmak için.
- **jsPDF & html2canvas:** Analiz raporlarını dinamik olarak PDF formatında oluşturmak için.
- **SheetJS (xlsx):** Excel dosyalarından veri okuma ve yazma işlemleri için.

## 🚀 Başlarken

### Kurulum

Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin:

1.  **Depoyu Klonlayın:**
    ```bash
    git clone https://github.com/KULLANICI_ADINIZ/KAZANIM_VIZYON_REPO_ADINIZ.git
    cd KAZANIM_VIZYON_REPO_ADINIZ
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **Geliştirme Sunucusunu Başlatın:**
    ```bash
    npm run dev
    ```

4.  Tarayıcınızda `http://localhost:3000` adresini açarak uygulamayı görüntüleyin.

## Kullanım Akışı

1.  **Hedefleri Tanımlayın:** "Öğrenme Hedefleri" bölümüne sınavda ölçeceğiniz kazanımları ve her birinin maksimum puanını girin.
2.  **Verileri Girin:**
    - **Manuel Giriş:** "Öğrenci Veri Girişi" bölümünden "Öğrenci Ekle" butonuna tıklayarak öğrencileri ve puanlarını tek tek girin.
    - **Excel ile Giriş:** "Excel Şablonu İndir" butonu ile şablonu indirin. Öğrenci adı, şubesi ve puanlarını doldurduktan sonra "Excel'den Veri Yükle" butonu ile dosyayı içeri aktarın.
3.  **Analizleri İnceleyin:**
    - **Performans Analizi** ve **Detaylı Analiz** kartlarındaki veriler otomatik olarak güncellenecektir.
    - "Detaylı Analiz" bölümündeki şube filtresini kullanarak belirli bir sınıfın veya tüm sınıfların sonuçlarını görüntüleyin.
    - "Hedef Analizi" tablosundaki bir satıra tıklayarak o hedefteki öğrenci başarı listesini görün.
4.  **Raporlayın:** Analiz sonuçlarını paylaşmak veya kaydetmek için "PDF" butonunu kullanın.

Bu `README.md` dosyası artık projenizin kök dizininde. Projenizi GitHub'a gönderdiğinizde, bu açıklama ana sayfanızda görünecektir.