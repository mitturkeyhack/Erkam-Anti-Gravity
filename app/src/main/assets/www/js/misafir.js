// ERKAM — misafir modu ve açılış sayacı
// Misafir: hesap açmadan Şûra'yı ve Suffe'yi yalnızca okur. Tasdik, cevap, nakil, neşret, mesaj,
// profil gibi her işlem "Yoldaş ol" yaprağını açar. Sunucuda yalnızca misafir_* fonksiyonları çağrılır.
// Açılış sayacı: her açılışta rastgele cihaz kodu + model/sürüm sunucuya yazılır; isim/e-posta yok.
(function () {
  'use strict';
  var E = window.E, ikon = E.ikon;
  E.misafir = false;

  // ---------- cihaz kodu ----------
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* eski WebView */ }
    var b = new Uint8Array(16);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = [].map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  E.cihazKodu = function () {
    var k = E.tercih('cihaz');
    if (!k || !/^[0-9a-f-]{36}$/.test(k)) { k = uuid(); E.tercih('cihaz', k); }
    return k;
  };

  // ---------- açılış sayacı ----------
  E.acilisKaydet = function () {
    if (!E.sb) return;
    var b = {};
    try { b = E.buCihaz ? E.buCihaz() : {}; } catch (e) { b = {}; }
    E.rpc('acilis_kaydet', {
      p_cihaz: E.cihazKodu(), p_marka: b.marka || '', p_model: b.model || '',
      p_android: b.android || '', p_surum: b.surum || ''
    }).catch(function () { /* sayaç asla uygulamayı durdurmaz */ });
  };

  // ---------- misafir modu ----------
  E.misafirAc = function () {
    E.misafir = true;
    E.ben = null;
    E.veri.sura = null; E.veri.suffe = null;
    if (E.panelleriTemizle) E.panelleriTemizle();
    E.$('#giris').hidden = true;
    E.$('#acilis').hidden = true;
    E.ekran = 'sura';
    E.kabukCiz();
    E.git('sura');
  };
  E.misafirKapat = function () {
    E.misafir = false;
    E.tumKatmanlariKapat();
    E.tumSayfalariKapat();
    if (E.cekmeceKapat) E.cekmeceKapat(true);
    if (E.panelleriTemizle) E.panelleriTemizle();
    var k = E.$('#kabuk'); k.hidden = true; k.innerHTML = '';
    E.veri.sura = null; E.veri.suffe = null;
  };

  // "Yoldaş ol" yaprağı: misafirin yapamadığı her işlemde açılır
  E.yoldasOl = function () {
    if (E.katmanlar.length) E.tumKatmanlariKapat();
    var y = E.katmanAc(
      '<div class="yb"><h3>Yoldaş ol</h3><button data-is="katman-kapat" aria-label="Kapat">' + ikon('close') + '</button></div>' +
      '<div class="yi misafir-kapi">' +
        '<div class="kod-simge">' + ikon('star-crescent') + '</div>' +
        '<p>Misafirler meclisi gezebilir ama söz alamaz. Tasdiklemek, kelam neşretmek ve yoldaşlarınla konuşmak için künyeni nakşet.</p>' +
        '<div class="serit">' + ikon('shield-check-outline') + '<span>Reklam yok, verin satılmaz.</span></div>' +
        '<button class="mk-dugme" data-is="misafir-katil">Meclise Katıl</button>' +
        '<button class="mk-gecis" data-is="misafir-gir">Zaten yoldaş mısın? <b>Meclise Gir</b></button>' +
      '</div>', 'yaprak kisa');
    return y;
  };
  E.is['misafir-kapi'] = function () { E.yoldasOl(); };
  E.is['misafir-katil'] = function () { E.misafirKapat(); E.girisGoster('kayit'); };
  E.is['misafir-gir'] = function () { E.misafirKapat(); E.girisGoster('giris'); };

  // Misafirken yalnızca okuma işlemlerine izin ver; gerisi "Yoldaş ol" yaprağını açar.
  var SERBEST = { 'suffe-cip': 1, 'ders-ac': 1, 'geri': 1, 'katman-kapat': 1, 'misafir-kapi': 1, 'misafir-katil': 1, 'misafir-gir': 1, 'yeni-kelam-ac': 1 };
  document.addEventListener('click', function (o) {
    if (!E.misafir) return;
    var el = o.target.closest('[data-is]');
    if (!el) return;
    var is = el.getAttribute('data-is');
    if (SERBEST[is]) return;
    if (is === 'sekme') {
      var ek = el.getAttribute('data-ekran');
      if (ek === 'sura' || ek === 'suffe') return;
    }
    o.stopPropagation();
    o.preventDefault();
    E.yoldasOl();
  }, true);
})();
