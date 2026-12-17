// ERKAM — kabuk ekranları: Şûra, Suffe, Mesajlar, Profil, Künye, Adap, Gayemiz, Nizam, Heybe
(function () {
  'use strict';
  var E = window.E, esc = E.esc, ikon = E.ikon;

  var KATEGORI = { ilim: 'ilim', tecrube: 'tecrübe', infak: 'infak', adap: 'adap' };
  E.KATEGORI_AD = { ilim: 'İlim', tecrube: 'Tecrübe', infak: 'İnfak', adap: 'Adap' };
  var SUFFE_KAT = { siber: 'Siber Güvenlik', yazilim: 'Yazılım', adap: 'Adap' };
  E.veri = { sura: null, suffe: null, sohbetler: null, suffeCip: 'tumu', mesajCip: 'tumu', profilSekme: 'kelam' };

  // ---------- kelam kartı ----------
  E.metinHtml = function (s) {
    return esc(s).replace(/(^|[^a-z0-9_@])@([a-z0-9_]{3,20})(?![a-z0-9_])/gi, function (t, on, k) {
      return on + '<span class="etiket" data-is="yoldas" data-kunye="' + k.toLowerCase() + '">@' + k + '</span>';
    }).replace(/(^|[\s(])#([0-9A-Za-zÇĞİIÖŞÜçğıöşü_]{2,30})/g, function (t, on, m) {
      // yazının içindeki #mühür de dokunulabilir olsun
      return on + '<span class="etiket" data-is="muhur-ac" data-muhur="' + m.toLocaleLowerCase('tr') + '">#' + m + '</span>';
    });
  };
  E._kelamVeri = {};
  E.kelamKart = function (k, o) {
    o = o || {};
    var y = k.yazar || {};
    var sagUst = !o.zamanUstte && k.muhurler && k.muhurler[0] ? '#' + k.muhurler[0] : '';
    var nk = k.nakleden;
    var h = '<div class="kart kelam' + (o.cevap ? ' cevap' : '') + (nk ? ' nakilli' : '') + '" data-kelam="' + k.id + '">' +
      (nk ? '<button class="nakil-ust" data-is="yoldas" data-kunye="' + esc(nk.kunye) + '">' + ikon('repeat') +
        (E.ben && nk.id === E.ben.id ? 'Sen naklettin' : '<b>' + esc(nk.isim || 'Yoldaş') + '</b> nakletti') + '</button>' : '') +
      '<div class="bas"><button class="kim" data-is="yoldas" data-kunye="' + esc(y.kunye) + '">' + E.avatar(y) +
      '<b>' + esc(y.isim || 'Yoldaş') + '</b>' + E.rozetVar(y) + (o.acik ? '' : '<span class="kz">· ' + esc(E.kelamSure(k.olusturma)) + (k.tadil ? ' · tadil edildi' : '') + '</span>') + '</button>' +
      (!o.zamanUstte && k.muhurler && k.muhurler[0]
        ? '<button class="tur tur-muhur" data-is="muhur-ac" data-muhur="' + esc(k.muhurler[0]) + '">' + esc(sagUst) + '</button>'
        : '<span class="tur">' + esc(sagUst) + '</span>') +
      (o.acik ? '' : '<button class="bas-menu" data-is="kelam-menu" data-id="' + k.id + '" data-yazar="' + esc(y.id) + '" aria-label="Seçenekler">' + ikon('dots-vertical') + '</button>') + '</div>' +
      '<div class="metin"' + (o.acik ? '' : ' data-is="kelam-ac" data-id="' + k.id + '"') + '>' + E.metinHtml(k.icerik) + '</div>';
    h += E.medyaHtml(k);
    if (k.iktibas) h += E.iktibasHtml(k.iktibas);
    if (k.istisare && E.istisareHtml) h += E.istisareHtml(k.istisare);
    if ((o.muhurlu || o.acik) && k.muhurler && k.muhurler.length) {
      h += '<div class="muhurler">' + k.muhurler.map(function (m) {
        return '<button class="muhur" data-is="muhur-ac" data-muhur="' + esc(m) + '">' + ikon('pound') + esc(m) + '</button>';
      }).join('') + '</div>';
    }
    if (o.acik) h += '<div class="zaman tam">' + E.tamZaman(k.olusturma) + (k.tadil ? ' · <span class="tadil-n">Tadil edildi</span>' : '') +
      (k.gorulme ? ' · <b>' + E.sayiKisa(k.gorulme) + '</b> görülme' : '') + '</div>';
    h += '<div class="alt-satir">' +
      '<button data-is="tasdik" data-id="' + k.id + '" class="t' + (k.tasdikledim ? ' acik' : '') + '">' +
      ikon('star-crescent') + '<span>' + (k.tasdik_sayisi || 0) + '</span></button>';
    if (!o.cevap) {
      h += '<button data-is="' + (o.acik ? 'cevap-odak' : 'kelam-ac') + '" data-id="' + k.id + '">' + ikon('handshake-outline') +
        '<span>' + (k.cevap_sayisi || 0) + '</span></button>';
      h += '<button data-is="nakil" data-id="' + k.id + '" class="n' + (k.nakledildi ? ' acik' : '') + '" aria-label="Nakil">' + ikon('repeat') +
        '<span>' + (k.nakil_sayisi || 0) + '</span></button>';
      if (!o.acik) h += '<span class="gor" aria-label="Görülme">' + ikon('eye-outline') + '<span>' + E.sayiKisa(k.gorulme || 0) + '</span></span>';
    }
    E._kelamVeri[k.id] = k;
    return h + '</div></div>';
  };

  // Sayfalanan kelam listesi. arg: kelam_listesi parametreleri
  E.kelamListe = function (kap, arg, o) {
    o = o || {};
    var liste = Array.isArray(o.ilkVeri) && o.ilkVeri.length ? o.ilkVeri.slice() : [];
    var bitti = false, mesgul = false, oto = null, bekleyen = null;
    function filtreli(d) {
      return d.filter(function (k) { return !(o.haric && k.id === o.haric && !k.nakleden); });
    }
    function otoBagla() {
      if (oto) { oto.disconnect(); oto = null; }
      var d = E.$('[data-liste-daha]', kap);
      if (!d || !('IntersectionObserver' in window)) return;
      oto = new IntersectionObserver(function (g) {
        if (g[0] && g[0].isIntersecting && !mesgul && !bitti) yukle(true);
      }, { rootMargin: '360px 0px' });
      oto.observe(d);
    }
    function ciz(yeniIdler) {
      if (oto) { oto.disconnect(); oto = null; }
      var gor = filtreli(liste);
      if (!gor.length) {
        kap.innerHTML = '<div class="bos-not">' + (o.bosIkon ? ikon(o.bosIkon) : '') + esc(o.bos || 'Henüz bir kelam nakşedilmemiş. İlk sen ol.') + '</div>';
        return;
      }
      kap.innerHTML = gor.map(function (k) { return E.kelamKart(k, o.kart); }).join('') +
        (bitti ? '' : '<button class="daha" data-liste-daha>Daha eski kelamlar</button>');
      if (yeniIdler && yeniIdler.length) {
        yeniIdler.forEach(function (id) {
          var el = E.$('[data-kelam="' + id + '"]', kap);
          if (el) el.classList.add('yeni-oge');
        });
      }
      if (E.gorulmeIzle) E.gorulmeIzle(kap);
      if (E.videoBagla) E.videoBagla(kap);
      otoBagla();
    }
    function imza(d) {
      return d.slice(0, 20).map(function (k) {
        return k.id + ':' + (k.tasdik_sayisi || 0) + ':' + (k.cevap_sayisi || 0) + ':' + (k.nakil_sayisi || 0) + ':' + (k.tadil ? 1 : 0) + ':' + (k.tasdikledim ? 1 : 0);
      }).join('|');
    }
    function cagir(pOnce) {
      var p = { p_kaynak: arg.kaynak, p_yazar: arg.yazar || null, p_metin: arg.metin || null, p_limit: 20, p_once: pOnce };
      return arg.rpc ? E.rpc(arg.rpc, { p_once: p.p_once, p_limit: 20 }) : E.rpc('kelam_listesi', p);
    }
    function yukle(devam, sessiz) {
      if (mesgul) return Promise.resolve();
      mesgul = true;
      var dahaBtn = devam ? E.$('[data-liste-daha]', kap) : null;
      if (dahaBtn) { dahaBtn.disabled = true; dahaBtn.innerHTML = '<span class="cark kucuk"></span>'; }
      else if (!devam && !sessiz && !liste.length) kap.innerHTML = E.iskelet('kelam', 3);
      var pOnce = devam && liste.length ? (liste[liste.length - 1].nakil_tarih || liste[liste.length - 1].olusturma) : null;
      return cagir(pOnce).then(function (d) {
        d = d || [];
        bitti = d.length < 20 || arg.kaynak === 'heybe';
        mesgul = false;
        if (devam) {
          var gor = filtreli(d);
          liste = liste.concat(d);
          var btn = E.$('[data-liste-daha]', kap);
          if (btn) {
            if (gor.length) btn.insertAdjacentHTML('beforebegin', gor.map(function (k) { return E.kelamKart(k, o.kart); }).join(''));
            if (bitti) { if (oto) { oto.disconnect(); oto = null; } btn.parentNode.removeChild(btn); }
            else { btn.disabled = false; btn.textContent = 'Daha eski kelamlar'; }
            if (E.gorulmeIzle) E.gorulmeIzle(kap);
            if (E.videoBagla) E.videoBagla(kap);
          } else { ciz(); }
        } else {
          bekleyen = null;
          if (o.yeniTemizle) o.yeniTemizle();
          var degisti = !sessiz || !liste.length || imza(liste) !== imza(d) || (d.length === 0 && liste.length > 0);
          liste = d;
          if (o.onbellek) o.onbellek(d);
          if (degisti) ciz();
        }
        if (o.yuklendi) o.yuklendi(liste);
      }).catch(function (h) {
        mesgul = false;
        if (devam) {
          var btn = E.$('[data-liste-daha]', kap);
          if (btn) { btn.disabled = false; btn.textContent = 'Daha eski kelamlar'; }
          E.tost(E.hataMetni(h), 'kotu');
          return;
        }
        if (sessiz && liste.length) return;
        kap.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) +
          '<button class="tekrar" data-liste-tekrar>Tekrar dene</button></div>';
      });
    }
    // Arka planda akışı zıplatmadan yeni kelam var mı diye denetle
    function kontrolEt() {
      if (mesgul || !liste.length) return Promise.resolve([]);
      var mevcut = {};
      for (var i = 0; i < liste.length; i++) mevcut[liste[i].id] = 1;
      return cagir(null).then(function (d) {
        d = d || [];
        var yeniler = [];
        for (var j = 0; j < d.length; j++) {
          if (mevcut[d[j].id]) break;
          yeniler.push(d[j]);
        }
        if (yeniler.length) {
          bekleyen = { liste: d, yeniler: yeniler };
          if (o.yeniGeldi) o.yeniGeldi(yeniler);
        }
        return yeniler;
      }).catch(function () { return []; });
    }
    function bekleyeniUygula() {
      if (!bekleyen) return false;
      var b = bekleyen; bekleyen = null;
      var yeniIdler = b.yeniler.map(function (k) { return k.id; });
      liste = b.liste;
      bitti = liste.length < 20 || arg.kaynak === 'heybe';
      if (o.onbellek) o.onbellek(liste);
      if (o.yeniTemizle) o.yeniTemizle();
      ciz(yeniIdler);
      return true;
    }
    kap.onclick = function (ol) {
      if (ol.target.closest('[data-liste-daha]')) yukle(true);
      else if (ol.target.closest('[data-liste-tekrar]')) yukle(false);
    };
    if (liste.length) {
      ciz();
      yukle(false, true);
    } else {
      yukle(false, false);
    }
    return {
      yenile: function () { return yukle(false, false); },
      sessizYenile: function () { return yukle(false, true); },
      kontrolEt: kontrolEt,
      bekleyeniUygula: bekleyeniUygula,
      bekleyenVar: function () { return !!(bekleyen && bekleyen.yeniler.length); },
      basaEkle: function (k) {
        liste.unshift(k);
        if (o.onbellek) o.onbellek(liste);
        var ilk = E.$('.kelam', kap);
        if (ilk) {
          ilk.insertAdjacentHTML('beforebegin', E.kelamKart(k, o.kart));
          var yeniEl = E.$('.kelam', kap);
          if (yeniEl) yeniEl.classList.add('yeni-oge');
          if (E.videoBagla) E.videoBagla(kap);
        } else { ciz(); }
      },
      cikar: function (id) {
        liste = liste.filter(function (k) { return k.id !== id; });
        if (o.onbellek) o.onbellek(liste);
        var els = E.$$('[data-kelam="' + id + '"]', kap);
        if (els.length && liste.length) {
          els.forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
        } else { ciz(); }
      }
    };
  };

  // tasdik / heybe: ekrandaki bütün kopyaları anında (iyimser) güncelle
  function kelamDomGuncelle(id, f) {
    E.$$('[data-kelam="' + id + '"]').forEach(f);
  }
  E.is.tasdik = function (el) {
    var id = el.getAttribute('data-id');
    if (el._mesgul) return;
    el._mesgul = true;
    var kv = E._kelamVeri && E._kelamVeri[id];
    var eskiAcik = el.classList.contains('acik');
    var eskiSayi = kv ? (kv.tasdik_sayisi || 0) : (parseInt((E.$('span', el) || {}).textContent, 10) || 0);
    var yeniAcik = !eskiAcik;
    var yeniSayi = Math.max(0, eskiSayi + (yeniAcik ? 1 : -1));
    if (yeniAcik) E.dokun(10);
    if (kv) { kv.tasdikledim = yeniAcik; kv.tasdik_sayisi = yeniSayi; }
    kelamDomGuncelle(id, function (kart) {
      var b = E.$('.alt-satir .t', kart);
      if (!b) return;
      b.className = 't' + (yeniAcik ? ' acik patla' : '');
      var sp = E.$('span', b);
      if (sp) sp.textContent = yeniSayi;
      if (yeniAcik) setTimeout(function () { b.classList.remove('patla'); }, 360);
    });
    return E.rpc('tasdik_degistir', { p_kelam: id }).then(function (r) {
      el._mesgul = false;
      if (kv) { kv.tasdikledim = !!r.tasdikledim; kv.tasdik_sayisi = r.tasdik_sayisi; }
      kelamDomGuncelle(id, function (kart) {
        var b = E.$('.alt-satir .t', kart);
        if (!b) return;
        b.classList.toggle('acik', !!r.tasdikledim);
        var sp = E.$('span', b);
        if (sp) sp.textContent = r.tasdik_sayisi;
      });
    }, function (h) {
      el._mesgul = false;
      if (kv) { kv.tasdikledim = eskiAcik; kv.tasdik_sayisi = eskiSayi; }
      kelamDomGuncelle(id, function (kart) {
        var b = E.$('.alt-satir .t', kart);
        if (!b) return;
        b.className = 't' + (eskiAcik ? ' acik' : '');
        var sp = E.$('span', b);
        if (sp) sp.textContent = eskiSayi;
      });
      throw h;
    });
  };
  E.is.heybe = function (el) {
    var id = el.getAttribute('data-id');
    var kv = E._kelamVeri && E._kelamVeri[id];
    var eski = kv ? !!kv.heybemde : el.classList.contains('acik');
    var yeni = !eski;
    E.dokun(8);
    function uygula(acik) {
      if (kv) kv.heybemde = acik;
      var ust = E.yigin.length && E.yigin[E.yigin.length - 1].veri;
      if (ust && ust.kelam && ust.kelam.id === id) ust.kelam.heybemde = acik;
      kelamDomGuncelle(id, function (kart) {
        var b = E.$('.alt-satir .heybe', kart);
        if (!b) return;
        b.className = 'heybe' + (acik ? ' acik' : '');
        b.innerHTML = ikon(acik ? 'bag-personal' : 'bag-personal-outline');
      });
    }
    uygula(yeni);
    return E.rpc('heybe_degistir', { p_kelam: id }).then(function (acik) {
      uygula(!!acik);
      E.tost(acik ? 'Heybene eklendi.' : 'Heybeden çıkarıldı.', 'iyi');
      if (!acik && E.ekran === 'heybe' && !E.yigin.length && E._heybeListe) E._heybeListe.cikar(id);
    }, function (h) {
      uygula(eski);
      throw h;
    });
  };
  E.is.yoldas = function (el) {
    var k = el.getAttribute('data-kunye');
    if (!k) return;
    if (E.ben && k === E.ben.kunye) { E.tumKatmanlariKapat(); E.tumSayfalariKapat(); E.git('profil'); return; }
    E.yoldasSayfa(k);
  };
  E.is['kelam-ac'] = function (el) { E.kelamSayfa(el.getAttribute('data-id')); };
  E.is['muhur-ac'] = function (el) { E.muhurSayfa(el.getAttribute('data-muhur')); };

  // ---------- kabuk ----------
  var SEKME = [
    { ad: 'sura', etiket: 'Şûra', ikon: 'compass-outline', dolu: 'compass' },
    { ad: 'suffe', etiket: 'Suffe', ikon: 'book-open-page-variant-outline', dolu: 'book-open-page-variant' },
    { ad: 'nesret', etiket: 'Neşret', ikon: 'feather', orta: true },
    { ad: 'mesajlar', etiket: 'Mesajlar', ikon: 'message-text-outline', dolu: 'message-text' },
    { ad: 'profil', etiket: 'Profil', ikon: 'account-outline', dolu: 'account' }
  ];
  var ANA_SEKME = { sura: 0, suffe: 1, mesajlar: 2, profil: 3 };
  var paneller = {};
  var panelZaman = {};
  var panelTazele = {};
  var cekmeceZ = 0;

  // Aşağı çekerek yenileme (Pull-to-Refresh)
  E.cekYenile = function (panel, islem) {
    if (!panel) return;
    panel._ptrIslem = islem;
    var ptr = E.$(':scope > .ptr', panel);
    if (!ptr) {
      ptr = document.createElement('div');
      ptr.className = 'ptr';
      ptr.innerHTML = '<span class="ptr-kap">' + ikon('star-crescent') + '</span>';
      panel.insertBefore(ptr, panel.firstChild);
    }
    if (panel._ptrBagli) return;
    panel._ptrBagli = true;
    var bas = null, yukl = false;
    panel.addEventListener('touchstart', function (o) {
      if (yukl || o.touches.length !== 1 || panel.scrollTop > 1) { bas = null; return; }
      bas = { x: o.touches[0].clientX, y: o.touches[0].clientY, dy: 0, yon: null, titredi: false };
    }, { passive: true });
    panel.addEventListener('touchmove', function (o) {
      if (!bas || yukl) return;
      if (panel.scrollTop > 1) { bas = null; return; }
      var dx = o.touches[0].clientX - bas.x, dy = o.touches[0].clientY - bas.y;
      if (!bas.yon) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        bas.yon = dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.25 ? 'asagi' : 'diger';
      }
      if (bas.yon !== 'asagi') return;
      if (o.cancelable) o.preventDefault();
      var p = Math.min(82, Math.max(0, dy * 0.44));
      bas.dy = p;
      ptr.style.transition = 'none';
      ptr.style.height = p + 'px';
      var kap = ptr.firstChild;
      if (kap) {
        var o2 = Math.min(1, p / 52);
        kap.style.opacity = String(o2);
        kap.style.transform = 'scale(' + (0.65 + o2 * 0.35).toFixed(2) + ') rotate(' + Math.round(p * 4.5) + 'deg)';
      }
      var hazir = p >= 54;
      ptr.classList.toggle('hazir', hazir);
      if (hazir && !bas.titredi) { bas.titredi = true; E.dokun(10); }
    }, { passive: false });
    function birak() {
      if (!bas || yukl) return;
      var b = bas; bas = null;
      if (b.yon !== 'asagi' || b.dy <= 0) return;
      ptr.style.transition = 'height 0.22s cubic-bezier(.22,1,.36,1)';
      if (b.dy >= 54 && panel._ptrIslem) {
        yukl = true;
        ptr.classList.remove('hazir');
        ptr.classList.add('yukl');
        ptr.style.height = '52px';
        var kap = ptr.firstChild;
        if (kap) { kap.style.opacity = '1'; kap.style.transform = ''; }
        Promise.resolve().then(panel._ptrIslem).catch(function () {}).then(function () {
          setTimeout(function () {
            ptr.style.height = '0px';
            ptr.classList.remove('yukl');
            if (kap) { kap.style.opacity = '0'; kap.style.transform = ''; }
            yukl = false;
          }, 180);
        });
      } else {
        ptr.classList.remove('hazir');
        ptr.style.height = '0px';
        var kap2 = ptr.firstChild;
        if (kap2) { kap2.style.opacity = '0'; kap2.style.transform = ''; }
      }
    }
    panel.addEventListener('touchend', birak, { passive: true });
    panel.addEventListener('touchcancel', birak, { passive: true });
  };

  var ykBekleyen = [];
  var YK_RENK = ['#047857', '#0284c7', '#7c3aed', '#d97706'];
  function ykAvatarHtml(y, i) {
    if (y && y.avatar_yol) {
      return '<span class="yk-av"><img src="' + esc(E.gorselUrl(y.avatar_yol)) + '" alt="" decoding="async"></span>';
    }
    var harf = ((y && y.isim) || 'Y').trim().charAt(0).toLocaleUpperCase('tr') || 'Y';
    return '<span class="yk-av yk-av-h" style="background:' + YK_RENK[i % YK_RENK.length] + '">' + esc(harf) + '</span>';
  }
  E.yeniKelamGoster = function (yeniler) {
    ykBekleyen = Array.isArray(yeniler) ? yeniler : [];
    var kok = E.$('#yk-kok'), hap = E.$('#yk-hap');
    if (!kok || !hap) return;
    var n = ykBekleyen.length;
    if (!n) { hap.classList.remove('acik'); kok.hidden = true; return; }
    var gor = {}, avlar = [];
    for (var i = 0; i < ykBekleyen.length && avlar.length < 3; i++) {
      var y = ykBekleyen[i].yazar || {};
      var key = y.id || y.kunye || ('y' + i);
      if (gor[key]) continue;
      gor[key] = 1;
      avlar.push(ykAvatarHtml(y, avlar.length));
    }
    var yazi = n === 1 ? 'Yeni kelam' : (n >= 20 ? '20+ yeni kelam' : n + ' yeni kelam');
    hap.innerHTML = (avlar.length ? '<span class="yk-avs">' + avlar.join('') + '</span>' : '') + '<span>' + yazi + '</span>';
    if (E.ekran === 'sura') {
      kok.hidden = false;
      requestAnimationFrame(function () { hap.classList.add('acik'); });
    } else {
      kok.hidden = true;
      hap.classList.remove('acik');
    }
  };
  E.yeniKelamGizle = function () {
    ykBekleyen = [];
    var kok = E.$('#yk-kok'), hap = E.$('#yk-hap');
    if (!hap) return;
    hap.classList.remove('acik');
    setTimeout(function () { if (!ykBekleyen.length && kok) kok.hidden = true; }, 220);
  };
  E.yeniKelamKontrol = function () {
    if (!E._suraListe || !E._suraListe.kontrolEt) return Promise.resolve([]);
    return E._suraListe.kontrolEt();
  };
  E.is['yeni-kelam-ac'] = function () {
    E.dokun(8);
    E.yeniKelamGizle();
    var p = paneller.sura;
    if (p) p.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () {
      if (E._suraListe && !E._suraListe.bekleyeniUygula()) E._suraListe.sessizYenile();
    }, 90);
  };

  E.panelleriTemizle = function () {
    paneller = {};
    panelZaman = {};
    panelTazele = {};
    ykBekleyen = [];
    E._suraListe = null;
    E._heybeListe = null;
    E._suffeCiz = null;
    E._mesajCiz = null;
  };
  E.kabukCiz = function () {
    E.panelleriTemizle();
    var k = E.$('#kabuk');
    k.innerHTML =
      '<div class="ust"><button class="ikb yesil" data-is="cekmece" aria-label="Menü">' + ikon('menu') + '</button>' +
      '<div class="marka">' + ikon('star-crescent') + 'ERKAM</div>' +
      '<button class="ikb" data-is="ara" aria-label="Ara">' + ikon('magnify') + '</button>' +
      (E.misafir
        ? '<button class="katil-dugme" data-is="misafir-kapi" aria-label="Meclise katıl">Katıl</button></div>'
        : '<button class="ikb" data-is="bildirimler" aria-label="Bildirimler" id="zil">' + ikon('bell-outline') + '</button></div>') +
      '<div id="govde"></div><div class="yk-konum" id="yk-kok" hidden><button class="yk-hap" id="yk-hap" data-is="yeni-kelam-ac" type="button"></button></div><div id="yuzen-kok"></div><nav class="alt" id="alt"></nav>';
    k.hidden = false;
    altKur();
    E.altCiz();
    E.rozetCiz();
  };
  function altKur() {
    var a = E.$('#alt');
    if (!a) return;
    a.innerHTML = '<span class="alt-iz" aria-hidden="true"></span>' + SEKME.map(function (s, i) {
      if (E.misafir && s.orta) return '<button class="orta kapali" data-is="misafir-kapi"><i>' + ikon(s.ikon) + '</i>' + s.etiket + '</button>';
      if (E.misafir && s.ad === 'mesajlar') return '<button data-is="misafir-kapi">' + ikon(s.ikon) + s.etiket + '</button>';
      if (E.misafir && s.ad === 'profil') return '<button data-is="misafir-kapi">' + ikon('account-plus-outline') + 'Katıl</button>';
      if (s.orta) return '<button class="orta" data-is="nesret"><i>' + ikon(s.ikon) + '</i>' + s.etiket + '</button>';
      return '<button data-is="sekme" data-ekran="' + s.ad + '" data-idx="' + i + '">' +
        '<span class="alt-ik">' + ikon(s.ikon) + '</span><span class="alt-et">' + s.etiket + '</span>' +
        (s.ad === 'mesajlar' ? '<span class="nokta" hidden></span>' : '') + '</button>';
    }).join('');
  }
  E.altCiz = function () {
    var a = E.$('#alt');
    if (!a) return;
    if (!E.$('.alt-iz', a)) altKur();
    var aktifBtn = null;
    SEKME.forEach(function (s) {
      if (s.orta) return;
      var b = E.$('button[data-ekran="' + s.ad + '"]', a);
      if (!b) return;
      var aktif = E.ekran === s.ad;
      if (b.classList.contains('aktif') !== aktif) {
        b.classList.toggle('aktif', aktif);
        var ik = E.$('.alt-ik', b);
        if (ik) ik.innerHTML = ikon(aktif ? s.dolu : s.ikon);
      }
      if (aktif) aktifBtn = b;
      if (s.ad === 'mesajlar') {
        var nk = E.$('.nokta', b), m = (E.ben && E.ben.okunmamis_mesaj) || 0;
        if (nk) {
          nk.hidden = !(m > 0);
          if (m > 0) nk.textContent = String(Math.min(m, 99));
        }
      }
    });
    var iz = E.$('.alt-iz', a);
    if (iz) {
      if (aktifBtn && aktifBtn.offsetWidth) {
        iz.style.opacity = '1';
        iz.style.width = Math.max(32, aktifBtn.offsetWidth - 22) + 'px';
        iz.style.transform = 'translateX(' + (aktifBtn.offsetLeft + 11) + 'px)';
      } else if (!aktifBtn) {
        iz.style.opacity = '0';
      } else {
        setTimeout(E.altCiz, 30);
      }
    }
  };
  E.rozetCiz = function () {
    var z = E.$('#zil');
    if (z && E.ben) {
      var n = (E.ben.okunmamis_bildirim || 0);
      var r = E.$('.rozet', z);
      if (n > 0) {
        if (!r) { r = document.createElement('span'); r.className = 'rozet'; z.appendChild(r); }
        r.textContent = String(Math.min(n, 99));
      } else if (r && r.parentNode) {
        r.parentNode.removeChild(r);
      }
    }
    E.altCiz();
  };
  function panelAl(ad) {
    var g = E.$('#govde');
    if (!g) return null;
    if (paneller[ad] && paneller[ad].parentNode === g) return paneller[ad];
    var el = document.createElement('div');
    el.className = 'panel';
    el.setAttribute('data-panel', ad);
    g.appendChild(el);
    paneller[ad] = el;
    return el;
  }
  function yuzenGuncelle() {
    var yk = E.$('#yuzen-kok');
    if (yk) {
      if (E.ekran === 'mesajlar' && !E.misafir) {
        yk.innerHTML = E.veri.mesajCip === 'meclis'
          ? '<button class="yuzen" data-is="oda-kur" aria-label="Meclis odası kur">' + ikon('account-multiple-plus-outline') + '</button>'
          : '<button class="yuzen" data-is="yeni-mesaj" aria-label="Yeni mesaj">' + ikon('message-plus') + '</button>';
      } else {
        yk.innerHTML = '';
      }
    }
    var ykKok = E.$('#yk-kok'), ykHap = E.$('#yk-hap');
    if (ykKok && ykHap) {
      if (E.ekran === 'sura' && ykBekleyen.length) {
        ykKok.hidden = false;
        requestAnimationFrame(function () { ykHap.classList.add('acik'); });
      } else {
        ykHap.classList.remove('acik');
        ykKok.hidden = true;
      }
    }
  }
  E.git = function (ekran) {
    var onceki = E.ekran;
    var g = E.$('#govde');
    if (!g) return;
    var ana = ekran in ANA_SEKME;
    var pAd = ana ? ekran : '_alt';
    var mevcut = paneller[pAd];

    // Aynı aktif sekmeye tekrar dokunma: bekleyen yeni kelam varsa uygula; yoksa en üste akıcı kaydır veya tazele
    if (onceki === ekran && ana && mevcut && !mevcut.hidden) {
      if (ekran === 'sura' && E._suraListe && E._suraListe.bekleyenVar && E._suraListe.bekleyenVar()) {
        E.is['yeni-kelam-ac']();
        return;
      }
      if (mevcut.scrollTop > 12) {
        mevcut.scrollTo({ top: 0, behavior: 'smooth' });
        E.dokun(6);
      } else if (panelTazele[ekran]) {
        E.dokun(8);
        panelTazele[ekran]();
      }
      return;
    }

    var yon = '';
    if (ana && (onceki in ANA_SEKME) && onceki !== ekran) {
      yon = ANA_SEKME[ekran] > ANA_SEKME[onceki] ? 'ekran-sag' : 'ekran-sol';
    } else if (onceki !== ekran) {
      yon = 'ekran-belir';
    }

    E.ekran = ekran;
    E.altCiz();

    // diğer panelleri gizle (DOM ve kaydırma konumu korunur)
    Object.keys(paneller).forEach(function (k) {
      if (k !== pAd && paneller[k]) paneller[k].hidden = true;
    });

    var p = panelAl(pAd);
    var ilkKez = !p._kuruldu || !ana;
    p.hidden = false;
    p.classList.remove('ekran-sag', 'ekran-sol', 'ekran-belir');
    if (yon) {
      void p.offsetWidth;
      p.classList.add(yon);
    }

    if (ilkKez) {
      p.scrollTop = 0;
      p._kuruldu = true;
      panelZaman[pAd] = Date.now();
      (EKRAN[ekran] || EKRAN.sura)(p);
    } else if (panelTazele[ekran] && Date.now() - (panelZaman[pAd] || 0) > 30000) {
      panelZaman[pAd] = Date.now();
      if (ekran === 'sura' && E._suraListe && E._suraListe.kontrolEt) E._suraListe.kontrolEt();
      else panelTazele[ekran]();
    }
    yuzenGuncelle();
    if (E.videoSec) setTimeout(E.videoSec, 120);
  };
  E.kabukYenile = function (sessiz) {
    if (!E.oturum) return;
    if (sessiz && (E.ekran === 'kunye' || E.ekran === 'adap' || E.ekran === 'gayemiz')) return;
    var ana = E.ekran in ANA_SEKME;
    var pAd = ana ? E.ekran : '_alt';
    var p = paneller[pAd];
    if (!p) return;
    if (sessiz && E.ekran === 'sura' && E._suraListe) { E._suraListe.sessizYenile(); return; }
    if (sessiz && E.ekran === 'mesajlar') { E.sohbetleriYukle(); yuzenGuncelle(); return; }
    if (sessiz && E.ekran === 'suffe' && panelTazele.suffe) { panelTazele.suffe(); return; }
    var y = p.scrollTop;
    (EKRAN[E.ekran] || EKRAN.sura)(p, true);
    yuzenGuncelle();
    if (sessiz) setTimeout(function () { p.scrollTop = y; }, 40);
  };
  E.is.sekme = function (el) { E.dokun(6); E.git(el.getAttribute('data-ekran')); };

  // ---------- çekmece ----------
  E.is.cekmece = function () {
    clearTimeout(cekmeceZ);
    var kok = E.$('#cekmece-kok');
    if (!kok) return;
    kok.classList.remove('cekmece-kapaniyor');
    var b = E.ben || {};
    function it(x) {
      return '<button class="cm-it' + (E.ekran === x[0] ? ' on' : '') + '" data-is="cekmece-git" data-ekran="' + x[0] + '">' + ikon(x[1]) + x[2] + '</button>';
    }
    kok.innerHTML = '<div class="perde" data-is="cekmece-kapat"></div><div class="cekmece">' +
      '<button class="cm-bas" data-is="cekmece-git" data-ekran="profil"><span class="cm-dev">' + ikon('star-crescent') + '</span>' +
      '<span class="cm-lg">' + ikon('star-crescent') + 'ERKAM</span>' + E.avatar(b, 'cm-av') +
      '<b>' + esc(b.isim || '') + '</b><span class="cm-kn">@' + esc(b.kunye || '') + '</span></button>' +
      '<div class="cm-ic"><div class="cm-gb">MECLİS</div>' +
      [['profil', 'account-circle', 'Profil'], ['kunye', 'account-edit', 'Künye'], ['heybe', 'bag-personal', 'Heybe']].map(it).join('') +
      '<div class="cm-gb">ERKAM</div>' +
      [['adap', 'scale-balance', 'Adap ve Usul'], ['gayemiz', 'compass-rose', 'Gayemiz'], ['nizam', 'cog', 'Nizam']].map(it).join('') +
      (b.rol === 'yonetim' ? '<div class="cm-gb">YÖNETİM</div><button class="cm-it cm-yon" data-is="yonetim-ac">' + ikon('shield-crown-outline') + 'Yönetim Merkezi' +
        ((b.bekleyen_sikayet || 0) + (b.bekleyen_basvuru || 0) ? '<span class="cm-rozet">' + ((b.bekleyen_sikayet || 0) + (b.bekleyen_basvuru || 0)) + '</span>' : '') + '</button>' : '') +
      '</div><button class="cm-cik" data-is="cekmece-cikis">' + ikon('logout') + 'Meclisten Ayrıl</button></div>';
  };
  E.is['cekmece-cikis'] = function () { E.cekmeceKapat(true); return E.is.cikis(); };
  E.cekmeceKapat = function (aninda) {
    var kok = E.$('#cekmece-kok');
    if (!kok || !kok.firstChild) return;
    clearTimeout(cekmeceZ);
    if (aninda) { kok.classList.remove('cekmece-kapaniyor'); kok.innerHTML = ''; return; }
    kok.classList.add('cekmece-kapaniyor');
    cekmeceZ = setTimeout(function () { kok.classList.remove('cekmece-kapaniyor'); kok.innerHTML = ''; }, 185);
  };
  E.is['cekmece-kapat'] = function () { E.cekmeceKapat(); };
  E.is['cekmece-git'] = function (el) { E.cekmeceKapat(); E.git(el.getAttribute('data-ekran')); };

  var EKRAN = {};

  // ---------- Şûra ----------
  EKRAN.sura = function (g) {
    g.innerHTML = (E.misafir
      ? '<div class="serit misafir-serit" data-is="misafir-kapi">' + ikon('compass-outline') + '<span>Misafir olarak geziyorsun. Kelam neşretmek ve tasdiklemek için meclise katıl.</span></div>'
      : '<div style="height:22px"></div>') + '<div id="sura-liste"></div>';
    var onVeri = E.misafir ? null : (E.veri.sura || E.onbellekAl('sura'));
    E._suraListe = E.kelamListe(E.$('#sura-liste', g), { kaynak: 'sura', rpc: E.misafir ? 'misafir_sura' : null }, {
      bos: E.misafir ? 'Mecliste henüz herkese açık bir kelam yok.' : 'Henüz bir kelam nakşedilmemiş. İlk sen ol.',
      bosIkon: 'feather',
      ilkVeri: onVeri,
      yeniGeldi: function (yeniler) { E.yeniKelamGoster(yeniler); },
      yeniTemizle: function () { E.yeniKelamGizle(); },
      onbellek: function (d) {
        if (!E.misafir) { E.veri.sura = d; E.onbellekYaz('sura', d.slice(0, 15)); }
      }
    });
    panelTazele.sura = function () { return E._suraListe ? E._suraListe.sessizYenile() : Promise.resolve(); };
    E.cekYenile(g, function () { return E._suraListe ? E._suraListe.sessizYenile() : Promise.resolve(); });
  };

  // ---------- Suffe ----------
  EKRAN.suffe = function (g) {
    if (!E.misafir && !E.veri.suffe) E.veri.suffe = E.onbellekAl('suffe');
    g.innerHTML = '<div class="baslik">' + ikon('book-open-page-variant') + '<h2>Suffe Kütüphanesi</h2></div>' +
      '<div class="cipler" id="suffe-cip"></div><div id="suffe-liste">' + (E.veri.suffe ? '' : E.iskelet('ders', 3)) + '</div>';
    function ciz() {
      var c = E.veri.suffeCip;
      var cip = E.$('#suffe-cip', g), lst = E.$('#suffe-liste', g);
      if (!cip || !lst) return;
      cip.innerHTML = [['tumu', 'Tümü'], ['siber', 'Siber Güvenlik'], ['yazilim', 'Yazılım'], ['adap', 'Adap']].map(function (x) {
        return '<button class="cip' + (c === x[0] ? ' aktif' : '') + '" data-is="suffe-cip" data-cip="' + x[0] + '">' + x[1] + '</button>';
      }).join('');
      var d = (E.veri.suffe || []).filter(function (x) { return c === 'tumu' || x.kategori === c; });
      lst.innerHTML = d.length ? d.map(function (x) {
        var durum = x.yuzde >= 100 ? 'Tamamlandı' : x.yuzde > 0 ? '%' + x.yuzde + ' Okundu' : 'Başlamadı';
        return '<div class="kart ders" data-is="ders-ac" data-id="' + x.id + '"><div class="ust-satir"><span class="ikon-kutu">' + ikon(x.ikon) + '</span>' +
          '<div class="ad"><small>' + esc(SUFFE_KAT[x.kategori] || '') + '</small><b>' + esc(x.baslik) + '</b></div>' +
          '<span class="sure">' + ikon('clock-outline') + x.sure_dk + ' dk</span></div>' + (x.ozet ? '<p>' + esc(x.ozet) + '</p>' : '<p class="yakinda">İçerik yakında eklenecek.</p>') +
          '<div class="cubuk"><i style="width:' + Math.max(0, Math.min(100, x.yuzde)) + '%"></i></div><div class="durum">' + durum + '</div></div>';
      }).join('') : '<div class="bos-not">Bu rafta henüz ders yok.</div>';
    }
    function tazele() {
      return E.rpc(E.misafir ? 'misafir_suffe' : 'suffe_listesi').then(function (d) {
        E.veri.suffe = d || [];
        if (!E.misafir) E.onbellekYaz('suffe', E.veri.suffe);
        ciz();
      }).catch(function (h) {
        if (!E.veri.suffe && E.$('#suffe-liste', g)) E.$('#suffe-liste', g).innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>';
      });
    }
    E._suffeCiz = ciz;
    panelTazele.suffe = tazele;
    E.cekYenile(g, tazele);
    if (E.veri.suffe) ciz();
    tazele();
  };
  E.is['suffe-cip'] = function (el) { E.dokun(6); E.veri.suffeCip = el.getAttribute('data-cip'); if (E._suffeCiz) E._suffeCiz(); };
  E.is['ders-ac'] = function (el) { E.dersSayfa(+el.getAttribute('data-id')); };

  // ---------- Mesajlar ----------
  EKRAN.mesajlar = function (g) {
    if (!E.veri.sohbetler) E.veri.sohbetler = E.onbellekAl('sohbetler');
    g.innerHTML = '<div class="serit">' + ikon('shield-lock') + '<span>Kelamlarınız Dar-ul Erkam\'ın manevi emanetinde, mahremdir.</span></div>' +
      '<label class="ara-kutu">' + ikon('magnify') + '<input id="mesaj-ara" placeholder="Sohbet veya yoldaş ara..." autocomplete="off"></label>' +
      '<div class="cipler" id="mesaj-cip"></div><div id="mesaj-liste">' + (E.veri.sohbetler ? '' : E.iskelet('sohbet', 4)) + '</div>';
    yuzenGuncelle();
    function ciz() {
      var araEl = E.$('#mesaj-ara', g), cipEl = E.$('#mesaj-cip', g), kap = E.$('#mesaj-liste', g);
      if (!araEl || !cipEl || !kap) return;
      var c = E.veri.mesajCip, q = (araEl.value || '').toLocaleLowerCase('tr');
      var odaSay = (E.ben && E.ben.okunmamis_oda) || 0;
      cipEl.innerHTML = [['tumu', 'Tümü'], ['okunmayan', 'Okunmayanlar'], ['meclis', 'Meclis Odaları']].map(function (x) {
        return '<button class="cip' + (c === x[0] ? ' aktif' : '') + '" data-is="mesaj-cip" data-cip="' + x[0] + '">' + x[1] +
          (x[0] === 'meclis' && odaSay ? '<i class="cip-say">' + Math.min(odaSay, 99) + '</i>' : '') + '</button>';
      }).join('');
      if (E.ekran === 'mesajlar') yuzenGuncelle();
      if (c === 'meclis') { if (E.odaListesi) E.odaListesi(kap, q); return; }
      var d = (E.veri.sohbetler || []).filter(function (s) {
        if (c === 'okunmayan' && !(s.okunmamis > 0)) return false;
        if (!q) return true;
        return ((s.kisi && (s.kisi.isim + ' ' + s.kisi.kunye)) + ' ' + s.son).toLocaleLowerCase('tr').indexOf(q) !== -1;
      });
      kap.innerHTML = d.length ? d.map(function (s) {
        var k = s.kisi || {};
        return '<div class="kart sohbet-satir" data-is="sohbet-ac" data-id="' + esc(k.id) + '">' + E.avatar(k) +
          '<div class="orta"><b>' + esc(k.isim || 'Yoldaş') + E.rozetVar(k) + '</b><span>' + (s.benden ? 'Sen: ' : '') + esc(s.son) + '</span></div>' +
          '<div class="sag' + (s.okunmamis > 0 ? ' yeni' : '') + '">' + esc(E.kisaZaman(s.zaman)) +
          (s.okunmamis > 0 ? '<span class="sayi">' + s.okunmamis + '</span>' : '') + '</div></div>';
      }).join('') : '<div class="bos-not">' + ikon('message-text-outline') +
        (c === 'okunmayan' ? 'Okunmamış mesajın yok.' : q ? 'Aradığın sohbet bulunamadı.' : 'Henüz bir sohbetin yok. Bir yoldaşa selam ver.') + '</div>';
    }
    E._mesajCiz = ciz;
    E.$('#mesaj-ara', g).oninput = ciz;
    panelTazele.mesajlar = E.sohbetleriYukle;
    E.cekYenile(g, E.sohbetleriYukle);
    if (E.veri.sohbetler) ciz();
    E.sohbetleriYukle();
  };
  E.sohbetleriYukle = function () {
    return E.rpc('sohbet_listesi').then(function (d) {
      E.veri.sohbetler = d || [];
      E.onbellekYaz('sohbetler', E.veri.sohbetler.slice(0, 25));
      if (E._mesajCiz && E.$('#mesaj-liste')) E._mesajCiz();
    }).catch(function (h) {
      if (!E.veri.sohbetler && E.$('#mesaj-liste')) {
        E.$('#mesaj-liste').innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>';
      }
    });
  };
  E.is['mesaj-cip'] = function (el) { E.dokun(6); E.veri.mesajCip = el.getAttribute('data-cip'); if (E._mesajCiz) E._mesajCiz(); };
  E.is['sohbet-ac'] = function (el) {
    var id = el.getAttribute('data-id');
    var s = (E.veri.sohbetler || []).filter(function (x) { return x.kisi && x.kisi.id === id; })[0];
    E.sohbetSayfa(s ? s.kisi : { id: id });
  };
  E.is['yeni-mesaj'] = function () { E.yoldasSec(); };

  // ---------- Profil ----------
  E.profilGovde = function (p, benim) {
    var kapak = p.kapak_yol ? ' style="background-image:url(\'' + esc(E.gorselUrl(p.kapak_yol)) + '\')"' : '';
    var h = '<div class="kapak"' + kapak + '>' + (benim ? '<button class="dgm" data-is="gorsel-degis" data-tur="kapak" aria-label="Kapak görseli">' + ikon('camera-plus') + '</button>' : '') + '</div>' +
      '<div class="profil-bas"><div class="buyuk">' + E.avatar(p) +
      (benim ? '<button class="kam" data-is="gorsel-degis" data-tur="avatar" aria-label="Profil görseli">' + ikon('camera') + '</button>' : '') + '</div>' +
      '<h3>' + esc(p.isim) + E.rozetVar(p) + '</h3><div class="kunye">@' + esc(p.kunye) + '</div>' +
      '<div class="bio"><span>' + esc(p.biyografi || '') + '</span>' + (benim ? '<button data-is="cekmece-git" data-ekran="kunye" aria-label="Düzenle">' + ikon('pencil') + '</button>' : '') + '</div>';
    if (!benim) {
      var d = p.iliski === 'onayli' ? ['cerceve', 'account-check', 'Yoldaşsınız'] : p.iliski === 'bekliyor' ? ['cerceve', 'account-clock', 'İstek Gönderildi'] : ['dolu', 'account-plus', 'Yoldaş Edin'];
      h += '<div class="profil-dgm"><button class="' + d[0] + '" data-is="yoldas-edin" data-id="' + esc(p.id) + '">' + ikon(d[1]) + d[2] + '</button>' +
        '<button class="cerceve" data-is="mesaj-yaz" data-id="' + esc(p.id) + '">' + ikon('message-text-outline') + 'Mesaj</button></div>';
    }
    h += '</div><div class="sayilar"><button data-is="yoldas-liste" data-id="' + esc(p.id) + '" data-yon="edindigi"><b>' + (p.takip_edilen_sayisi || 0) + '</b> Yoldaş Edindiği</button>' +
      '<i></i><button data-is="yoldas-liste" data-id="' + esc(p.id) + '" data-yon="yoldaslari"><b>' + (p.yoldas_sayisi || 0) + '</b> Yoldaşları</button></div>';
    return h;
  };
  E.profilSekmeleri = function (kap, p, benim, durum) {
    var s = durum.sekme;
    kap.innerHTML = '<div class="sekmeler">' + [['kelam', 'Kelamlar'], ['cevap', 'Cevaplar'], ['istisare', 'İstişareler']].map(function (x) {
      return '<button class="' + (s === x[0] ? 'aktif' : '') + '" data-psekme="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>' + (s === 'kelam' && p.seckin ? '<div class="seckin-kap"><div class="seckin-et">' + ikon('bookmark') + 'Seçkin kelam</div>' + E.kelamKart(p.seckin) + '</div>' : '') + '<div class="pl"></div>';
    var arg = s === 'kelam' ? { kaynak: 'yazar', yazar: p.id } : s === 'cevap' ? { kaynak: 'cevap', yazar: p.id } : { kaynak: 'ara', metin: '@' + p.kunye };
    var bos = s === 'kelam' ? (benim ? 'Henüz kelam nakşetmedin.' : 'Bu yoldaş henüz kelam nakşetmemiş.')
      : s === 'cevap' ? 'Henüz verilmiş bir cevap yok.' : 'Henüz bu künyenin anıldığı bir istişare yok.';
    var liste = E.kelamListe(E.$('.pl', kap), arg, { bos: p.seckin && s === 'kelam' ? '' : bos, haric: p.seckin ? p.seckin.id : null, kart: s === 'cevap' ? { zamanUstte: true } : null });
    E.$('.sekmeler', kap).onclick = function (o) {
      var b = o.target.closest('[data-psekme]');
      if (!b) return;
      E.dokun(6);
      durum.sekme = b.getAttribute('data-psekme');
      E.profilSekmeleri(kap, p, benim, durum);
    };
    return liste;
  };
  EKRAN.profil = function (g) {
    var durum = { sekme: 'kelam' }, pListe = null;
    function ciz() {
      g.innerHTML = E.profilGovde(E.ben, true) + '<div id="profil-alt"></div>';
      pListe = E.profilSekmeleri(E.$('#profil-alt', g), E.ben, true, durum);
      E.cekYenile(g, tazele);
    }
    function tazele() {
      return E.beniYenile().then(function (degisti) {
        if (degisti && E.$('#profil-alt', g)) ciz();
        else if (pListe) return pListe.sessizYenile();
      });
    }
    panelTazele.profil = tazele;
    ciz();
    E.beniYenile().then(function (degisti) { if (degisti && E.$('#profil-alt', g)) ciz(); });
  };
  // ---------- Künye ----------
  EKRAN.kunye = function (g) {
    var b = E.ben;
    g.innerHTML = '<div class="kunye-ust"><button data-is="gorsel-degis" data-tur="avatar" aria-label="Profil görseli">' + E.avatar(b) + '</button>' +
      '<h2>Künyeyi Nakşet</h2><p>Siber meclisteki kimliğini şekillendir.</p></div>' +
      '<div class="kart form" style="padding:26px 22px 8px;border-radius:30px">' +
      '<label for="k-isim">İsim Soyisim</label><input class="girdi" id="k-isim" maxlength="40" value="' + esc(b.isim) + '">' +
      '<label for="k-kunye">Kullanıcı Adı</label><input class="girdi" id="k-kunye" maxlength="21" autocapitalize="none" autocomplete="off" spellcheck="false" value="@' + esc(b.kunye) + '">' +
      '<label for="k-bio">Biyografi</label><textarea class="girdi" id="k-bio" maxlength="160">' + esc(b.biyografi || '') + '</textarea></div>' +
      '<button class="genis" data-is="kunye-kaydet">Mühürle ve Profile Dön ' + ikon('check') + '</button>';
  };
  E.is['kunye-kaydet'] = function (el) {
    el.disabled = true;
    return E.rpc('profil_guncelle', {
      p_isim: E.$('#k-isim').value, p_kunye: E.$('#k-kunye').value, p_biyografi: E.$('#k-bio').value
    }).then(function (b) {
      E.ben = b;
      E.onbellekYaz('ben', b);
      if (paneller.profil) paneller.profil._kuruldu = false;
      E.git('profil');
    }, function (h) { el.disabled = false; throw h; });
  };

  // ---------- Adap ve Usul ----------
  EKRAN.adap = function (g) {
    var m = [
      ['incognito-circle', '1. Sırrın Muhafazası', 'Mecliste paylaşılan sıfırıncı gün (0-day) açıkları, özel kodlar ve yoldaş kimlikleri dışarıya aktarılamaz. Mahremiyet en büyük onurumuzdur.'],
      ['hand-heart', '2. İlmin İnfakı', 'Edinilen bilgi saklanmaz. Suffe meclisinde öğrenilen her siber güvenlik taktiği, bir diğer yoldaşa aktarılmak zorundadır.'],
      ['shield-sword', '3. Savunma Önceliği', 'Öğrenilen sızma testi ve zafiyet analiz yöntemleri, yalnızca sistemleri korumak ve açık kapatmak amacıyla kullanılır. Yıkıcı olmak yasaktır.'],
      ['handshake', '4. Yoldaşlık Hukuku', 'Şûra meclisinde hiçbir yoldaşın bilgisi hor görülmez. Üslup, bir ERKAM mensubunun kimliğidir.']
    ];
    g.innerHTML = '<div class="baslik cizgili">' + ikon('scale-balance') + '<h2>Adap ve Usul</h2></div>' +
      '<div class="anayasa">' + ikon('star-crescent') + '<h3>ERKAM ANAYASASI</h3><p>Bu meclise adım atan her yoldaş, aşağıdaki düsturlara riayet etmekle mükelleftir.</p></div>' +
      m.map(function (x) {
        return '<div class="kart madde"><span class="ikon-kutu">' + ikon(x[0]) + '</span><div class="ic"><b>' + x[1] + '</b><span>' + esc(x[2]) + '</span></div></div>';
      }).join('') +
      '<p class="soz">"İlim, paylaşıldıkça çoğalır; ahlak, yaşatıldıkça yücelir."</p>' +
      '<p class="imza">ERKAM Meclisi olarak bu nizamın koruyucularıyız.</p>';
  };

  // ---------- Gayemiz ----------
  EKRAN.gayemiz = function (g) {
    var m = [
      ['history', 'Neden ERKAM?', 'İsmimizi, İslam tarihinin ilk gizli eğitim ve istişare merkezi olan Hz. Erkam bin Ebi\'l-Erkam\'ın evinden (Dar-ul Erkam) alıyoruz. O ev, bilginin, güvenin ve ahlakın sığınağıydı. Biz de bugün, dijital dünyanın karmaşasında mahremiyeti ve ahlaki değerleri merkeze alan bir "yoldaşlık evi" inşa ediyoruz.'],
      ['shield-lock', 'Dijital Ahlak', 'Amacımız; algoritmaların insan psikolojisini yönettiği değil, insanın teknolojiyi kendi değerleri ve ahlakı doğrultusunda şekillendirdiği bir meclis kurmaktır. ERKAM, nefret söyleminden uzak, bilgi paylaşımının esas olduğu, yoldaşlık hukukuna dayalı bir siber duruştur.'],
      ['rocket-launch', 'Vizyonumuz', 'Siber güvenlikte uzmanlaşmış, teknolojiyle ahlakı harmanlayan bir yoldaş topluluğu oluşturmak. Bilginin infak edildiği, yardımlaşmanın kodlandığı ve dijital mahremiyetin bir hak olarak değil, bir kültür olarak yaşandığı bir gelecek tasarlıyoruz.']
    ];
    g.innerHTML = '<div class="baslik cizgili">' + ikon('compass-rose') + '<h2>Gayemiz</h2></div>' +
      m.map(function (x) { return '<div class="kart gaye">' + ikon(x[0]) + '<h3>' + x[1] + '</h3><p>' + esc(x[2]) + '</p></div>'; }).join('');
  };

  // ---------- Nizam ----------
  function anahtar(acik) { return '<span class="anahtar' + (acik ? ' acik' : '') + '"><i>' + ikon('star-crescent') + '</i></span>'; }
  E.$anahtar = anahtar;
  EKRAN.nizam = function (g) {
    var b = E.ben;
    var surum = '0.1';
    try { if (window.Android && Android.surum) surum = Android.surum(); } catch (e) { /* köprü yok */ }
    g.innerHTML = '<div class="baslik">' + ikon('cog') + '<h2>Nizam</h2></div>' +
      '<div class="bolum">GÜVENLİK VE GİZLİLİK</div><div class="grup">' +
      '<button class="satir" data-is="ayar-biyometrik"><span class="ikon-kutu">' + ikon('fingerprint') + '</span><span class="orta"><b>Biyometrik Mühür</b><span>Girişte parmak izi / yüz tanıma ister</span></span>' + anahtar(E.tercih('biyometrik') === '1') + '</button>' +
      '<button class="satir" data-is="ayar-izole"><span class="ikon-kutu">' + ikon('incognito-circle') + '</span><span class="orta"><b>İzole Kimlik (Gizli Hesap)</b><span>Profilini sadece tasdikli yoldaşlar görür</span></span>' + anahtar(b.izole) + '</button></div>' +
      '<div class="bolum">SİSTEM TERCİHLERİ</div><div class="grup">' +
      '<button class="satir" data-is="ayar-fecr"><span class="ikon-kutu">' + ikon('theme-light-dark') + '</span><span class="orta"><b>Fecr Modu (Açık Tema)</b><span>Meclis arayüzünü aydınlatır</span></span>' + anahtar(E.tercih('fecr') !== '0') + '</button>' +
      '<button class="satir" data-is="bildirim-ayar-ac"><span class="ikon-kutu">' + ikon('bell-ring') + '</span><span class="orta"><b>Bildirim Ayarları</b><span>' + (E.tercih('bildirim') !== '0' ? 'Hangi bildirimlerin telefonuna geleceğini seç' : 'Telefon bildirimleri kapalı') + '</span></span>' + ikon('chevron-right', 'ok') + '</button></div>' +
      '<div class="bolum">MECLİS HUZURU</div><div class="grup">' +
      '<button class="satir duz" data-is="engeller-ac">' + ikon('account-cancel-outline') + '<span class="orta"><b>Engellenenler ve Sessize Alınanlar</b><span>Kimi görmek istemediğini sen seçersin</span></span>' + ikon('chevron-right', 'ok') + '</button></div>' +
      '<div class="bolum">EMANET VE HUKUK</div><div class="grup">' +
      '<button class="satir duz" data-is="emanet-ac">' + ikon('shield-check-outline') + '<span class="orta"><b>Emanet ve Hukuk</b><span>KVKK, gizlilik, şartlar, verilerimi indir</span></span>' + ikon('chevron-right', 'ok') + '</button></div>' +
      '<div class="bolum">HESAP YÖNETİMİ</div><div class="grup">' +
      '<button class="satir duz" data-is="cekmece-git" data-ekran="kunye">' + ikon('at') + '<span class="orta"><b>Künye (Kullanıcı Adı) Değiştir</b></span>' + ikon('chevron-right', 'ok') + '</button>' +
      '<button class="satir duz" data-is="eposta-degistir">' + ikon('email-edit-outline') + '<span class="orta"><b>E-posta Adresi</b><span>' + esc((E.oturum && E.oturum.user && E.oturum.user.email) || '') + '</span></span>' + ikon('chevron-right', 'ok') + '</button>' +
      '<button class="satir duz" data-is="sifre-guncelle">' + ikon('key-chain') + '<span class="orta"><b>Şifre Güncelle</b></span>' + ikon('chevron-right', 'ok') + '</button>' +
      '<button class="satir duz" data-is="cihazlar-ac">' + ikon('devices') + '<span class="orta"><b>Oturum Açık Cihazlar</b><span>Hangi telefonlarda giriş yapılı</span></span>' + ikon('chevron-right', 'ok') + '</button>' +
      '<button class="satir duz kirmizi" data-is="cikis">' + ikon('logout') + '<span class="orta"><b>Meclisten Ayrıl (Çıkış Yap)</b></span></button></div>' +
      '<div class="grup"><button class="satir duz" data-is="uzlet-ac">' + ikon('moon-waning-crescent') + '<span class="orta"><b>Uzlete Çekil</b><span>Hesabını silmeden bir süre gizle</span></span>' + ikon('chevron-right', 'ok') + '</button></div>' +
      '<div class="grup"><button class="satir duz kirmizi" data-is="hesap-sil">' + ikon('account-remove') + '<span class="orta"><b>Hesabımı Kalıcı Olarak Sil</b></span></button></div>' +
      (E.playSurumu && E.playSurumu() ? '' : '<div class="grup"><button class="satir duz" data-is="guncelleme-denetle">' + ikon('cellphone-arrow-down') + '<span class="orta"><b>Güncellemeleri Denetle</b><span>Şu an: ERKAM v' + esc(surum) + '</span></span>' + ikon('chevron-right', 'ok') + '</button></div>') +
      '<div class="surum">ERKAM v' + esc(surum) + '</div>';
  };
  E.is['ayar-fecr'] = function () {
    E.tercih('fecr', E.tercih('fecr') !== '0' ? '0' : '1');
    E.temaUygula();
    E.kabukYenile(true);
  };
  E.is['ayar-bildirim'] = function () {
    var ac = E.tercih('bildirim') === '0';
    E.tercih('bildirim', ac ? '1' : '0');
    if (ac) { E.bildirimKur(); }
    else {
      if (E._fcm) E.rpc('cihaz_sil', { p_token: E._fcm }).catch(function () {});
      E._fcm = null;
      try { if (window.Android && Android.bildirimDurdur) Android.bildirimDurdur(); } catch (e) { /* yok */ }
    }
    E.kabukYenile(true);
  };
  E.is['ayar-izole'] = function () {
    var yeni = !E.ben.izole;
    return E.rpc('izole_ayarla', { p_acik: yeni }).then(function (r) {
      E.ben.izole = !!r;
      E.kabukYenile(true);
    });
  };
  E.is['ayar-biyometrik'] = function () {
    if (E.tercih('biyometrik') === '1') { E.tercih('biyometrik', '0'); E.kabukYenile(true); return; }
    var durum = 'yok';
    try { if (window.Android && Android.biyometrikDurum) durum = Android.biyometrikDurum(); } catch (e) { /* köprü yok */ }
    if (durum === 'yok') { E.tost('Cihazında biyometrik mühür (parmak izi/yüz) donanımı bulunmuyor.', 'kotu'); return; }
    if (durum === 'kayitsiz') { E.tost('Telefonuna önce bir parmak izi kaydetmelisin.', 'kotu'); return; }
    E.biyometrikSor(function (tamam) {
      if (!tamam) return;
      E.tercih('biyometrik', '1');
      if (E.ekran === 'nizam') E.kabukYenile(true);
    });
  };
  E.is['sifre-guncelle'] = function () {
    var p = E.katmanAc('<h3>Şifre Güncelle</h3><p>Yeni şifren en az 6 karakter olmalı.</p>' +
      '<input class="girdi" type="password" id="s1" placeholder="Yeni şifre" autocomplete="new-password">' +
      '<input class="girdi" type="password" id="s2" placeholder="Yeni şifre (tekrar)" autocomplete="new-password">' +
      '<div class="dgm"><button class="cerceve" data-is="katman-kapat">İptal</button><button class="dolu" data-is="sifre-kaydet">Güncelle</button></div>', 'pencere');
    setTimeout(function () { var g = E.$('#s1', p); if (g) g.focus(); }, 80);
  };
  E.is['sifre-kaydet'] = function (el) {
    var a = E.$('#s1').value, b = E.$('#s2').value;
    if (a.length < 6) { E.tost('Şifre en az 6 karakter olmalı.', 'kotu'); return; }
    if (a !== b) { E.tost('Şifreler birbirini tutmuyor.', 'kotu'); return; }
    el.disabled = true;
    return E.sb.auth.updateUser({ password: a }).then(function (r) {
      el.disabled = false;
      if (r.error) throw r.error;
      E.katmanKapat();
      E.tost('Şifren güncellendi.', 'iyi');
    }, function (h) { el.disabled = false; throw h; });
  };
  E.is.cikis = function () {
    return E.sor('Meclisten Ayrıl', 'Oturumun bu cihazda kapatılacak.', 'Çıkış Yap', true).then(function (evet) {
      if (evet) return E.cikisYap();
    });
  };
  E.is['hesap-sil'] = function () {
    return E.sor('Hesabımı Sil', 'Künyen, kelamların, mesajların ve heyben kalıcı olarak silinir. Bu işlem geri alınamaz.', 'Kalıcı Olarak Sil', true).then(function (evet) {
      if (!evet) return;
      return E.dosyalarimiSil().then(function () { return E.rpc('hesabimi_sil'); }).then(function () {
        E.tost('Hesabın silindi. Yolun açık olsun yoldaş.');
        return E.cikisYap();
      });
    });
  };

  // ---------- Heybe ----------
  EKRAN.heybe = function (g) {
    g.innerHTML = '<div class="baslik cizgili">' + ikon('bag-personal') + '<div><h2>Heybe</h2><p>Sır gibi sakladığın kelamlar</p></div></div><div id="heybe-liste"></div>';
    E._heybeListe = E.kelamListe(E.$('#heybe-liste'), { kaynak: 'heybe' }, { bos: 'Heyben şu an boş yoldaş.', bosIkon: 'bag-personal-outline', kart: { muhurlu: true } });
  };

  // ---------- profilimi tazele ----------
  E.beniYenile = function () {
    return E.rpc('ben').then(function (b) {
      if (!b) return false;
      var eski = JSON.stringify(E.ben);
      E.ben = b;
      E.onbellekYaz('ben', b);
      if (b.uzak && E.uzakEkrani) { E.uzakEkrani(); return false; }
      E.rozetCiz();
      return eski !== JSON.stringify(b);
    }).catch(function () { return false; });
  };
})();
