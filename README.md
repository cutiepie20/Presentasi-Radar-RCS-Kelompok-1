# Presentasi RCS Pesawat Komersial

Presentasi interaktif Tugas Besar Sistem Radar, Navigasi, dan Remote Sensing, Universitas Telkom Jakarta. Isinya analisis radar cross section (RCS) monostatik empat model pesawat pada 5 GHz dan 10 GHz dengan ANSYS HFSS SBR+, dalam 15 slide HTML yang berjalan tanpa internet.

## Cara membuka

1. Klik **Code**, lalu **Download ZIP**, dan ekstrak.
2. Buka `index.html` dengan Chrome atau Edge.
3. Tekan `F` untuk layar penuh.

Daftar tombol dan asal data ada di `BACA SAYA.txt`.

## Objek yang diteliti

| Anggota | Objek | Slide hasil |
|---|---|---|
| Muhammad Rafi Priyo Sembodo | Boeing 787 | 8 |
| Atilla Pramudya Nugroho | Boeing 777-300ER | 9 |
| Muhammad Aprilio Rizal Arifin | Airbus A320neo | 10 |
| Aji Eka Saputra | Model AIRBUSIN | 11 |

## Mengubah isi

Teks slide ada di `sumber/halaman.html` dan `sumber/a.js`. Setelah mengubahnya, jalankan:

```
cd sumber
npm install
npm run build
```

Kurva per sudut dibaca ulang dari gambar grafik ANSYS. Bentuk pesawat 3D adalah ilustrasi, bukan berkas CAD.
