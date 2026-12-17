#!/usr/bin/env bash
# Emülatör testi: APK'yı kur, aç, misafir akışını dene, ekran görüntüsü al.
set -u
mkdir -p ekran
adb install -r apk/Erkam.apk
PKG=$(adb shell pm list packages | grep -i erkam | head -1 | cut -d: -f2 | tr -d '\r')
echo "paket: $PKG"
adb logcat -c
adb shell am start -W -n "$PKG/com.mitturkeyhack.erkam.MainActivity"
sleep 12
adb exec-out screencap -p > ekran/01-giris.png
dokun() {
  local etiket="$1" B="" deneme=0
  while [ $deneme -lt 5 ]; do
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
    adb pull /sdcard/ui.xml /tmp/ui.xml >/dev/null 2>&1
    B=$(grep -o "text=\"$etiket\"[^>]*bounds=\"\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]\"" /tmp/ui.xml | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]*' | tr '\n' ' ')
    if [ -z "$B" ]; then
      B=$(grep -o "content-desc=\"$etiket\"[^>]*bounds=\"\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]\"" /tmp/ui.xml | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]*' | tr '\n' ' ')
    fi
    [ -n "$B" ] && break
    deneme=$((deneme + 1))
    sleep 2
  done
  if [ -n "$B" ]; then set -- $B; adb shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); echo "dokunuldu: $etiket ($B)"; else echo "bulunamadı: $etiket"; cp /tmp/ui.xml "ekran/ui-$(date +%s).xml"; fi
}
dokun "Misafir olarak gez"; sleep 8
adb exec-out screencap -p > ekran/02-misafir-sura.png
dokun "Neşret"; sleep 2
adb exec-out screencap -p > ekran/03-yoldas-ol.png
dokun "Kapat"; sleep 2
dokun "Suffe"; sleep 6
adb exec-out screencap -p > ekran/04-suffe.png
dokun "Şûra"; sleep 2
adb exec-out screencap -p > ekran/05-sura-geri.png
dokun "Mesajlar"; sleep 2
adb exec-out screencap -p > ekran/06-mesajlar-kapi.png
dokun "Meclise Katıl"; sleep 3
adb exec-out screencap -p > ekran/07-kayit.png
adb logcat -d | grep -iE "AndroidRuntime|FATAL|erkam|chromium|console|CRASH" | tail -300 > ekran/logcat.txt || true
exit 0
