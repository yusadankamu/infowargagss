<div align="center">

# 📢 Info Warga Sekar Sandat

**Sistem informasi warga Perumahan Griya Sekar Sandat**<br>
Tulis sekali, tampil rapi di WhatsApp.

[Fitur](#-fitur-unggulan) · [Cara pakai](#-cara-pakai) · [Pemasangan](#-pemasangan) · [Data](#-data-dan-privasi) · [Perancang](#-perancang)

</div>

---

## 🌺 Tentang

**Info Warga** membantu pengurus perumahan menyusun pengumuman, undangan rapat, pengingat ronda, jadwal angkut sampah, info darurat, hingga kabar duka dengan format yang seragam dan mudah dibaca.

> [!IMPORTANT]
> Aplikasi ini **tidak mengirim pesan secara otomatis**. Ia menyiapkan pesan dan mengingatkan jadwalnya; pengiriman tetap dilakukan oleh pengurus lewat WhatsApp.

## ✨ Fitur unggulan

| | Fitur | Keterangan |
|:-:|---|---|
| ✍️ | **Tulis pengumuman** | Isi formulir, pesan tersusun otomatis dan tetap bisa diedit bebas |
| 💬 | **Format WhatsApp modern** | Judul tebal berikon, rincian terpisah, keterangan bergaya kutipan |
| 🖼️ | **Foto atau gambar** | Satu per pesan, hanya tampil bila diunggah |
| 🎨 | **Poster berlogo** | Opsional: foto dan rincian acara digabung menjadi satu gambar |
| 🗓️ | **Antrean 14 hari** | Daftar pesan yang akan datang, dengan tanda "Sudah dijadwalkan" |
| 🃏 | **Kartu modal** | Ketuk kartu antrean atau kegiatan untuk membuka detailnya |
| 🔁 | **Kegiatan rutin** | Atur nama, hari, jam, dan isi pesan sekali saja |
| 💾 | **Cadangan data** | Salin dan pulihkan data lewat teks |
| 📱 | **Responsif** | Nyaman di HP, tablet, dan komputer |

## 💬 Contoh pesan

Tanda `*`, `_`, dan `>` akan diubah WhatsApp menjadi tebal, miring, dan kutipan.

```text
🧹 *GOTONG ROYONG*
_Griya Sekar Sandat_
━━━━━━━━━━━━

🗓️ *Hari/Tanggal*
Minggu, 20 Desember 2026

⏰ *Waktu*
07:00 WITA

📍 *Tempat*
Balai warga (contoh)

> Mohon membawa alat kebersihan.

━━━━━━━━━━━━
Suksma 🙏
*Nama Ketua*
_Ketua Pengurus_
```

## 🧭 Cara pakai

```mermaid
flowchart LR
    A[✍️ Tulis pesan] --> B{Ada foto?}
    B -- Ya --> C[🖼️ Unggah foto]
    B -- Tidak --> D[🕒 Tentukan waktu kirim]
    C --> D
    D --> E[📋 Masuk antrean]
    E --> F[📲 Jadwalkan atau kirim di WhatsApp]
    F --> G[✅ Tandai selesai]
```

1. Buka menu **Tulis**, isi **nama ketua** dan rincian pengumuman.
2. Jika perlu, pilih **foto atau gambar**.
3. Isi **Waktu kirim ke grup** (minimal 10 menit dari sekarang), lalu tekan **Masukkan ke antrean**.
4. Buka menu **Antrean**:
   - **Tanpa foto:** salin pesan, tempel di grup, tekan lama tombol kirim, lalu pilih waktunya.
   - **Dengan foto:** tekan **Kirim foto + pesan**, atau **Unduh foto** lalu lampirkan dan tempel pesannya.
5. Centang **Sudah dijadwalkan**.
6. Untuk membuang pesan dari antrean, tekan **Hapus** dua kali. Pada kegiatan rutin, hanya jadwal itu yang dihapus dan bisa dikembalikan. Jadwal yang sudah dibuat di WhatsApp harus dihapus sendiri di grup.

> [!NOTE]
> Tombol **Kirim foto + pesan** hanya muncul di browser yang mendukung berbagi berkas. Jika teks tidak ikut terbawa, tempel sebagai keterangan foto. Ketersediaan penjadwalan di WhatsApp, terutama untuk foto, bisa berbeda di tiap perangkat.

## 🚀 Pemasangan

Tidak perlu proses *build* maupun instalasi paket.

**Online:** unggah seluruh berkas ke hosting statis yang mendukung `https`.

**Coba di komputer:**

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

**Pasang di HP:**

| Android (Chrome) | iPhone (Safari) |
|---|---|
| Menu ⋮ → **Tambahkan ke layar utama** / **Instal aplikasi** | Tombol **Bagikan** → **Tambah ke Layar Utama** |

Mode offline aktif setelah aplikasi pernah dibuka lewat `https`.

## 🗂️ Struktur berkas

```text
.
├── index.html             # Halaman dan menu
├── style.css              # Tampilan responsif
├── app.js                 # Logika pesan, antrean, foto, dan poster
├── sw.js                  # Service worker untuk mode offline
├── manifest.webmanifest   # Pengaturan pemasangan aplikasi
├── logo.png               # Logo lengkap
├── mark.png               # Lambang daun
└── icon-180/192/512.png   # Ikon aplikasi
```

## 🔒 Data dan privasi

- Data tersimpan **di perangkat dan browser yang dipakai** (`localStorage`; foto di `IndexedDB`). Tidak ada sinkronisasi antarperangkat.
- Menghapus data browser akan menghapus data aplikasi. **Buat cadangan** secara berkala di menu **Rutin**.
- Cadangan teks **tidak menyertakan foto**.
- Font Poppins dimuat dari Google Fonts.
- Jam antrean mengikuti jam perangkat. Gunakan zona waktu **WITA**.

---

## 👤 Perancang

<div align="center">

### Sistem ini dirancang dengan kesadaran penuh oleh

# **I Wayan Dirgayusa**

*Untuk warga Perumahan Griya Sekar Sandat*

**Suksma** 🙏

</div>
