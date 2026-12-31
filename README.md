# Simovis

Dashboard monitoring kepatuhan APD (alat pelindung diri) berbasis kamera. Proyek **slicing UI/UX** dari desain Figma, frontend saja.

**Demo:** _tambahkan tautan Vercel di sini_ · **Login demo:** isi username & password apa saja.

![Login](docs/screenshots/login.jpg)
![Monitoring](docs/screenshots/monitoring.jpg)
![Analisis APD](docs/screenshots/analisis.jpg)

## Fitur

- **Monitoring**: kartu kamera, cari, filter lokasi, tambah (CCTV/RTSP atau unggah video), hapus
- **Analisis APD**: video dengan bounding box berkedip, ringkasan donut, rincian jenis pelanggaran, tabel + rentang tanggal
- **Manajemen Lokasi & Pengguna**: tambah, ubah, hapus, cari, validasi form
- **Riwayat Pelanggaran**: cari, filter tanggal/lokasi/kamera, pratinjau dokumentasi
- Responsif desktop, tablet, dan mobile · animasi halus yang menghormati *reduced motion*

## Tech Stack

Next.js (static export) · TypeScript · Tailwind CSS · Vitest · Playwright

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit & komponen
npm run build      # hasil statis di /out
```

## Catatan

Semua data adalah dummy dan tersimpan di browser (`localStorage`); tidak ada backend. Tombol **Reset data demo** ada di halaman login. Tampilan tablet/mobile merupakan pengembangan dari desain desktop di Figma.
