🎤 Karaoke App

React Native (Expo) ile geliştirilmiş bir karaoke uygulaması. Kullanıcılar şarkı söyleyebilir, gerçek zamanlı olarak ses kaydı yapabilir ve performanslarını paylaşabilir.

🎯 Özellikler

🎵 Şarkı çalma ve eşzamanlı ses kaydı

📃 Senkronize şarkı sözleri (SRT)

📤 Ses kayıtlarını paylaşma

🧭 Modern ve kullanıcı dostu arayüz

🔒 Otomatik mikrofon/dosya izin yönetimi

🛠️ Teknolojiler

React Native (Expo)

TypeScript

expo-av

expo-file-system

expo-sharing

📦 Kurulum

# Bağımlılıkları yükle

npm install

# Uygulamayı çalıştır

npm start

# Android

npm run android

# iOS

npm run ios

📱 Kullanım

Uygulamayı açın

Mikrofon izni verin

“Başlat” butonuna dokunun

Senkronize sözleri takip ederek şarkıyı söyleyin

Kayıt şarkı bitince otomatik durur

Kayıt dosyasını paylaşabilirsiniz

🏗️ Proje Yapısı
KaraokeApp/
├── src/
│ ├── components/ # Arayüz bileşenleri
│ │ ├── KaraokeScreen.tsx
│ │ ├── LyricsDisplay.tsx
│ │ ├── ControlPanel.tsx
│ │ └── ProgressBar.tsx
│ ├── services/ # Ses işlemleri ve mantık katmanı
│ │ ├── audioService.ts
│ │ └── audioMixer.ts
│ ├── hooks/ # Custom hooks
│ │ └── useKaraoke.ts
│ └── utils/ # Yardımcı fonksiyonlar
│ ├── srtParser.ts
│ └── permissions.ts
├── assets/ # Medya dosyaları
│ ├── song.mp3
│ └── lyrics.srt
└── App.tsx # Ana giriş

🚀 Mevcut Özellikler

✔️ SRT dosyası parse etme

✔️ Gerçek zamanlı söz gösterimi

✔️ Ses çalma ve kayıt senkronizasyonu

✔️ İlerleme çubuğu

✔️ Dosya paylaşımı

✔️ Hata ve izin yönetimi
