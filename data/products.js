// Data bahan & produk LIMA PLASTIK (fokus plastik laundry).

const materials = {
  hd: {
    key: 'hd',
    name: 'Plastik HD',
    fullName: 'HDPE (High Density Polyethylene)',
    summary:
      'Plastik HD bertekstur doff, ringan, dan sangat kuat menahan beban meski tipis. Pas untuk kantong jinjing laundry yang ditenteng pelanggan, dari cucian 1 kg sampai bed cover.',
    advantages: [
      'Kuat menahan beban cucian walau ketebalannya tipis',
      'Tahan sobek dan tidak mudah melar saat dijinjing',
      'Tahan air, cucian tetap terlindungi saat dibawa pulang',
      'Permukaan doff, sablon motif laundry tampak jelas',
      'Ekonomis untuk kebutuhan laundry harian',
      'Dapat didaur ulang (kode daur ulang 2)',
    ],
    uses: [
      'Kantong jinjing cucian kiloan 1–8 kg',
      'Kantong bed cover, selimut, dan sprei',
      'Kantong antar-jemput laundry',
      'Kantong cucian satuan dan dry clean',
    ],
  },
  pp: {
    key: 'pp',
    name: 'Plastik PP',
    fullName: 'PP (Polypropylene)',
    summary:
      'Plastik PP bening, jernih, dan mengkilap sehingga pakaian yang sudah dilipat terlihat bersih dan rapi. Pilihan utama untuk membungkus cucian laundry sebelum diserahkan ke pelanggan.',
    advantages: [
      'Bening dan mengkilap, cucian tampak bersih dan rapi',
      'Kaku sehingga lipatan pakaian tetap terjaga',
      'Mudah ditutup rapat dengan seal panas',
      'Melindungi pakaian dari debu dan kelembapan',
      'Tersedia polos dan sablon motif laundry',
      'Dapat didaur ulang (kode daur ulang 5)',
    ],
    uses: [
      'Membungkus pakaian kiloan yang sudah dilipat',
      'Kemasan cucian satuan seperti kemeja dan kaos',
      'Pembungkus sprei, handuk, dan selimut tipis',
      'Kemasan hasil setrika agar tetap rapi',
    ],
  },
};

// Produk yang dijual LIMA PLASTIK (hanya 2). Data ukuran diambil dari foto katalog resmi.
const products = [
  {
    slug: 'pp-kantong',
    name: 'Plastik PP Kantong',
    material: 'pp',
    image: '/img/produk/pp-kantong.jpg',
    imageSmall: '/img/produk/pp-kantong-600.jpg',
    gallery: [
      { src: '/img/produk/pp-kantong-foto.jpg', small: '/img/produk/pp-kantong-foto-600.jpg', alt: 'Plastik PP Kantong motif laundry membungkus pakaian terlipat' },
    ],
    desc: 'Kantong plastik PP bening untuk membungkus pakaian laundry yang sudah dilipat, sehingga tampak rapi, bersih, dan profesional.',
    specs: ['Polos & sablon motif laundry', '6 ukuran: 30x50 s/d 60x100', '1 pak = 1 kg'],
    sizesTitle: 'Ukuran & isi per kg',
    sizesHead: ['Ukuran (cm x mikron)', 'Isi 1 kg'],
    sizes: [
      ['30 x 50 x 03', '123 pcs'],
      ['35 x 55 x 03', '96 pcs'],
      ['40 x 60 x 03', '77 pcs'],
      ['45 x 65 x 03', '63 pcs'],
      ['50 x 75 x 03', '49 pcs'],
      ['60 x 100 x 03', '31 pcs'],
    ],
    sizesNote: 'Kantong laundry PP, 1 pak = 1 kg.',
  },
  {
    slug: 'hd-jinjing-3-jari',
    name: 'Plastik HD Jinjing 3 Jari',
    material: 'hd',
    image: '/img/produk/hd-jinjing-3-jari.jpg',
    imageSmall: '/img/produk/hd-jinjing-3-jari-600.jpg',
    gallery: [],
    desc: 'Kantong plastik HD dengan pegangan 3 lubang jari, kuat untuk menenteng cucian laundry dari 1 kg sampai bed cover.',
    specs: ['Pegangan 3 lubang jari', 'Polos & sablon motif laundry', '6 ukuran: laundry 1–8 kg & bed cover'],
    sizesTitle: 'Ukuran, isi per kg & aturan pakai',
    sizesHead: ['Ukuran', 'Isi 1 kg', 'Aturan pakai'],
    sizes: [
      ['50 x 30/22 x 0,0370', '100 lbr/kg', 'Laundry 1–2 kg'],
      ['57 x 35/26 x 0,0410', '65 lbr/kg', 'Laundry 2–3 kg'],
      ['67 x 40/26 x 0,0475', '41 lbr/kg', 'Laundry 3–4 kg'],
      ['72 x 45/26 x 0,0475', '31 lbr/kg', 'Laundry 4–5 kg'],
      ['82 x 50/36 x 0,0550', '24 lbr/kg', 'Laundry 5–8 kg'],
      ['100 x 60/42 x 0,0550', '16 lbr/kg', 'Bed cover'],
    ],
    sizesNote: '',
  },
];

// Produk utama per bahan (dipakai tautan "Kelebihan & kegunaan" di Home)
materials.pp.product = 'pp-kantong';
materials.hd.product = 'hd-jinjing-3-jari';

module.exports = { materials, products };
