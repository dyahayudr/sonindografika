// Data produk. Ganti `image` dengan foto asli (mis. /img/produk/kresek-hd.jpg) bila sudah ada.

const materials = {
  hd: {
    key: 'hd',
    name: 'Plastik HD',
    fullName: 'HDPE (High Density Polyethylene)',
    summary:
      'Plastik HD bertekstur doff/buram, ringan, kaku saat diremas, dan sangat kuat menahan beban meski tipis. Pilihan utama untuk kantong belanja dan kemasan yang butuh daya angkut tinggi.',
    advantages: [
      'Kuat menahan beban berat walau ketebalannya tipis',
      'Tahan sobek dan tidak mudah melar',
      'Tahan terhadap minyak, air, dan banyak bahan kimia ringan',
      'Permukaan doff, nyaman dicetak sablon logo',
      'Lebih ekonomis per lembar untuk kebutuhan volume besar',
      'Dapat didaur ulang (kode daur ulang 2)',
    ],
    uses: [
      'Kantong kresek belanja minimarket, toko, dan pasar',
      'Kantong laundry dan kantong pakaian',
      'Plastik sampah dan kantong roll',
      'Kemasan makanan kering & bahan pokok (beras, gula, tepung)',
      'Kantong apotek, toko bangunan, dan ekspedisi',
    ],
  },
  pp: {
    key: 'pp',
    name: 'Plastik PP',
    fullName: 'PP (Polypropylene)',
    summary:
      'Plastik PP bening, jernih, dan mengkilap sehingga isi kemasan terlihat jelas dan tampak premium. Lebih tahan panas dibanding plastik PE dan umum dipakai sebagai kemasan makanan.',
    advantages: [
      'Sangat bening dan mengkilap, produk terlihat menarik',
      'Lebih tahan panas dibanding plastik PE',
      'Tersedia bahan food grade untuk kemasan makanan',
      'Kaku dan rapi, kemasan tidak mudah kusut',
      'Mudah di-seal panas sehingga kemasan rapat',
      'Dapat didaur ulang (kode daur ulang 5)',
    ],
    uses: [
      'Kemasan roti, kue, snack, dan keripik',
      'Kemasan es, minuman, dan makanan siap saji',
      'Pembungkus pakaian, kain, dan aksesoris',
      'Kemasan souvenir, hampers, dan produk display',
      'Kemasan alat tulis dan produk retail',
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
