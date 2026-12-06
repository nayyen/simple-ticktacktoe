# Pixel Cat Tic-Tac-Toe

Tic-tac-toe bertema pixel. Kamu main sebagai kucing tuxedo hitam-putih bermata kuning, melawan ikan (komputer).

**▶ Main online: https://nayyen.github.io/simple-ticktacktoe/**

- Animasi 8-bit tiap aksi: bidak muncul, garis menang berkedip, papan goyang saat kalah, konfeti saat menang, kucing kedip/loncat/sedih
- Suara chiptune buat langkah, menang (plus "meong"), kalah, dan seri
- Musik latar, bisa dimatikan pakai tombol **Suara** (pilihannya diingat)
- Semua gambar & suara dibuat pakai kode, tanpa file aset

## Cara main

Paling gampang lewat link di atas. Untuk main di komputer sendiri, clone repo ini:

```
git clone https://github.com/nayyen/simple-ticktacktoe.git
cd simple-ticktacktoe
```

Lalu buka `index.html` di browser, atau jalankan server lokal:

```
python -m http.server 8765
```

lalu buka http://localhost:8765. Musik baru bunyi setelah klik pertama (aturan autoplay browser).

## File

| File | Isi |
|---|---|
| `index.html` | Layout halaman |
| `style.css` | Tema pixel & animasi |
| `game.js` | Logika game, bot, sprite pixel, audio |

## Deploy

Game ini di-host di **GitHub Pages** dari branch `main`, folder `/ (root)`. Tiap `git push` ke `main` otomatis memperbarui versi online dalam 1–2 menit.
