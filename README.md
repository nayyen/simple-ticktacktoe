# Pixel Cat Tic-Tac-Toe

Tic-tac-toe bertema pixel. Kamu main sebagai kucing tuxedo hitam-putih bermata kuning, melawan ikan (komputer).

- Animasi 8-bit tiap aksi: bidak muncul, garis menang berkedip, papan goyang saat kalah, konfeti saat menang, kucing kedip/loncat/sedih
- Suara chiptune buat langkah, menang (plus "meong"), kalah, dan seri
- Musik latar, bisa dimatikan pakai tombol **Suara** (pilihannya diingat)
- Semua gambar & suara dibuat pakai kode, tanpa file aset

## Cara main

Buka `index.html` di browser, atau jalankan server lokal:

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

## Push ke GitHub

Pakai GitHub CLI:

```
gh repo create nayyen-simple-tictacktoe --public --source . --push
```

Atau manual: buat repo kosong di github.com, lalu:

```
git remote add origin https://github.com/<username>/nayyen-simple-tictacktoe.git
git push -u origin main
```

Biar bisa dimainkan online: di repo GitHub buka **Settings → Pages**, pilih branch `main`, folder `/ (root)`.
