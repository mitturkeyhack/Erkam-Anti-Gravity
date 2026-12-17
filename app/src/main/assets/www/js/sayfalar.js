// ERKAM — tam ekran sayfalar ve katmanlar: kelam, yoldaş profili, sohbet, ders, arama, bildirimler, yeni neşir
(function () {
  'use strict';
  var E = window.E, esc = E.esc, ikon = E.ikon;

  // ---------- Kelam (detay + cevaplar) ----------
  E.kelamSayfa = function (id) {
    var veri = null;
    var onKelam = E._kelamVeri && E._kelamVeri[id];
    var tanim = {
      ad: 'kelam', kelamId: id,
      html: E.sayfaBasligi('<div class="ad">Kelam</div>', '<button class="ikb" data-is="kelam-menu-ust" aria-label="Seçenekler">' + ikon('dots-vertical') + '</button>') +
        '<div class="ic">' + (onKelam ? '<div style="height:20px"></div>' + E.kelamKart(onKelam, { acik: true }) + '<div class="ara-bolum">CEVAPLAR</div>' + E.iskelet('cevap', 2) : E.iskelet('kelam', 2)) + '</div>' +
        '<div class="yaz-kap"><div class="kime" hidden></div><div class="yaz"><textarea rows="1" maxlength="500" placeholder="Cevabını nakşet..."></textarea><button aria-label="Gönder" disabled>' + ikon('send') + '</button></div></div>',
      kur: function (el) {
        var ic = E.$('.ic', el), alan = E.$('.yaz textarea', el), dgm = E.$('.yaz button', el), kime = E.$('.kime', el);
        if (onKelam && E.videoBagla) E.videoBagla(ic);
        function kimeGoster(k) {
          var y = (k && k.yazar) || {};
          if (!y.id && !y.kunye) return;
          kime.hidden = false;
          kime.innerHTML = ikon('handshake-outline') + (E.ben && y.id === E.ben.id ? 'Kendi kelamına cevap' : '<b>@' + esc(y.kunye || '') + '</b> kelamına cevap');
        }
        if (onKelam) kimeGoster(onKelam);
        function ciz(yeniId) {
          ic.innerHTML = '<div style="height:20px"></div>' + E.kelamKart(veri.kelam, { acik: true }) +
            (veri.cevaplar.length ? '<div class="ara-bolum">CEVAPLAR</div>' + veri.cevaplar.map(function (c) { return E.kelamKart(c, { cevap: true, zamanUstte: true }); }).join('')
              : '<div class="bos-not" style="padding:30px">Henüz verilmiş bir cevap yok. İlk cevabı sen nakşet.</div>');
          if (yeniId) {
            var yEl = E.$('[data-kelam="' + yeniId + '"]', ic);
            if (yEl) yEl.classList.add('yeni-oge');
          }
          if (E.videoBagla) E.videoBagla(ic);
        }
        function yukle() {
          return E.rpc('kelam_detay', { p_id: id }).then(function (d) {
            if (!d || !d.kelam) { ic.innerHTML = '<div class="bos-not">' + ikon('alert-circle-outline') + 'Aradığın kelam mecliste bulunamadı.</div>'; E.$('.yaz-kap', el).hidden = true; return; }
            veri = d; tanim.veri = d; ciz();
            kimeGoster(d.kelam);
          }).catch(function (h) { if (!onKelam) ic.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
        }
        tanim.yukle = yukle;
        alan.oninput = function () {
          dgm.disabled = !alan.value.trim();
          alan.style.height = 'auto'; alan.style.height = Math.min(alan.scrollHeight, 130) + 'px';
        };
        dgm.onclick = function () {
          var m = alan.value.trim();
          if (!m || !veri) return;
          dgm.disabled = true;
          E.dokun(8);
          E.rpc('kelam_nakset', { p_icerik: m, p_kategori: veri.kelam.kategori, p_muhurler: [], p_gorsel: null, p_ust: id }).then(function (c) {
            alan.value = ''; alan.style.height = 'auto';
            veri.cevaplar.push(c); veri.kelam.cevap_sayisi = (veri.kelam.cevap_sayisi || 0) + 1;
            if (E._kelamVeri[id]) E._kelamVeri[id].cevap_sayisi = veri.kelam.cevap_sayisi;
            E.$$('[data-kelam="' + id + '"] [data-is="kelam-ac"] span').forEach(function (sp) { sp.textContent = veri.kelam.cevap_sayisi; });
            ciz(c && c.id); ic.scrollTo({ top: ic.scrollHeight, behavior: 'smooth' });
          }).catch(function (h) { dgm.disabled = false; E.tost(E.hataMetni(h), 'kotu'); });
        };
        tanim.odak = function () { alan.focus(); };
        yukle();
      }
    };
    E.sayfaAc(tanim);
  };
  E.is['cevap-odak'] = function () { var t = E.yigin[E.yigin.length - 1]; if (t && t.odak) t.odak(); };

  function kelamMenu(id, yazarId, ustSayfa) {
    var benim = E.ben && yazarId === E.ben.id, yonetim = E.ben && E.ben.rol === 'yonetim';
    var h = '<div class="yi" style="padding:10px 0 16px">';
    var kv = (E._kelamVeri || {})[id] || (ustSayfa && E.yigin.length && E.yigin[E.yigin.length - 1].veri ? E.yigin[E.yigin.length - 1].veri.kelam : null);
    if (kv && !kv.ust_id) h += '<button class="secenek" data-is="menu-ulak" data-id="' + id + '">' + ikon('email-fast-outline') + 'Ulakla Gönder<small>Görsel kart olarak paylaş</small></button>';
    h += '<button class="secenek" data-is="menu-heybe" data-id="' + id + '">' + ikon(kv && kv.heybemde ? 'bag-personal' : 'bag-personal-outline') + (kv && kv.heybemde ? 'Heybeden Çıkar' : 'Heybeye Ekle') + '<small>Sonra okumak için sakla</small></button>';
    if (benim && kv) {
      var kalan = 15 - Math.floor((Date.now() - new Date(kv.olusturma).getTime()) / 60000);
      if (kalan > 0) h += '<button class="secenek" data-is="kelam-tadil" data-id="' + id + '">' + ikon('file-document-edit-outline') + 'Tadil Et<small>' + kalan + ' dk kaldı</small></button>';
      if (!kv.ust_id) {
        var seckin = E.ben && E.ben.seckin && E.ben.seckin.id === id;
        h += '<button class="secenek" data-is="kelam-seckin" data-id="' + id + '">' + ikon(seckin ? 'bookmark-off-outline' : 'bookmark-outline') + (seckin ? 'Seçkinden Kaldır' : 'Seçkin Yap') + '<small>Profilinin en üstünde durur</small></button>';
      }
    }
    if (benim || yonetim) h += '<button class="secenek kirmizi" data-is="kelam-sil" data-id="' + id + '" data-ust="' + (ustSayfa ? 1 : 0) + '">' + ikon('delete-outline') + (benim ? 'Kelamı Sil' : 'Kelamı Kaldır (Yönetim)') + '</button>';
    if (!benim) h += '<button class="secenek" data-is="kelam-sikayet" data-id="' + id + '">' + ikon('flag-outline') + 'Şikâyet Et</button>';
    if (!benim && kv && kv.yazar && kv.yazar.id) {
      E._engelKisi = kv.yazar;
      h += '<button class="secenek" data-is="engel-yap" data-tur="sessiz" data-id="' + esc(kv.yazar.id) + '">' + ikon('volume-off') + '@' + esc(kv.yazar.kunye) + ' adlı yoldaşı sessize al</button>';
      h += '<button class="secenek kirmizi" data-is="engel-yap" data-tur="engel" data-id="' + esc(kv.yazar.id) + '">' + ikon('account-cancel-outline') + '@' + esc(kv.yazar.kunye) + ' adlı yoldaşı engelle</button>';
    }
    h += '<button class="secenek" data-is="katman-kapat">' + ikon('close') + 'Vazgeç</button></div>';
    E.katmanAc(h, 'yaprak kisa');
  }
  E.is['kelam-menu-ust'] = function () {
    var t = E.yigin[E.yigin.length - 1];
    if (!t || !t.veri) return;
    kelamMenu(t.veri.kelam.id, t.veri.kelam.yazar && t.veri.kelam.yazar.id, true);
  };
  E.is['menu-ulak'] = function (el) { E.katmanKapat(); return E.is.ulak(el); };
  E.is['menu-heybe'] = function (el) { E.katmanKapat(); return E.is.heybe(el); };
  E.is['kelam-menu'] = function (el) { kelamMenu(el.getAttribute('data-id'), el.getAttribute('data-yazar'), false); };
  E.is['kelam-sil'] = function (el) {
    var id = el.getAttribute('data-id'), ust = el.getAttribute('data-ust') === '1';
    E.katmanKapat();
    return E.sor('Kelamı Sil', 'Bu kelam ve altındaki cevaplar kalıcı olarak silinecek.', 'Sil', true).then(function (evet) {
      if (!evet) return;
      return E.rpc('kelam_sil', { p_id: id }).then(function (oldu) {
        if (!oldu) { E.tost('Kelam silinemedi.', 'kotu'); return; }
        if (E._suraListe) E._suraListe.cikar(id);
        if (E._heybeListe) E._heybeListe.cikar(id);
        if (ust) E.sayfaKapat();
        else { var t = E.yigin[E.yigin.length - 1]; if (t && t.yukle) t.yukle(); }
      });
    });
  };
  E.is['kelam-sikayet'] = function (el) {
    var id = el.getAttribute('data-id');
    E.katmanKapat();
    return E.sor('Şikâyet Et', 'Bu kelam, Adap ve Usul\'e aykırı olduğu gerekçesiyle yönetime bildirilecek.', 'Bildir', true).then(function (evet) {
      if (!evet) return;
      return E.rpc('sikayet_et', { p_kelam: id, p_sebep: 'Adap ve Usul\'e aykırı içerik' }).then(function () {
        E.tost('Şikâyetin yönetime ulaştı.', 'iyi');
      });
    });
  };

  // ---------- Yoldaş Profili ----------
  E.yoldasSayfa = function (kunye) {
    var p = null, durum = { sekme: 'kelam' };
    var tanim = {
      ad: 'yoldas',
      html: E.sayfaBasligi('<div class="ad">Yoldaş Profili</div>', '<button class="ikb" data-is="yoldas-menu" aria-label="Seçenekler">' + ikon('dots-vertical') + '</button>') + '<div class="ic">' + E.iskelet('profil') + '</div>',
      kur: function (el) {
        var ic = E.$('.ic', el);
        function ciz() {
          var en = p.engel || {};
          if (en.ben === 'engel' || en.o) {
            ic.innerHTML = '<div class="uzl-profil eng-profil"><div class="uzl-ay">' + ikon('account-cancel-outline') + '</div><b>' + esc(p.isim) + '</b><small>@' + esc(p.kunye) + '</small>' +
              (en.ben === 'engel' ? '<p>Bu yoldaşı engelledin. Birbirinizin kelamlarını göremez, mesajlaşamazsınız.</p><button class="cerceve" data-is="engel-kaldir" data-id="' + esc(p.id) + '">Engeli Kaldır</button>'
                : '<p>Bu yoldaş seni engellemiş. Kelamlarını göremez, ona mesaj gönderemezsin.</p>') + '</div>';
            return;
          }
          if (p.uzlet) { ic.innerHTML = '<div class="uzl-profil"><div class="uzl-ay">' + ikon('moon-waning-crescent') + '</div><b>' + esc(p.isim) + '</b><small>@' + esc(p.kunye) + '</small><p>Bu yoldaş şu an uzlette. Döndüğünde profili yeniden görünecek.</p></div>'; return; }
          ic.innerHTML = (en.ben === 'sessiz' ? '<div class="eng-serit">' + ikon('volume-off') + '<span>Bu yoldaşı sessize aldın.</span><button data-is="engel-kaldir" data-id="' + esc(p.id) + '">Sessizden çıkar</button></div>' : '') +
            E.profilGovde(p, false) + (p.gorebilir ? '<div class="pa"></div>'
            : '<div class="kilit">' + ikon('incognito-circle') + '<b>Bu yoldaşın kimliği izole.</b><br>Kelamlarını yalnızca tasdikli yoldaşları görür.</div>');
          if (p.gorebilir) E.profilSekmeleri(E.$('.pa', ic), p, false, durum);
        }
        function yukle() {
          return E.rpc('profil_getir', { p_kunye: kunye }).then(function (d) {
            if (!d) { ic.innerHTML = '<div class="bos-not">' + ikon('account-remove') + 'Yoldaş bulunamadı.</div>'; return; }
            p = d; tanim.profil = d; ciz();
          }).catch(function (h) { ic.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
        }
        tanim.yukle = yukle;
        yukle();
      }
    };
    E.sayfaAc(tanim);
  };
  E.is['yoldas-edin'] = function (el) {
    var id = el.getAttribute('data-id');
    el.disabled = true;
    E.dokun(10);
    return E.rpc('yoldas_degistir', { p_kisi: id }).then(function () {
      var t = E.yigin[E.yigin.length - 1];
      if (t && t.yukle) return t.yukle();
    }, function (h) { el.disabled = false; throw h; });
  };
  E.is['mesaj-yaz'] = function (el) {
    var t = E.yigin[E.yigin.length - 1];
    E.sohbetSayfa(t && t.profil ? t.profil : { id: el.getAttribute('data-id') });
  };

  // ---------- Sohbet ----------
  E.sohbetSayfa = function (kisi) {
    var mesajlar = [], zamanlayici = null, kapandi = false, geciciNo = 0;
    var tanim = {
      ad: 'sohbet', kisiId: kisi.id,
      html: E.sayfaBasligi('<button class="ad" data-is="yoldas" data-kunye="' + esc(kisi.kunye || '') + '">' + E.avatar(kisi) + '<span>' + esc(kisi.isim || 'Yoldaş') +
        '<small>' + (kisi.kunye ? '@' + esc(kisi.kunye) : '') + '</small></span></button>') +
        '<div class="ic">' + E.iskelet('sohbet', 4) + '</div>' +
        '<div class="yaz"><textarea rows="1" maxlength="2000" placeholder="Kelamını nakşet..."></textarea><button aria-label="Gönder" disabled>' + ikon('send') + '</button></div>',
      kur: function (el) {
        var ic = E.$('.ic', el), alan = E.$('.yaz textarea', el), dgm = E.$('.yaz button', el);
        function ciz(dibe, yeniId) {
          if (!mesajlar.length) { ic.innerHTML = '<div class="bos-not">' + ikon('message-text-outline') + 'Selam ile başla yoldaş.</div>'; return; }
          var h = '', sonGun = '';
          mesajlar.forEach(function (m) {
            var g = E.gunAdi(m.olusturma);
            if (g !== sonGun) { h += '<div class="gun">' + esc(g) + '</div>'; sonGun = g; }
            var ek = (m._gecici ? ' gonderiyor' : '') + (yeniId && m.id === yeniId ? ' balon-gir' : '');
            h += '<div class="balon ' + (m.benden ? 'ben' : 'onlar') + ek + '">' + esc(m.icerik) + '<small>' +
              (m._gecici ? 'Gönderiliyor...' : E.saat(m.olusturma) + (m.benden && m.okundu ? ' · Okundu' : '')) + '</small></div>';
          });
          var dipte = ic.scrollHeight - ic.scrollTop - ic.clientHeight < 80;
          ic.innerHTML = '<div class="balonlar">' + h + '</div>';
          if (dibe || dipte) ic.scrollTop = ic.scrollHeight;
        }
        function yukle(ilk) {
          return E.rpc('sohbet_getir', { p_kisi: kisi.id }).then(function (d) {
            if (kapandi || !d) return;
            if (d.kisi && !kisi.kunye) {
              kisi = d.kisi;
              var ad = E.$('.ust .ad', el);
              if (ad) { ad.setAttribute('data-kunye', kisi.kunye); ad.innerHTML = E.avatar(kisi) + '<span>' + esc(kisi.isim) + '<small>@' + esc(kisi.kunye) + '</small></span>'; }
            }
            var geciciler = mesajlar.filter(function (m) { return m._gecici; });
            var eskiListe = mesajlar.filter(function (m) { return !m._gecici; });
            var eski = eskiListe.length ? eskiListe[eskiListe.length - 1].id : 0;
            var eskiOkundu = JSON.stringify(eskiListe.map(function (m) { return m.okundu; }));
            var gelen = d.mesajlar || [];
            var yeni = gelen.length ? gelen[gelen.length - 1].id : 0;
            mesajlar = gelen.concat(geciciler);
            if (ilk || yeni !== eski || eskiOkundu !== JSON.stringify(gelen.map(function (m) { return m.okundu; }))) {
              ciz(ilk || yeni !== eski, !ilk && yeni !== eski ? yeni : null);
            }
          }).catch(function (h) { if (ilk) ic.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
        }
        tanim.yenile = function () { return yukle(false); };
        alan.oninput = function () {
          dgm.disabled = !alan.value.trim();
          alan.style.height = 'auto'; alan.style.height = Math.min(alan.scrollHeight, 130) + 'px';
        };
        dgm.onclick = function () {
          var m = alan.value.trim();
          if (!m) return;
          var tid = 'tmp_' + (++geciciNo);
          var gecici = { id: tid, benden: true, icerik: m, olusturma: new Date().toISOString(), okundu: false, _gecici: true };
          alan.value = ''; alan.style.height = 'auto'; dgm.disabled = true;
          E.dokun(8);
          mesajlar.push(gecici);
          ciz(true, tid);
          E.rpc('mesaj_gonder', { p_alici: kisi.id, p_icerik: m }).then(function (y) {
            mesajlar = mesajlar.filter(function (x) { return x.id !== tid; });
            if (y && !mesajlar.some(function (x) { return x.id === y.id; })) mesajlar.push(y);
            ciz(true);
          }).catch(function (h) {
            mesajlar = mesajlar.filter(function (x) { return x.id !== tid; });
            ciz(true);
            if (!alan.value) { alan.value = m; alan.oninput(); }
            E.tost(E.hataMetni(h), 'kotu');
          });
        };
        yukle(true);
        // canlı bağlantı kopsa da sohbet güncel kalsın
        zamanlayici = setInterval(function () { if (!document.hidden) yukle(false); }, 7000);
      },
      kapaninca: function () {
        kapandi = true;
        clearInterval(zamanlayici);
        E.sohbetleriYukle();
        E.beniYenile();
      }
    };
    E.sayfaAc(tanim);
  };

  // yeni mesaj için yoldaş seç
  E.yoldasSec = function () {
    var y = E.katmanAc('<div class="yb"><h3>Yoldaş Seç</h3><button data-is="katman-kapat" aria-label="Kapat">' + ikon('close') + '</button></div>' +
      '<label class="ara-kutu" style="margin-top:18px">' + ikon('magnify') + '<input placeholder="Yoldaş ara..." autocomplete="off" autocapitalize="none"></label>' +
      '<div class="yi"><div class="bos-not">Mesaj göndermek istediğin yoldaşın adını ya da künyesini yaz.</div></div>');
    var g = E.$('input', y), kap = E.$('.yi', y), sayac = 0, bekle = null;
    g.oninput = function () {
      clearTimeout(bekle);
      var q = g.value.trim();
      if (q.length < 2) { kap.innerHTML = '<div class="bos-not">Mesaj göndermek istediğin yoldaşın adını ya da künyesini yaz.</div>'; return; }
      bekle = setTimeout(function () {
        var s = ++sayac;
        E.rpc('ara', { p_q: q }).then(function (d) {
          if (s !== sayac) return;
          var l = ((d && d.yoldaslar) || []).filter(function (k) { return k.id !== E.ben.id; });
          kap.innerHTML = l.length ? l.map(function (k) {
            return '<button class="kisi-satir" data-sec="' + esc(k.id) + '">' + E.avatar(k) + '<span><b>' + esc(k.isim) + E.rozetVar(k) + '</b><span>@' + esc(k.kunye) + '</span></span></button>';
          }).join('') : '<div class="bos-not">Yoldaş bulunamadı.</div>';
          kap._liste = l;
        }).catch(function (h) { kap.innerHTML = '<div class="bos-not">' + esc(E.hataMetni(h)) + '</div>'; });
      }, 300);
    };
    kap.onclick = function (o) {
      var b = o.target.closest('[data-sec]');
      if (!b) return;
      var k = (kap._liste || []).filter(function (x) { return x.id === b.getAttribute('data-sec'); })[0];
      E.katmanKapat();
      if (k) E.sohbetSayfa(k);
    };
    setTimeout(function () { g.focus(); }, 120);
  };

  // ---------- Ders ----------
  E.dersSayfa = function (id) {
    var sonGonderilen = -1;
    E.sayfaAc({
      ad: 'ders',
      html: E.sayfaBasligi('<div class="ad">Suffe</div>') + '<div class="cubuk" style="border-radius:0;height:4px"><i style="width:0"></i></div>' +
        '<div class="ic"><div class="yukleniyor"><div class="cark"></div></div></div>',
      kur: function (el) {
        var ic = E.$('.ic', el), cubuk = E.$('.cubuk i', el), yuzde = 0;
        function ilerlet(y) {
          y = Math.max(yuzde, Math.min(100, Math.round(y)));
          if (y === yuzde && sonGonderilen >= 0) return;
          yuzde = y; cubuk.style.width = y + '%';
          if (E.misafir) return;
          if (y - sonGonderilen >= 10 || y === 100) {
            sonGonderilen = y;
            E.rpc('ders_ilerlet', { p_id: id, p_yuzde: y }).then(function () {
              (E.veri.suffe || []).forEach(function (d) { if (d.id === id) d.yuzde = Math.max(d.yuzde, y); });
            }).catch(function () { /* sonraki kaydırmada tekrar denenir */ });
          }
        }
        E.rpc(E.misafir ? 'misafir_ders' : 'ders_getir', { p_id: id }).then(function (d) {
          if (!d) { ic.innerHTML = '<div class="bos-not">Ders bulunamadı.</div>'; return; }
          yuzde = d.yuzde || 0; cubuk.style.width = yuzde + '%';
          var h = '<div class="baslik" style="padding-bottom:6px"><span class="ikon-kutu">' + ikon(d.ikon) + '</span><div><h2 style="font-size:24px">' + esc(d.baslik) + '</h2><p>' + d.sure_dk + ' dk okuma</p></div></div><div class="okuma">';
          if (!String(d.icerik || '').trim()) {
            ic.innerHTML = h + '<div class="bos-not">' + ikon('book-open-variant') + 'Bu dersin içeriği yakında eklenecek yoldaş.</div></div>';
            return;
          }
          String(d.icerik || '').split(/\n\s*\n/).forEach(function (blok) {
            blok = blok.trim();
            if (!blok) return;
            var satirlar = blok.split('\n');
            if (/^##\s+/.test(satirlar[0])) { h += '<h3>' + esc(satirlar.shift().replace(/^##\s+/, '')) + '</h3>'; }
            if (satirlar.length) h += '<p>' + esc(satirlar.join(' ')) + '</p>';
          });
          h += '<div class="son">' + ikon('check-decagram') + ' Dersin sonuna geldin yoldaş. İlmini infak etmeyi unutma.</div></div>';
          ic.innerHTML = h;
          function olc() {
            var toplam = ic.scrollHeight - ic.clientHeight;
            ilerlet(toplam <= 8 ? 100 : (ic.scrollTop / toplam) * 100);
          }
          ic.onscroll = olc;
          setTimeout(olc, 400);
        }).catch(function (h) { ic.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
      },
      kapaninca: function () { if (E.ekran === 'suffe' && E._suffeCiz && E.$('#suffe-liste')) E._suffeCiz(); }
    });
  };

  // ---------- Arama ----------
  E.is.ara = function () { E.araSayfa(''); };
  E.araSayfa = function (ilk) {
    E.sayfaAc({
      ad: 'ara',
      html: '<div class="ust"><button class="ikb yesil" data-is="geri" aria-label="Geri">' + ikon('arrow-left') + '</button>' +
        '<input placeholder="Kelam, yoldaş veya mühür ara..." autocomplete="off" autocapitalize="none" value="' + esc(ilk || '') + '"></div><div class="ic"></div>',
      kur: function (el) {
        var g = E.$('input', el), ic = E.$('.ic', el), sayac = 0, bekle = null;
        function gundem() {
          ic.innerHTML = '<div class="yukleniyor"><div class="cark"></div></div>';
          var s = ++sayac;
          E.rpc('revacta').then(function (d) {
            if (s !== sayac) return;
            var l = (d && d.liste) || [], p = (d && d.pencere) || '';
            if (!l.length) { ic.innerHTML = '<div class="bos-not">' + ikon('magnify') + 'Kelam, yoldaş veya mühür ara.</div>'; return; }
            ic.innerHTML = '<div class="rv-bas"><b>' + ikon('star-crescent') + 'Revaçta</b><span>' +
              (p === 'tümü' ? 'Tüm zamanlar' : 'Son ' + esc(p)) + '</span></div>' +
              l.map(function (m, i) {
                return '<button class="rv-satir" data-is="muhur-ac" data-muhur="' + esc(m.muhur) + '"><span class="rv-no">' + (i + 1) + '</span>' +
                  '<span class="rv-o"><small>' + (i < 3 ? 'Mecliste revaçta' : 'Meclis gündeminde') + (m.yoldas > 1 ? ' · ' + m.yoldas + ' yoldaş' : '') + '</small>' +
                  '<b>#' + esc(m.muhur) + '</b><small>' + m.sayi + ' kelam</small></span>' + ikon('chevron-right') + '</button>';
              }).join('');
          }).catch(function () { if (s === sayac) ic.innerHTML = '<div class="bos-not">' + ikon('magnify') + 'Kelam, yoldaş veya mühür ara.</div>'; });
        }
        function ara() {
          var q = g.value.trim();
          if (q.length < 2) { gundem(); return; }
          var s = ++sayac;
          ic.innerHTML = '<div class="yukleniyor"><div class="cark"></div></div>';
          E.rpc('ara', { p_q: q }).then(function (d) {
            if (s !== sayac) return;
            d = d || {};
            var h = '';
            if (d.yoldaslar && d.yoldaslar.length) {
              h += '<div class="ara-bolum">YOLDAŞLAR</div>' + d.yoldaslar.map(function (k) {
                return '<button class="kisi-satir" data-is="yoldas" data-kunye="' + esc(k.kunye) + '">' + E.avatar(k) + '<span><b>' + esc(k.isim) + E.rozetVar(k) + '</b><span>@' + esc(k.kunye) + '</span></span></button>';
              }).join('');
            }
            if (d.muhurler && d.muhurler.length) {
              h += '<div class="ara-bolum">MÜHÜRLER</div><div class="muhur-liste">' + d.muhurler.map(function (m) {
                return '<button class="muhur" data-is="muhur-ac" data-muhur="' + esc(m.muhur) + '">' + ikon('pound') + esc(m.muhur) + ' · ' + m.sayi + '</button>';
              }).join('') + '</div>';
            }
            if (d.kelamlar && d.kelamlar.length) {
              h += '<div class="ara-bolum">KELAMLAR</div>' + d.kelamlar.map(function (k) { return E.kelamKart(k, { muhurlu: true }); }).join('');
            }
            ic.innerHTML = h || '<div class="bos-not">' + ikon('magnify') + 'Aradığın kelam mecliste bulunamadı.</div>';
          }).catch(function (h) { if (s === sayac) ic.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
        }
        g.oninput = function () { clearTimeout(bekle); bekle = setTimeout(ara, 320); };
        ara();
        if (!ilk) setTimeout(function () { g.focus(); }, 150);
      }
    });
  };
  E.muhurSayfa = function (muhur) {
    E.sayfaAc({
      ad: 'muhur',
      html: E.sayfaBasligi('<div class="ad">' + ikon('pound') + esc(muhur) + '</div>') + '<div class="ic"><div style="height:20px"></div><div class="ml"></div></div>',
      kur: function (el) {
        E.kelamListe(E.$('.ml', el), { kaynak: 'muhur', metin: muhur }, { bos: 'Bu mühürle nakşedilmiş kelam yok.', kart: { muhurlu: true } });
      }
    });
  };

  // ---------- Bildirimler ----------
  // kişi bildirimleri: [rozet simgesi, rozet rengi, metin]
  var KISI_BIL = {
    tasdik: ['star-crescent', 'yesil', 'kelamını tasdikledi.'],
    cevap: ['handshake-outline', 'mavi', 'kelamına cevap verdi.'],
    etiket: ['at', 'mavi', 'seni bir kelamda etiketledi.'],
    yoldas: ['account-plus', 'mor', 'seni yoldaş edindi.'],
    istek: ['account-clock', 'sari', 'yoldaşlık isteği gönderdi.'],
    kabul: ['account-check', 'yesil', 'yoldaşlık isteğini tasdikledi.'],
    nakil: ['repeat', 'yesil', 'kelamını nakletti.'],
    iktibas: ['format-quote-open', 'mavi', 'kelamını iktibas etti.']
  };
  // ERKAM'dan gelen bildirimler: [renk, simge, başlık]
  var SISTEM_BIL = {
    hosgeldin: ['sari', 'shield-check', 'ERKAM ağına hoş geldin yoldaş!'],
    duyuru: ['mavi', 'bullhorn-outline', 'ERKAM Duyurusu'],
    uyari: ['sari', 'shield-alert-outline', 'Yönetimden bildirim']
  };
  var SUZGEC = [['hepsi', 'Tümü'], ['tasdik', 'Tasdik'], ['cevap', 'Cevap'], ['yoldas', 'Yoldaşlık']];
  var SUZ_TUR = { tasdik: ['tasdik'], cevap: ['cevap', 'etiket', 'iktibas', 'nakil'], yoldas: ['yoldas', 'istek', 'kabul'] };

  E.is.bildirimler = function () {
    var y = E.katmanAc('<div class="bl-bas"><div class="bl-ust"><h3>Bildirimler</h3>' +
      '<button class="bl-ib" data-bl="menu" aria-label="Seçenekler">' + ikon('dots-vertical') + '</button>' +
      '<button class="bl-ib" data-is="katman-kapat" aria-label="Kapat">' + ikon('close') + '</button></div>' +
      '<div class="bl-alt"></div><div class="bl-cips"></div></div>' +
      '<div class="yi bl-yi"><div class="yukleniyor"><div class="cark"></div></div></div><div class="bl-snack-kok"></div>', 'yaprak bl-yaprak');
    var kap = E.$('.bl-yi', y), cips = E.$('.bl-cips', y), alt = E.$('.bl-alt', y), snackKok = E.$('.bl-snack-kok', y);
    var liste = [], suz = 'hepsi', acikBolum = null, bekleyen = null, yeniSayi = 0;

    function kisiMi(b) { return !!(KISI_BIL[b.tur] && b.kimden && b.kimden.id); }
    function bolumu(b) {
      if (!b._okundu) return 'yeni';
      return (Date.now() - new Date(b.olusturma).getTime()) < 7 * 86400000 ? 'hafta' : 'once';
    }
    function kart(b) {
      var k = b.kimden || {}, sol, metin, sag = '', alt2 = '';
      if (kisiMi(b)) {
        var t = KISI_BIL[b.tur];
        sol = '<button class="bl-av" data-profil="' + esc(k.kunye || '') + '" aria-label="Profil">' + E.avatar(k) +
          '<span class="bl-roz ' + t[1] + '">' + ikon(t[0]) + '</span></button>';
        metin = '<b><i>' + esc(k.isim || 'Bir yoldaş') + '</i> ' + t[2] + '</b>' + (b.metin ? '<p>“' + esc(b.metin) + '”</p>' : '');
        if (b.kelam_id) {
          var on = b.onizleme || {};
          sag = on.gorsel ? '<span class="bl-kuc"><img src="' + esc(E.gorselUrl(on.gorsel)) + '" alt="" loading="lazy"></span>'
            : '<span class="bl-kuc">' + ikon('format-quote-open') + '</span>';
        } else if (b.tur === 'yoldas' || b.tur === 'kabul') {
          sag = '<button class="bl-pr" data-profil="' + esc(k.kunye || '') + '">Profil</button>';
        }
        if (b.tur === 'istek') alt2 = '<div class="ikili"><button class="dolu" data-istek="1" data-kisi="' + esc(k.id) + '">Tasdik Et</button><button class="cerceve" data-istek="0" data-kisi="' + esc(k.id) + '">Reddet</button></div>';
      } else {
        var s = SISTEM_BIL[b.tur] || SISTEM_BIL.hosgeldin;
        sol = '<span class="bl-yuv ' + s[0] + '">' + ikon(s[1]) + '</span>';
        metin = '<b><i>' + s[2] + '</i></b>' + (b.metin ? '<p>' + esc(b.metin) + '</p>' : '');
      }
      return '<div class="bl-k" data-id="' + b.id + '"><div class="bl-sil">' + ikon('delete-outline') + 'Sil</div>' +
        '<div class="bl-on" data-kelam="' + esc(b.kelam_id || '') + '" data-kunye="' + esc(k.kunye || '') + '">' + sol +
        '<div class="bl-orta">' + metin + '<span>' + esc(E.once(b.olusturma)) + '</span>' + alt2 + '</div>' + sag +
        (b._okundu ? '' : '<span class="bl-nk"></span>') + '</div></div>';
    }
    function gorunen() {
      return liste.filter(function (b) {
        if (bekleyen && bekleyen.idler.indexOf(b.id) >= 0) return false;
        return suz === 'hepsi' || (SUZ_TUR[suz] || []).indexOf(b.tur) >= 0;
      });
    }
    function ciz() {
      var tum = liste.filter(function (b) { return !(bekleyen && bekleyen.idler.indexOf(b.id) >= 0); });
      alt.innerHTML = tum.length ? (yeniSayi ? '<b>' + yeniSayi + ' yeni</b> bildirimin var' : 'Hepsini okudun') : '';
      cips.innerHTML = tum.length ? SUZGEC.map(function (s) {
        return '<button class="bl-cip' + (suz === s[0] ? ' on' : '') + '" data-suz="' + s[0] + '">' + s[1] +
          (s[0] === 'hepsi' && yeniSayi ? '<i>' + yeniSayi + '</i>' : '') + '</button>';
      }).join('') : '';
      var g = gorunen();
      if (!g.length) {
        kap.innerHTML = '<div class="bos-not">' + ikon('bell-outline') + (tum.length ? 'Bu türde bildirimin yok.' : 'Henüz bir bildirimin yok.') + '</div>';
        return;
      }
      var adlar = { yeni: 'YENİ', hafta: 'BU HAFTA', once: 'DAHA ÖNCE' }, h = '';
      ['yeni', 'hafta', 'once'].forEach(function (bl) {
        var o = g.filter(function (b) { return bolumu(b) === bl; });
        if (!o.length) return;
        h += '<div class="bl-bol"><span>' + adlar[bl] + '</span>' + (acikBolum === bl
          ? '<button class="bl-tem" data-temizle="' + bl + '">' + ikon('delete-sweep-outline') + 'Temizle</button>'
          : '<button class="bl-x" data-bolum="' + bl + '" aria-label="Bölümü temizle">' + ikon('close') + '</button>') + '</div>' +
          o.map(kart).join('');
      });
      kap.innerHTML = h + '<div style="height:90px"></div>';
    }
    function yukle() {
      return E.rpc('bildirim_listesi', { p_limit: 60 }).then(function (d) {
        liste = (d || []).map(function (b) { b._okundu = b.okundu; return b; });
        yeniSayi = liste.filter(function (b) { return !b.okundu; }).length;
        ciz();
        if (yeniSayi) E.rpc('bildirimleri_okundu').then(function () { E.ben.okunmamis_bildirim = 0; E.rozetCiz(); }).catch(function () { /* önemsiz */ });
      }).catch(function (h) { kap.innerHTML = '<div class="bos-not">' + ikon('wifi-off') + esc(E.hataMetni(h)) + '</div>'; });
    }

    // silme: önce gizle, birkaç saniye "Geri al" fırsatı tanı, sonra sunucudan sil
    function kesinlestir() {
      if (!bekleyen) return;
      var b = bekleyen; bekleyen = null; clearTimeout(b.zaman); snackKok.innerHTML = '';
      E.rpc('bildirim_sil', { p_idler: b.idler }).then(function () {
        liste = liste.filter(function (x) { return b.idler.indexOf(x.id) < 0; });
      }).catch(function (h) { E.tost(E.hataMetni(h), 'kotu'); ciz(); });
    }
    function sil(idler) {
      if (!idler.length) return;
      kesinlestir();
      yeniSayi = Math.max(0, yeniSayi - liste.filter(function (b) { return !b._okundu && idler.indexOf(b.id) >= 0; }).length);
      bekleyen = { idler: idler, zaman: setTimeout(kesinlestir, 4500) };
      acikBolum = null;
      ciz();
      snackKok.innerHTML = '<div class="bl-snack"><span>' + (idler.length > 1 ? idler.length + ' bildirim silindi' : 'Bildirim silindi') + '</span>' +
        '<button data-bl="geri">' + ikon('undo') + 'Geri al</button></div>';
    }
    y.parentNode._kapaninca = kesinlestir;

    function menu() {
      var m = E.$('.bl-menu', y);
      if (m) { m.parentNode.removeChild(m); return; }
      var d = document.createElement('div');
      d.className = 'bl-menu-kok';
      d.innerHTML = '<div class="bl-menu-perde" data-bl="menu"></div><div class="bl-menu">' +
        '<button data-bl="ayar">' + ikon('bell-cog-outline') + '<span>Bildirim ayarları<small>Hangi bildirimler telefona gelsin</small></span></button>' +
        '<div class="bl-ay"></div><button class="krm" data-bl="hepsini">' + ikon('delete-sweep-outline') + '<span>Tümünü temizle<small>Geri alınamaz, önce sorar</small></span></button></div>';
      y.appendChild(d);
    }
    function menuKapat() { var m = E.$('.bl-menu-kok', y); if (m) m.parentNode.removeChild(m); }

    y.onclick = function (o) {
      var bl = o.target.closest('[data-bl]');
      if (bl) {
        var ne = bl.getAttribute('data-bl');
        if (ne === 'menu') { if (E.$('.bl-menu-kok', y)) menuKapat(); else menu(); }
        else if (ne === 'geri') { if (bekleyen) { clearTimeout(bekleyen.zaman); bekleyen = null; snackKok.innerHTML = ''; yeniSayi = liste.filter(function (b) { return !b._okundu; }).length; ciz(); } }
        else if (ne === 'ayar') { menuKapat(); E.katmanKapat(); E.is['bildirim-ayar-ac'](); }
        else if (ne === 'hepsini') {
          menuKapat();
          E.sor('Bildirimler temizlensin mi?', 'Bütün bildirimlerin silinir. Bu geri alınamaz.', 'Temizle', true).then(function (evet) {
            if (!evet) return;
            kesinlestir();
            E.rpc('bildirim_sil', { p_idler: null }).then(function () { liste = []; yeniSayi = 0; ciz(); E.tost('Bildirimler temizlendi.', 'iyi'); })
              .catch(function (h) { E.tost(E.hataMetni(h), 'kotu'); });
          });
        }
        return;
      }
      if (!kap.contains(o.target) && !cips.contains(o.target)) return;
      if (kayiyor) return;
      var sz = o.target.closest('[data-suz]');
      if (sz) { suz = sz.getAttribute('data-suz'); acikBolum = null; ciz(); return; }
      var bx = o.target.closest('[data-bolum]');
      if (bx) { acikBolum = bx.getAttribute('data-bolum'); ciz(); return; }
      var tm = o.target.closest('[data-temizle]');
      if (tm) { var b2 = tm.getAttribute('data-temizle'); sil(gorunen().filter(function (b) { return bolumu(b) === b2; }).map(function (b) { return b.id; })); return; }
      var sl = o.target.closest('.bl-sil');
      if (sl) { sil([+sl.parentNode.getAttribute('data-id')]); return; }
      var ist = o.target.closest('[data-istek]');
      if (ist) {
        ist.disabled = true;
        E.rpc('istek_cevapla', { p_kisi: ist.getAttribute('data-kisi'), p_kabul: ist.getAttribute('data-istek') === '1' }).then(function () {
          return yukle();
        }).catch(function (h) { ist.disabled = false; E.tost(E.hataMetni(h), 'kotu'); });
        return;
      }
      if (acikBolum) { acikBolum = null; ciz(); }
      var pr = o.target.closest('[data-profil]');
      if (pr && pr.getAttribute('data-profil')) { kesinlestir(); E.katmanKapat(); E.yoldasSayfa(pr.getAttribute('data-profil')); return; }
      var s = o.target.closest('.bl-on');
      if (!s) return;
      if (s.style.transform) { s.style.transform = ''; setTimeout(function () { s.parentNode.classList.remove('kay'); }, 220); return; }
      var kelam = s.getAttribute('data-kelam'), kunye = s.getAttribute('data-kunye');
      if (!kelam && !kunye) return;
      kesinlestir();
      E.katmanKapat();
      if (kelam) E.kelamSayfa(kelam);
      else E.yoldasSayfa(kunye);
    };

    // sola kaydırınca sil
    var kayiyor = false, bas = null;
    kap.addEventListener('touchstart', function (o) {
      var on = o.target.closest('.bl-on');
      if (!on || o.touches.length !== 1) { bas = null; return; }
      bas = { on: on, x: o.touches[0].clientX, y: o.touches[0].clientY, dx: 0, yon: null };
      on.style.transition = 'none';
    }, { passive: true });
    kap.addEventListener('touchmove', function (o) {
      if (!bas) return;
      var dx = o.touches[0].clientX - bas.x, dy = o.touches[0].clientY - bas.y;
      if (!bas.yon) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; bas.yon = Math.abs(dx) > Math.abs(dy) ? 'yatay' : 'dikey'; }
      if (bas.yon !== 'yatay') return;
      if (o.cancelable) o.preventDefault();
      bas.dx = Math.min(0, dx);
      bas.on.parentNode.classList.add('kay');
      bas.on.style.transform = 'translateX(' + bas.dx + 'px)';
      bas.on.parentNode.classList.toggle('esik', bas.dx < -110);
    }, { passive: false });
    function birak() {
      if (!bas) return;
      var b = bas; bas = null;
      b.on.style.transition = '';
      if (b.yon === 'yatay') { kayiyor = true; setTimeout(function () { kayiyor = false; }, 60); }
      if (b.dx < -110) {
        b.on.style.transform = 'translateX(-110%)';
        setTimeout(function () { sil([+b.on.parentNode.getAttribute('data-id')]); }, 160);
      } else if (b.dx < -50) {
        b.on.style.transform = 'translateX(-96px)';   // "Sil" düğmesi açık kalsın
      } else {
        b.on.style.transform = '';
        setTimeout(function () { if (!b.on.style.transform) b.on.parentNode.classList.remove('kay'); }, 220);
      }
    }
    kap.addEventListener('touchend', birak);
    kap.addEventListener('touchcancel', birak);

    yukle();
  };

  // ---------- Yeni Neşir ----------
  // Medya seçildiği an küçültülüp yüklenmeye başlar; Neşret'e basınca "nakşediliyor" ekranı kalanı bekler.
  E.is.nesret = function () {
    var kategori = 'ilim', medya = [], mesgul = false, naksedildi = false, sira = 0, muhurler = [], gundem = [];
    var iktibas = E._nesirIktibas || null; E._nesirIktibas = null;
    var ben = E.ben || {};
    var n = E.katmanAc('<div class="nb"><button class="kapat" data-is="katman-kapat" aria-label="Kapat">' + ikon('close') + '</button><h3>' + (iktibas ? 'İktibas Et' : 'Yeni Neşir') + '</h3>' +
      '<button class="gonder" disabled>Neşret</button></div>' +
      '<div class="nesir-ic"><div class="nk">' +
        '<div class="nk-bas">' + E.avatar(ben) + '<div><b>' + esc(ben.isim || 'Yoldaş') + E.rozetVar(ben) + '</b><small>@' + esc(ben.kunye || '') + '</small></div></div>' +
        '<textarea rows="3" maxlength="600" placeholder="' + (iktibas ? 'Bu kelama sözünü ekle...' : 'Meclise ne nakşetmek istersin?') + '"></textarea>' +
        '<div class="oz"></div><div class="nk-ist"></div>' + (iktibas ? '<div class="nk-iktibas">' + E.iktibasHtml(iktibas) + '</div>' : '') +
        '<div class="nk-muhur"><span class="nk-cipler"></span><label class="nk-ekle">' + ikon('pound') + '<input placeholder="mühür ekle" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="31"></label></div>' +
        '<div class="nk-oneri"></div>' +
      '</div></div>' +
      '<div class="araclar"><button data-a="foto" aria-label="Fotoğraf ekle">' + ikon('image-plus') + '</button>' +
      '<button data-a="video" aria-label="Video ekle">' + ikon('video-plus') + '</button>' +
      '<button data-a="anket" aria-label="İstişare ekle">' + ikon('poll') + '</button>' +
      '<span class="say"><i></i><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"></circle><circle class="d" cx="18" cy="18" r="15"></circle></svg></span></div>', 'nesir');
    var alan = E.$('textarea', n), gonder = E.$('.gonder', n), say = E.$('.say', n), oz = E.$('.oz', n),
      muhur = E.$('.nk-ekle input', n), mcip = E.$('.nk-cipler', n), oneri = E.$('.nk-oneri', n),
      btnFoto = E.$('[data-a="foto"]', n), btnVideo = E.$('[data-a="video"]', n), btnAnket = E.$('[data-a="anket"]', n);
    var anket = null, anketKap = E.$('.nk-ist', n);
    function anketAc() {
      anket = E.istisareDuzenleyici(anketKap, function () { durum(); });
      anket.kaldirinca = function () { anket = null; anketKap.innerHTML = ''; durum(); };
      alan.placeholder = 'Meclise ne soruyorsun?';
      durum();
    }

    // ---- mühürler: # rozetleri ----
    function muhurTemiz(m) { return (m || '').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü_]/g, '').slice(0, 30); }
    function muhurCiz() {
      mcip.innerHTML = muhurler.map(function (m) {
        return '<button class="nk-m" data-m="' + esc(m) + '">' + ikon('pound') + esc(m) + ikon('close') + '</button>';
      }).join('');
      E.$('.nk-ekle', n).hidden = muhurler.length >= 5;
      oneriCiz();
    }
    function muhurEkle(m) {
      m = muhurTemiz(m);
      if (m.length < 2 || muhurler.indexOf(m) !== -1 || muhurler.length >= 5) return false;
      muhurler.push(m); muhurCiz(); return true;
    }
    function oneriCiz() {
      var q = muhurTemiz(muhur.value);
      var l = gundem.filter(function (g) { return muhurler.indexOf(g.muhur) === -1 && (!q || g.muhur.indexOf(q) === 0); }).slice(0, 6);
      oneri.innerHTML = (document.activeElement === muhur && l.length) ? l.map(function (g) {
        return '<button data-o="' + esc(g.muhur) + '">#' + esc(g.muhur) + '<small>' + g.sayi + '</small></button>';
      }).join('') : '';
    }
    muhur.addEventListener('input', function () {
      if (/[\s,#]/.test(muhur.value)) {
        muhur.value.split(/[\s,#]+/).forEach(function (x, i, l) { if (i < l.length - 1) muhurEkle(x); });
        muhur.value = muhur.value.split(/[\s,#]+/).pop();
      }
      oneriCiz();
    });
    muhur.addEventListener('keydown', function (o) {
      if (o.key === 'Enter') { o.preventDefault(); if (muhurEkle(muhur.value)) muhur.value = ''; oneriCiz(); }
      else if (o.key === 'Backspace' && !muhur.value && muhurler.length) { muhurler.pop(); muhurCiz(); }
    });
    muhur.addEventListener('focus', oneriCiz);
    muhur.addEventListener('blur', function () { setTimeout(function () { if (muhurEkle(muhur.value)) muhur.value = ''; oneriCiz(); }, 150); });
    mcip.onclick = function (o) { var b = o.target.closest('[data-m]'); if (b) { muhurler.splice(muhurler.indexOf(b.getAttribute('data-m')), 1); muhurCiz(); } };
    oneri.addEventListener('mousedown', function (o) { o.preventDefault(); });
    oneri.onclick = function (o) { var b = o.target.closest('[data-o]'); if (b) { muhurEkle(b.getAttribute('data-o')); muhur.value = ''; muhur.focus(); oneriCiz(); } };
    E.rpc('muhur_gundemi').then(function (d) { gundem = d || []; oneriCiz(); }, function () { /* önemsiz */ });

    // katman kapanırsa: yarım kalan yüklemeleri durdur, yüklenenleri sil
    n.parentNode._kapaninca = function () {
      if (naksedildi) return;
      medya.forEach(function (m) {
        if (m.yukleme && m.yukleme.iptal) m.yukleme.iptal();
        if (m.tur === 'video') E.videoIptal(m.id);
      });
      E.dosyaSil([].concat.apply([], medya.map(function (m) { return [m.yol, m.kapak, m.kucuk]; })));
    };

    function durum() {
      var u = alan.value.trim().length, o = Math.min(1, u / 500);
      E.$('.d', say).style.strokeDashoffset = (94.25 * (1 - o)).toFixed(2);
      say.className = 'say' + (u > 500 ? ' fazla' : u >= 440 ? ' yakin' : '') + (u ? ' gor' : '');
      E.$('i', say).textContent = u >= 440 ? String(500 - u) : '';
      gonder.disabled = mesgul || u > 500 || (u < 1 && !medya.length) || medya.some(function (m) { return m.durum === 'hata'; }) ||
        (anket && (u < 1 || !anket.gecerli()));
      var video = medya.some(function (m) { return m.tur === 'video'; });
      btnFoto.disabled = !!anket || video || medya.length >= E.FOTO_EN;
      btnVideo.disabled = !!anket || medya.length > 0;
      btnAnket.disabled = !!anket || medya.length > 0;
    }
    function boyla() { alan.style.height = 'auto'; alan.style.height = Math.max(84, alan.scrollHeight) + 'px'; }

    // ---- medya kutuları ----
    function halka(m) {
      if (m.durum === 'tamam') return '<span class="nm-ok">' + ikon('check') + '</span>';
      if (m.durum === 'hata') return '<span class="nm-o"><button class="nm-tekrar" data-tekrar="' + m.id + '">' + ikon('refresh') + 'Tekrar dene</button></span>';
      var y = genel(m);
      return '<span class="nm-o"><span class="ring" style="--p:' + y + '%"><i>' + (m.durum === 'hazirlaniyor' ? '' : '%' + y) + '</i></span></span>';
    }
    function medyaCiz() {
      if (!medya.length) { oz.innerHTML = ''; durum(); return; }
      var video = medya[0].tur === 'video';
      oz.innerHTML = '<div class="nm nm' + Math.min(medya.length, 4) + (video ? ' nm-v' : '') + '">' + medya.map(function (m) {
        return '<div class="nm-k" data-id="' + m.id + '">' + (m.onizleme ? '<img src="' + m.onizleme + '" alt="">' : '') +
          '<span class="nm-h">' + halka(m) + '</span>' +
          (m.tur === 'video' && m.sure ? '<span class="nm-s">' + ikon('video') + E.sureYaz(m.sure) + '</span>' : '') +
          '<button class="nm-x" data-sil="' + m.id + '" aria-label="Kaldır">' + ikon('close') + '</button></div>';
      }).join('') + '</div><div class="nm-not"></div>';
      notGuncelle();
      durum();
    }
    function medyaGuncelle(m) {
      var k = E.$('.nm-k[data-id="' + m.id + '"] .nm-h', oz);
      if (k) k.innerHTML = halka(m);
      notGuncelle();
      durum();
    }
    function notGuncelle() {
      var el = E.$('.nm-not', oz);
      if (!el) return;
      var v = medya.filter(function (m) { return m.tur === 'video'; })[0];
      var f = medya.filter(function (m) { return m.tur === 'foto' && m.sonra; });
      var t = '';
      if (v && v.durum === 'hata') t = v.mesaj || 'Video yüklenemedi.';
      else if (v && v.durum === 'sikistiriliyor') t = 'Video sıkıştırılıyor' + (v.once ? ': ' + E.boyutYaz(v.once) : '') + ' · %' + (v.yuzde || 0);
      else if (v && v.sonra) t = 'Video küçültüldü: ' + E.boyutYaz(v.once) + ' → ' + E.boyutYaz(v.sonra);
      else if (f.length) t = 'Görseller küçültüldü: ' + E.boyutYaz(toplam(f, 'once')) + ' → ' + E.boyutYaz(toplam(f, 'sonra'));
      el.textContent = t;
    }
    function toplam(l, a) { return l.reduce(function (s, m) { return s + (m[a] || 0); }, 0); }
    // bir medyanın genel ilerlemesi (0-100)
    function genel(m) {
      if (m.durum === 'tamam') return 100;
      if (m.tur === 'video') {
        if (m.durum === 'sikistiriliyor') return Math.round((m.yuzde || 0) * 0.5);
        if (m.durum === 'yukleniyor') return 50 + Math.round((m.yuzde || 0) * 0.5);
        return 0;
      }
      return m.durum === 'yukleniyor' ? (m.yuzde || 0) : 0;
    }

    function fotoEkle(dosya) {
      var m = { id: 'm' + (++sira), tur: 'foto', durum: 'hazirlaniyor', yuzde: 0, once: dosya.size };
      medya.push(m);
      medyaCiz();
      fotoIsle(m, dosya);
    }
    function fotoIsle(m, dosya) {
      m.durum = 'hazirlaniyor'; m.yuzde = 0; medyaGuncelle(m);
      E.fotoHazirla(dosya).then(function (r) {
        if (medya.indexOf(m) < 0) return;
        m.sonra = r.blob.size; m.g = r.g; m.y = r.y;
        if (!m.onizleme) { m.onizleme = URL.createObjectURL(r.blob); medyaCiz(); }
        m.yol = E.yeniYol('foto', 'jpg');
        m.durum = 'yukleniyor'; medyaGuncelle(m);
        var kb = r.kucuk;
        m.yukleme = E.yukle(r.blob, m.yol, 'image/jpeg', function (y) { m.yuzde = Math.min(95, y); medyaGuncelle(m); });
        return m.yukleme.then(function () {
          if (!kb || medya.indexOf(m) < 0) return;
          var ky = m.yol.replace(/\.jpg$/, '-k.jpg');
          m.yukleme = E.yukle(kb, ky, 'image/jpeg');
          return m.yukleme.then(function () { m.kucuk = ky; }, function (h) { if (h && h.message === 'iptal') throw h; /* önizleme olmasa da olur */ });
        });
      }).then(function () {
        if (medya.indexOf(m) < 0) return;
        m.durum = 'tamam'; medyaGuncelle(m);
      }).catch(function (h) {
        if (medya.indexOf(m) < 0 || (h && h.message === 'iptal')) return;
        m.durum = 'hata'; m.mesaj = E.hataMetni(h); m.dosya = dosya; m.yol = null; medyaGuncelle(m);
        E.tost(m.mesaj, 'kotu');
      });
    }
    function videoEkle() {
      var m = { id: 'v' + Date.now().toString(36), tur: 'video', durum: 'seciliyor', yuzde: 0 };
      E.videoBaslat(m.id, function (o) {
        if (o.durum === 'iptal') { E.videoIptal(m.id); return; }
        if (o.durum === 'hata' && medya.indexOf(m) < 0) { E.videoIptal(m.id); E.tost(o.mesaj || 'Video eklenemedi.', 'kotu'); return; }
        if (o.durum === 'secildi') {
          m.sure = o.sure; m.g = o.g; m.y = o.y; m.once = o.boyut; m.onizleme = o.kapak; m.durum = 'sikistiriliyor';
          if (medya.indexOf(m) < 0) medya.push(m);
          medyaCiz();
          return;
        }
        if (medya.indexOf(m) < 0) return;
        if (o.durum === 'sikistiriliyor') { m.durum = 'sikistiriliyor'; m.yuzde = o.yuzde || 0; }
        else if (o.durum === 'sikistirildi') { m.sonra = o.boyut; m.durum = 'yukleniyor'; m.yuzde = 0; }
        else if (o.durum === 'yukleniyor') { m.durum = 'yukleniyor'; m.yuzde = o.yuzde || 0; }
        else if (o.durum === 'tamam') { m.durum = 'tamam'; m.yol = o.yol; m.kapak = o.kapak_yol; E.videoIptal(m.id); }
        else if (o.durum === 'hata') { m.durum = 'hata'; m.mesaj = o.mesaj; E.videoIptal(m.id); E.tost(o.mesaj || 'Video yüklenemedi.', 'kotu'); }
        medyaGuncelle(m);
      }).catch(function (h) { E.tost(E.hataMetni(h), 'kotu'); });
    }

    oz.onclick = function (o) {
      var s = o.target.closest('[data-sil]');
      if (s) {
        var m = medya.filter(function (x) { return x.id === s.getAttribute('data-sil'); })[0];
        if (!m) return;
        if (m.yukleme && m.yukleme.iptal) m.yukleme.iptal();
        if (m.tur === 'video') E.videoIptal(m.id);
        E.dosyaSil([m.yol, m.kapak, m.kucuk]);
        medya.splice(medya.indexOf(m), 1);
        medyaCiz();
        return;
      }
      var t = o.target.closest('[data-tekrar]');
      if (t) {
        var mt = medya.filter(function (x) { return x.id === t.getAttribute('data-tekrar'); })[0];
        if (!mt) return;
        if (mt.tur === 'foto' && mt.dosya) fotoIsle(mt, mt.dosya);
        else { medya.splice(medya.indexOf(mt), 1); medyaCiz(); videoEkle(); }
      }
    };

    muhurCiz();
    durum();
    alan.oninput = function () { boyla(); durum(); };
    E.$('.araclar', n).onclick = function (o) {
      var b = o.target.closest('[data-a]');
      if (!b || b.disabled) return;
      var a = b.getAttribute('data-a');
      if (a === 'foto') {
        E.dosyalarSec('image/*', true).then(function (l) {
          var bos = E.FOTO_EN - medya.length;
          if (l.length > bos) E.tost('Bir kelama en fazla ' + E.FOTO_EN + ' fotoğraf eklenebilir.', 'kotu');
          l.slice(0, Math.max(0, bos)).forEach(fotoEkle);
        });
      } else if (a === 'video') {
        videoEkle();
      } else if (a === 'anket') {
        anketAc();
      }
    };

    // ---- Neşret: nakşediliyor ekranı ----
    gonder.onclick = function () {
      if (mesgul) return;
      mesgul = true; durum();
      if (muhurEkle(muhur.value)) muhur.value = '';
      (alan.value.match(/#[0-9A-Za-zÇĞİIÖŞÜçğıöşü_]+/g) || []).forEach(function (h) { muhurEkle(h); });
      var fotolar = medya.filter(function (m) { return m.tur === 'foto'; }), video = medya.filter(function (m) { return m.tur === 'video'; })[0];
      var ek = document.createElement('div');
      ek.className = 'naks';
      n.appendChild(ek);
      var adimlar = [];
      if (fotolar.length) adimlar.push('foto');
      if (video) adimlar.push('video');
      if (medya.length) adimlar.push('yukle');
      adimlar.push('muhur');
      if (anket) adimlar.push('anket');
      ek.innerHTML = '<div class="naks-halka" style="--p:0%">' + ikon('star-crescent') + '</div><h3>Kelamın nakşediliyor</h3>' +
        '<div class="naks-adim">' + adimlar.map(function (a) { return '<div data-adim="' + a + '"></div>'; }).join('') + '</div><div class="naks-alt"></div>';
      var halkaEl = E.$('.naks-halka', ek), basamak = 0;
      function adim(ad, hal, metin) {
        var el = E.$('[data-adim="' + ad + '"]', ek);
        if (!el) return;
        el.className = hal;
        el.innerHTML = ikon(hal === 't' ? 'check-circle' : hal === 'su' ? 'rotate-right' : ad === 'muhur' ? 'pound' : ad === 'anket' ? 'poll' : 'clock-outline') + '<span>' + esc(metin) + '</span>';
      }
      function ciz() {
        var tamamlanan = medya.length ? medya.reduce(function (s, m) { return s + genel(m); }, 0) / medya.length : 100;
        if (fotolar.length) {
          var hazir = fotolar.every(function (m) { return m.sonra; });
          adim('foto', hazir ? 't' : 'su', hazir ? 'Görseller küçültüldü (' + E.boyutYaz(toplam(fotolar, 'once')) + ' → ' + E.boyutYaz(toplam(fotolar, 'sonra')) + ')' : 'Görseller küçültülüyor');
        }
        if (video) {
          adim('video', video.sonra ? 't' : 'su', video.sonra ? 'Video sıkıştırıldı (' + E.boyutYaz(video.once) + ' → ' + E.boyutYaz(video.sonra) + ')' : 'Video sıkıştırılıyor %' + (video.yuzde || 0));
        }
        if (medya.length) adim('yukle', tamamlanan >= 100 ? 't' : 'su', tamamlanan >= 100 ? 'Yüklendi' : 'Yükleniyor %' + Math.round(tamamlanan));
        if (basamak === 0) adim('muhur', '', 'Mühür basılacak');
        if (basamak === 0 && anket) adim('anket', '', 'İstişare açılacak');
        halkaEl.style.setProperty('--p', Math.round((medya.length ? tamamlanan * 0.85 : 40)) + '%');
        return tamamlanan;
      }
      function vazgec(mesaj) {
        clearInterval(dongu);
        E.$('.naks-alt', ek).innerHTML = '<p>' + esc(mesaj) + '</p><button class="cerceve">Düzenlemeye dön</button>';
        E.$('.naks-alt button', ek).onclick = function () { ek.parentNode.removeChild(ek); mesgul = false; durum(); };
      }
      var dongu = setInterval(function () {
        if (medya.some(function (m) { return m.durum === 'hata'; })) { vazgec('Bir dosya yüklenemedi. Düzenlemeye dönüp tekrar dene ya da kaldır.'); return; }
        if (ciz() < 100 || basamak) return;
        basamak = 1;
        clearInterval(dongu);
        adim('muhur', 'su', 'Mühür basılıyor');
        E.rpc('kelam_nakset', {
          p_icerik: alan.value.trim(), p_kategori: kategori, p_muhurler: muhurler, p_gorsel: null, p_ust: null, p_iktibas: iktibas ? iktibas.id : null,
          p_medya: medya.map(function (m) { return { tur: m.tur, yol: m.yol, kapak: m.kapak || null, kucuk: m.kucuk || null, g: m.g || null, y: m.y || null, sure: m.sure || null }; })
        }).then(function (k) {
          naksedildi = true;
          adim('muhur', 't', 'Mühür basıldı');
          if (!anket) return k;
          adim('anket', 'su', 'İstişare açılıyor');
          return E.rpc('istisare_kur', { p_kelam: k.id, p_secenekler: anket.secenekler(), p_saat: anket.saat() }).then(function (i) {
            k.istisare = i; adim('anket', 't', 'İstişare açıldı'); return k;
          }, function (h) { E.tost('Kelam neşredildi ama istişare açılamadı: ' + E.hataMetni(h), 'kotu'); return k; });
        }).then(function (k) {
          halkaEl.style.setProperty('--p', '100%');
          halkaEl.classList.add('bas');
          E.$('h3', ek).textContent = 'Kelamın nakşedildi';
          try { if (window.Android && Android.titret) Android.titret(25); } catch (e) { /* köprü yok */ }
          setTimeout(function () {
            E.katmanKapat();
            E.tumSayfalariKapat();
            if (E.ekran === 'sura' && E._suraListe && E.$('#sura-liste')) { E._suraListe.basaEkle(k); E.$('#govde').scrollTop = 0; }
            else E.git('sura');
          }, 950);
        }).catch(function (h) { vazgec(E.hataMetni(h)); });
      }, 150);
      ciz();
    };
    setTimeout(function () { alan.focus(); }, 150);
  };

  // ---------- Yoldaş listesi (Yoldaş Edindiği / Yoldaşları) ----------
  E.is['yoldas-liste'] = function (el) {
    var id = el.getAttribute('data-id'), t = E.yigin[E.yigin.length - 1];
    var p = E.ben && E.ben.id === id ? E.ben : (t && t.profil && t.profil.id === id ? t.profil : { id: id });
    E.yoldasListeSayfa(p, el.getAttribute('data-yon') || 'edindigi');
  };
  E.yoldasListeSayfa = function (p, yon) {
    var benim = E.ben && p.id === E.ben.id, liste = [], aramaZ = 0, istek = 0;
    var say = { edindigi: p.takip_edilen_sayisi, yoldaslari: p.yoldas_sayisi };
    function sekme(y, ad) {
      return '<button data-yon="' + y + '" class="' + (yon === y ? 'aktif' : '') + '">' + ad +
        (say[y] != null ? '<i>' + say[y] + '</i>' : '') + '</button>';
    }
    var tanim = {
      ad: 'yoldas-liste',
      html: E.sayfaBasligi('<div class="ad">' + esc(p.isim || 'Yoldaş') + (p.kunye ? '<small>@' + esc(p.kunye) + '</small>' : '') + '</div>') +
        '<div class="yl-sekme">' + sekme('edindigi', 'Yoldaş Edindiği') + sekme('yoldaslari', 'Yoldaşları') + '</div>' +
        '<div class="ic"><label class="ara-kutu yl-ara">' + ikon('magnify') + '<input placeholder="Yoldaş ara..." autocomplete="off"></label><div class="yl-liste"></div></div>',
      kur: function (el) {
        var kap = E.$('.yl-liste', el), girdi = E.$('.yl-ara input', el), sek = E.$('.yl-sekme', el);
        function dugme(k) {
          if (k.iliski === 'ben') return '';
          var d = k.iliski === 'onayli' ? ['cerceve', 'Yoldaşsın'] : k.iliski === 'bekliyor' ? ['cerceve', 'İstek Gönderildi'] : ['dolu', 'Yoldaş Edin'];
          return '<button class="yl-dgm ' + d[0] + '" data-y="' + esc(k.id) + '">' + d[1] + '</button>';
        }
        function satir(k) {
          return '<div class="yl-satir" data-kunye="' + esc(k.kunye) + '">' + E.avatar(k) +
            '<div class="yl-o"><b>' + esc(k.isim || 'Yoldaş') + E.rozetVar(k) + '</b>' +
            '<span>@' + esc(k.kunye) + (k.karsilikli && k.iliski !== 'ben' ? '<em>' + ikon('handshake-outline') + 'Karşılıklı</em>' : '') + '</span>' +
            (k.biyografi ? '<p>' + esc(k.biyografi) + '</p>' : '') + '</div>' + dugme(k) + '</div>';
        }
        function ciz() {
          var q = girdi.value.trim();
          if (liste.length) { kap.innerHTML = liste.map(satir).join(''); return; }
          var bos = q ? 'Bu adla bir yoldaş bulunamadı.'
            : yon === 'edindigi' ? (benim ? 'Henüz kimseyi yoldaş edinmedin.' : 'Henüz kimseyi yoldaş edinmemiş.')
            : (benim ? 'Henüz seni yoldaş edinen olmadı.' : 'Henüz yoldaşı yok.');
          kap.innerHTML = '<div class="bos-not">' + ikon('account-group') + bos + '</div>';
        }
        function yukle() {
          var no = ++istek;
          kap.innerHTML = '<div class="yukleniyor"><div class="cark"></div></div>';
          return E.rpc('yoldas_listesi', { p_kisi: p.id, p_yon: yon, p_metin: girdi.value.trim() || null }).then(function (d) {
            if (no !== istek) return;
            liste = d || [];
            if (!girdi.value.trim()) { say[yon] = liste.length; E.$('[data-yon="' + yon + '"]', sek).innerHTML = (yon === 'edindigi' ? 'Yoldaş Edindiği' : 'Yoldaşları') + '<i>' + liste.length + '</i>'; }
            ciz();
          }, function (h) {
            if (no !== istek) return;
            kap.innerHTML = '<div class="bos-not">' + ikon('incognito-circle') + esc(E.hataMetni(h)) + '</div>';
          });
        }
        sek.onclick = function (o) {
          var b = o.target.closest('[data-yon]');
          if (!b || b.getAttribute('data-yon') === yon) return;
          yon = b.getAttribute('data-yon');
          [].forEach.call(sek.children, function (x) { x.classList.toggle('aktif', x === b); });
          liste = []; yukle();
        };
        girdi.oninput = function () { clearTimeout(aramaZ); aramaZ = setTimeout(yukle, 300); };
        kap.onclick = function (o) {
          var b = o.target.closest('[data-y]');
          if (b) {
            var k = liste.filter(function (x) { return x.id === b.getAttribute('data-y'); })[0];
            if (!k) return;
            var onay = k.iliski === 'yok' ? Promise.resolve(true)
              : E.sor(k.iliski === 'onayli' ? 'Yoldaşlığı Bırak' : 'İsteği Geri Al', '@' + k.kunye + (k.iliski === 'onayli' ? ' ile yoldaşlığın bırakılacak.' : ' için gönderdiğin istek geri alınacak.'), 'Bırak', true);
            return onay.then(function (evet) {
              if (!evet) return;
              b.disabled = true;
              return E.rpc('yoldas_degistir', { p_kisi: k.id }).then(function (r) {
                k.iliski = r; b.outerHTML = dugme(k);
                if (benim && yon === 'edindigi') { E.ben.takip_edilen_sayisi = Math.max(0, (E.ben.takip_edilen_sayisi || 0) + (r === 'yok' ? -1 : r === 'onayli' ? 1 : 0)); }
              }, function (h) { b.disabled = false; throw h; });
            });
          }
          var s = o.target.closest('.yl-satir');
          if (s) E.yoldasSayfa(s.getAttribute('data-kunye'));
        };
        tanim.donunce = function () { yukle(); };
        yukle();
      }
    };
    E.sayfaAc(tanim);
  };
})();
