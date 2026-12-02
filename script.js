// script.js – "Sahadan Notlar" sayfasının etkileşimleri (GEP1316 Ödev 6, Zeynep Yağmur Saklı)

// ===== (a) KARANLIK MOD =====
// Karanlık mod düğmesini ve sayfanın kök etiketini (<html>) değişkenlerde tutuyoruz
const karanlikDugme = document.getElementById("karanlik-dugme");
const kok = document.documentElement;

// AÇIKLAMAM: Sayfayı karanlık moda geçirir, karanlıktaysa açık moda geri döndürür; düğmenin yazısını ve
// ekran okuyucunun okuduğu aria-pressed durumunu da değiştirir.
function temaDegistir() {
  // Koşul: şu an koyu temadaysak açık temaya, değilsek koyu temaya geçiyoruz
  if (kok.dataset.tema === "koyu") {
    // data-tema özelliğini silince CSS'teki koyu renkler devre dışı kalır
    delete kok.dataset.tema;
    // Düğme artık tekrar karanlık moda geçmeyi önerir
    karanlikDugme.textContent = "Karanlık mod";
    karanlikDugme.setAttribute("aria-pressed", "false");
  } else {
    // <html data-tema="koyu"> yazılınca CSS'teki koyu renkler devreye girer
    kok.dataset.tema = "koyu";
    // Düğme artık açık moda dönmeyi önerir
    karanlikDugme.textContent = "Açık mod";
    karanlikDugme.setAttribute("aria-pressed", "true");
  }
}

// Olay dinleyici: düğmeye tıklanınca temaDegistir çalışır
karanlikDugme.addEventListener("click", temaDegistir);


// ===== (b) FORM KONTROLÜ VE HATA ÖZETİ =====
// Form, özet kutusu, özet listesi ve başarı mesajı alanı
const iletisimFormu = document.getElementById("iletisim-formu");
const hataOzeti = document.getElementById("hata-ozeti");
const hataListesi = document.getElementById("hata-listesi");
const basariMesaji = document.getElementById("basari");
// Geçerli e-posta kalıbı: boşluk içermeyen metin + @ + alan adı + nokta + uzantı
const EPOSTA_KALIBI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mesajın en az kaç karakter olması gerektiği
const EN_AZ_MESAJ = 10;

// AÇIKLAMAM: Formdaki dört alanı ve onay kutusunu kontrol eder: boş ad, boş ya da yanlış biçimli e-posta,
// seçilmemiş konu, 10 karakterden kısa mesaj ve işaretlenmemiş onay. Bulduğu hataları liste olarak döndürür.
function hatalariBul() {
  // Her hata { alanId, mesaj } biçiminde bu listeye eklenecek
  const hatalar = [];
  const ad = document.getElementById("ad").value.trim();
  const eposta = document.getElementById("eposta").value.trim();
  const konu = document.getElementById("konu").value;
  const mesaj = document.getElementById("mesaj").value.trim();

  // Koşullar: her alan için kullanıcıya ne yapması gerektiğini söyleyen bir mesaj
  if (ad === "") {
    hatalar.push({ alanId: "ad", mesaj: "Adınızı ve soyadınızı yazın." });
  }
  if (eposta === "") {
    hatalar.push({ alanId: "eposta", mesaj: "E-posta adresinizi yazın." });
  } else if (!EPOSTA_KALIBI.test(eposta)) {
    hatalar.push({ alanId: "eposta", mesaj: "E-posta adresinizi ad@ornek.com biçiminde yazın." });
  }
  if (konu === "") {
    hatalar.push({ alanId: "konu", mesaj: "Listeden bir konu seçin." });
  }
  if (mesaj.length < EN_AZ_MESAJ) {
    hatalar.push({ alanId: "mesaj", mesaj: "Mesajınızı en az " + EN_AZ_MESAJ + " karakter olacak şekilde yazın (şu an " + mesaj.length + ")." });
  }
  // Aydınlatma metni onaylanmadan hiçbir veri işlenmez
  if (!document.getElementById("onay").checked) {
    hatalar.push({ alanId: "onay", mesaj: "\"Formu doldurmadan önce\" bölümünü okuyup onay kutusunu işaretleyin." });
  }
  return hatalar;
}

// AÇIKLAMAM: Hataları formun üstündeki kutuda tıklanabilir maddeler olarak listeler, hatalı alanları işaretler ve odağı
// kutuya taşır; maddeye tıklayınca ilgili alana gidilir. Hata yoksa kutuyu gizler.
function ozetiGoster(hatalar) {
  // Önce eski maddeleri ve eski hatalı işaretlerini temizliyoruz
  hataListesi.replaceChildren();
  document.querySelectorAll("[aria-invalid]").forEach(function (alan) {
    alan.removeAttribute("aria-invalid");
  });
  // Koşul: hata yoksa kutuyu gizleyip çıkıyoruz
  if (hatalar.length === 0) {
    hataOzeti.hidden = true;
    return;
  }
  // Her hata için, tıklanınca ilgili alana giden bir bağlantı oluşturuyoruz
  hatalar.forEach(function (hata) {
    const alan = document.getElementById(hata.alanId);
    alan.setAttribute("aria-invalid", "true");
    const madde = document.createElement("li");
    const baglanti = document.createElement("a");
    baglanti.href = "#" + hata.alanId;
    // textContent: mesaj düz metin olarak yazılır
    baglanti.textContent = hata.mesaj;
    // Olay dinleyici: maddeye tıklanınca sayfa o alana kayar ve imleç alana yerleşir
    baglanti.addEventListener("click", function (olay) {
      olay.preventDefault();
      alan.focus();
    });
    madde.appendChild(baglanti);
    hataListesi.appendChild(madde);
  });
  // Kutuyu gösterip odağı ona taşıyoruz; ekran okuyucu başlığı ve maddeleri okur
  hataOzeti.hidden = false;
  hataOzeti.focus();
}

// AÇIKLAMAM: Formu kontrol eder; hata yoksa mesajı göndermez, yalnızca konu ve mesajı ekrandaki özete ekler
// ve formu temizler. Gerçek gönderimi preventDefault ile durdurur.
function formuKontrolEt(olay) {
  // Sayfa bir sunucuya bağlı olmadığı için gerçek gönderimi durduruyoruz
  olay.preventDefault();
  const hatalar = hatalariBul();
  ozetiGoster(hatalar);
  // Koşul: hata yoksa başarı mesajı gösterip formu temizliyoruz
  if (hatalar.length === 0) {
    // Yalnızca gereken iki bilgi özete eklenir: seçilen konunun adı ve mesaj
    const konuKutusu = document.getElementById("konu");
    ozeteEkle(konuKutusu.options[konuKutusu.selectedIndex].text, document.getElementById("mesaj").value.trim());
    basariMesaji.textContent = "Teşekkürler! Mesajınız gönderilmedi ve kaydedilmedi; özeti yalnızca siz görüyorsunuz.";
    iletisimFormu.reset();
  } else {
    basariMesaji.textContent = "";
  }
}

// Olay dinleyici: Gönder'e tıklanınca ya da Enter'a basılınca formuKontrolEt çalışır
iletisimFormu.addEventListener("submit", formuKontrolEt);


// ===== (c) SAHA GÜNÜ KONTROL LİSTESİ (kendi seçtiğim etkileşim) =====
// Liste, ekleme formu, yazı kutusu, uyarı ve sayaç alanları
const kontrolListesi = document.getElementById("kontrol-listesi");
const maddeFormu = document.getElementById("madde-formu");
const yeniMaddeKutusu = document.getElementById("yeni-madde");
const maddeUyari = document.getElementById("madde-uyari");
const kalanSayac = document.getElementById("kalan");
// Sayfa açıldığında listede hazır duran maddeler
const hazirMaddeler = [
  "Ses kayıt cihazını şarj et",
  "Onam formlarını yazdır",
  "Görüşme sorularını gözden geçir",
  "Katılımcıya saati hatırlat"
];
// Her maddeye benzersiz bir numara vermek için sayaç (checkbox ile label'ı eşleştirmekte kullanılır)
let maddeNo = 0;

// AÇIKLAMAM: Kaç maddenin işaretlenmeden kaldığını sayıp yazar; liste boşsa ya da her şey bittiyse farklı bir mesaj gösterir.
function kalaniGuncelle() {
  const toplam = kontrolListesi.querySelectorAll("li").length;
  const biten = kontrolListesi.querySelectorAll("li.tamam").length;
  const kalan = toplam - biten;
  // Koşul: liste boşsa, her şey bittiyse ya da iş kaldıysa farklı mesaj yaz
  if (toplam === 0) {
    kalanSayac.textContent = "Listede madde yok.";
  } else if (kalan === 0) {
    kalanSayac.textContent = "Kalan iş: 0 – sahaya hazırsın!";
  } else {
    kalanSayac.textContent = "Kalan iş: " + kalan;
  }
}

// AÇIKLAMAM: Listeye işaret kutusu, metin ve Sil düğmesinden oluşan yeni bir madde ekler; metni textContent ile düz metin
// olarak yazar. İşaretleyince üstü çizilir, Sil'e basınca madde kalkar; ikisinde de sayaç güncellenir.
function maddeEkle(metin) {
  maddeNo = maddeNo + 1;
  const kutuId = "madde-" + maddeNo;
  const satir = document.createElement("li");
  // İşaret kutusu
  const kutu = document.createElement("input");
  kutu.type = "checkbox";
  kutu.id = kutuId;
  // Maddenin metni: textContent ile düz metin olarak yazılır (kullanıcı HTML yazsa bile çalışmaz)
  const etiket = document.createElement("label");
  etiket.htmlFor = kutuId;
  etiket.textContent = metin;
  // Sil düğmesi; ekran okuyucu hangi maddenin silineceğini duysun diye aria-label
  const silDugmesi = document.createElement("button");
  silDugmesi.type = "button";
  silDugmesi.className = "sil";
  silDugmesi.textContent = "Sil";
  silDugmesi.setAttribute("aria-label", "Sil: " + metin);
  // Olay dinleyici: kutu işaretlenince/işareti kalkınca satırın üstü çizilir ve sayaç güncellenir
  kutu.addEventListener("change", function () {
    satir.classList.toggle("tamam", kutu.checked);
    kalaniGuncelle();
  });
  // Olay dinleyici: Sil'e basılınca satır listeden kaldırılır ve sayaç güncellenir
  silDugmesi.addEventListener("click", function () {
    satir.remove();
    kalaniGuncelle();
    yeniMaddeKutusu.focus();
  });
  satir.append(kutu, etiket, silDugmesi);
  kontrolListesi.appendChild(satir);
  kalaniGuncelle();
}

// AÇIKLAMAM: Kutuya yazılanı kontrol eder: boşsa ya da listede zaten varsa uyarır, değilse listeye ekler ve kutuyu temizler.
function yeniMaddeGonder(olay) {
  olay.preventDefault();
  const metin = yeniMaddeKutusu.value.trim();
  // Listede zaten olan maddelerin metinleri (büyük/küçük harf farkı gözetmeden)
  const mevcut = Array.from(kontrolListesi.querySelectorAll("label")).map(function (e) {
    return e.textContent.toLocaleLowerCase("tr");
  });
  // Koşul: boş madde eklenmez; aynı madde ikinci kez eklenmez
  if (metin === "") {
    maddeUyari.textContent = "Eklemek için kutuya bir madde yazın.";
  } else if (mevcut.includes(metin.toLocaleLowerCase("tr"))) {
    maddeUyari.textContent = "Bu madde zaten listede.";
  } else {
    maddeEkle(metin);
    maddeUyari.textContent = "";
    yeniMaddeKutusu.value = "";
  }
  yeniMaddeKutusu.focus();
}

// Olay dinleyici: "Ekle"ye tıklanınca ya da kutudayken Enter'a basılınca yeniMaddeGonder çalışır
maddeFormu.addEventListener("submit", yeniMaddeGonder);
// Sayfa açılınca hazır maddeleri listeye ekliyoruz
hazirMaddeler.forEach(maddeEkle);



// ===== (d) OTURUM ÖZETİ – GÜVENLİK İNCELEMESİNDEN SONRA DÜZELTİLMİŞ SÜRÜM =====
// Kalıcı depolama yok: özet yalnızca bu değişkende, sayfa açıkken tutulur
let oturumOzeti = [];
const ozetAlani = document.getElementById("ozet-alani");
const ozetListesi = document.getElementById("ozet-listesi");
const ozetTemizleDugmesi = document.getElementById("ozet-temizle");

// AÇIKLAMAM: Yalnızca konu ve mesajı (en fazla 500 karakter) sayfa açıkken tutulan özete ekler; ad, e-posta ve zaman
// tutulmaz ve hiçbir yere kaydedilmez.
function ozeteEkle(konu, mesaj) {
  oturumOzeti.push({ konu: konu, mesaj: mesaj.slice(0, 500) });
  ozetiCiz();
}

// AÇIKLAMAM: Özeti ekrana textContent ile düz metin olarak yazar (XSS'e karşı); özet boşsa alanı gizler.
function ozetiCiz() {
  ozetListesi.replaceChildren();
  // Koşul: özet boşsa alanı gizle
  if (oturumOzeti.length === 0) {
    ozetAlani.hidden = true;
    return;
  }
  oturumOzeti.forEach(function (kayit) {
    const madde = document.createElement("li");
    const konu = document.createElement("span");
    konu.className = "konu";
    konu.textContent = kayit.konu + ": ";
    madde.append(konu, kayit.mesaj);
    ozetListesi.appendChild(madde);
  });
  ozetAlani.hidden = false;
}

// AÇIKLAMAM: Özeti siler, alanı gizler ve silindiğini bildirir.
function ozetiTemizle() {
  oturumOzeti = [];
  ozetiCiz();
  basariMesaji.textContent = "Özet temizlendi.";
}

// Olay dinleyici: "Özeti temizle"ye tıklanınca ozetiTemizle çalışır
ozetTemizleDugmesi.addEventListener("click", ozetiTemizle);
