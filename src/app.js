(() => {
  const data = JSON.parse(document.getElementById('data').textContent);
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');

  // Di HP, tombol aplikasi langsung membuka toko aplikasi yang sesuai.
  const ua = navigator.userAgent;
  const toko = /android/i.test(ua) ? data.app.android : /iphone|ipad|ipod/i.test(ua) ? data.app.ios : null;
  if (toko) document.querySelectorAll('[data-app]').forEach((a) => { a.href = toko; a.target = '_blank'; a.rel = 'noopener'; });

  // Tandai kategori menu yang sedang dibaca.
  const chip = new Map([...document.querySelectorAll('.chip a')].map((a) => [a.hash.slice(1), a]));
  const wadah = document.querySelector('.chip ul');
  // Di layar lebar dua kategori bisa sejajar, jadi yang terakhir diketuk didahulukan.
  const terlihat = new Set();
  let diketuk = '';
  function tandai() {
    const id = terlihat.has(diketuk) ? diketuk : [...chip.keys()].find((k) => terlihat.has(k));
    const aktif = chip.get(id);
    if (!aktif || aktif.hasAttribute('aria-current')) return;
    chip.forEach((a) => a.removeAttribute('aria-current'));
    aktif.setAttribute('aria-current', 'true');
    wadah.scrollTo({ left: aktif.offsetLeft - 24 });
  }
  chip.forEach((a, id) => a.addEventListener('click', () => { diketuk = id; tandai(); }));
  const pantau = new IntersectionObserver((isi) => {
    isi.forEach((e) => terlihat[e.isIntersecting ? 'add' : 'delete'](e.target.id));
    tandai();
  }, { rootMargin: '-25% 0px -70% 0px' });
  document.querySelectorAll('.kat').forEach((k) => pantau.observe(k));

  // Big order
  const form = document.getElementById('form-big');
  const jumlah = Object.fromEntries(data.paket.map((p) => [p.id, 0]));
  const galat = document.getElementById('galat');
  const orang = () => Math.min(2000, Math.max(0, Math.floor(Number(form.orang.value) || 0)));

  function susun() {
    Object.keys(jumlah).forEach((k) => { jumlah[k] = 0; });
    const n = orang();
    if (form.gaya.value === 'box') jumlah.boxB = n;
    else {
      jumlah.max = Math.floor(n / 5);
      const sisa = { 1: 'boxB', 2: 'duo', 3: 'triple', 4: 'berempat' }[n % 5];
      if (sisa) jumlah[sisa] = 1;
    }
    tampil();
  }
  function tampil() {
    let total = 0, porsi = 0;
    data.paket.forEach((p) => {
      document.getElementById('q-' + p.id).textContent = jumlah[p.id];
      total += p.harga * jumlah[p.id];
      porsi += p.orang * jumlah[p.id];
    });
    const n = orang();
    document.getElementById('total').textContent = rp(total);
    document.getElementById('cukup').textContent = porsi < n ? `Cukup untuk ${porsi} dari ${n} orang` : `Cukup untuk ${porsi} orang`;
    return total;
  }
  const kini = new Date();
  form.tanggal.min = new Date(kini - kini.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.orang.addEventListener('input', susun);
  form.querySelectorAll('[name=gaya]').forEach((r) => r.addEventListener('change', susun));
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ubah]');
    if (!b) return;
    jumlah[b.dataset.id] = Math.max(0, jumlah[b.dataset.id] + Number(b.dataset.ubah));
    tampil();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pilih = data.paket.filter((p) => jumlah[p.id]);
    galat.textContent = pilih.length ? '' : 'Pilih minimal satu paket dulu.';
    if (!pilih.length) return;
    const tgl = new Date(form.tanggal.value + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const pesan = [
      `Halo, saya mau big order di ${data.nama}.`, '',
      `Nama: ${form.nama.value.trim()}`, `Tanggal: ${tgl}, jam ${form.jam.value}`, `Jumlah orang: ${orang()}`, `Pengambilan: ${form.ambil.value}`, '',
      ...pilih.map((p) => `- ${jumlah[p.id]} x ${p.nama}`), '',
      `Perkiraan sebelum pajak: ${rp(tampil())}`,
      ...(form.catatan.value.trim() ? [`Catatan: ${form.catatan.value.trim()}`] : []), '',
      'Mohon konfirmasi ketersediaan dan harga akhirnya. Terima kasih.',
    ].join('\n');
    window.open(`https://wa.me/${data.wa}?text=${encodeURIComponent(pesan)}`, '_blank', 'noopener');
  });
  susun();
})();
