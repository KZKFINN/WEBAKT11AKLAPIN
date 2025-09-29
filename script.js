let transaksi = JSON.parse(localStorage.getItem('transaksi')) || [];

// Dark mode toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('darkModeToggle');
  if (toggle) {
    if (localStorage.getItem('dark') === 'true') document.body.classList.add('dark');
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      localStorage.setItem('dark', document.body.classList.contains('dark'));
    });
  }

  renderTransaksi();
  renderDashboard();
  renderLaporan();
});

// Tambah transaksi
const form = document.getElementById('formTransaksi');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const keterangan = document.getElementById('keterangan').value;
    const jumlah = parseFloat(document.getElementById('jumlah').value);
    const jenis = document.getElementById('jenis').value;
    transaksi.push({ tanggal: new Date().toLocaleDateString(), keterangan, jumlah, jenis });
    localStorage.setItem('transaksi', JSON.stringify(transaksi));
    form.reset();
    renderTransaksi();
    alert('✅ Transaksi berhasil ditambahkan');
  });
}

// Render transaksi
function renderTransaksi() {
  const tbody = document.querySelector('#tabelTransaksi tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  transaksi.forEach(t => {
    tbody.innerHTML += `<tr>
      <td>${t.tanggal}</td>
      <td>${t.keterangan}</td>
      <td>${t.jenis}</td>
      <td>Rp${t.jumlah.toLocaleString()}</td>
    </tr>`;
  });
}

// Dashboard
function renderDashboard() {
  const kas = transaksi.reduce((acc, t) => t.jenis==='pendapatan'? acc+t.jumlah : acc-t.jumlah, 0);
  const pendapatan = transaksi.filter(t=>t.jenis==='pendapatan').reduce((a,b)=>a+b.jumlah,0);
  const beban = transaksi.filter(t=>t.jenis==='beban').reduce((a,b)=>a+b.jumlah,0);
  const laba = pendapatan - beban;
  if (document.getElementById('saldoKas')) {
    document.getElementById('saldoKas').innerText = `Kas: Rp${kas.toLocaleString()}`;
    document.getElementById('totalPendapatan').innerText = `Pendapatan: Rp${pendapatan.toLocaleString()}`;
    document.getElementById('totalBeban').innerText = `Beban: Rp${beban.toLocaleString()}`;
    document.getElementById('labaBersih').innerText = `Laba Bersih: Rp${laba.toLocaleString()}`;

    // Charts
    const barCtx = document.getElementById('barChart');
    if (barCtx) new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['Pendapatan', 'Beban'],
        datasets: [{ label: 'Jumlah (Rp)', data: [pendapatan, beban], backgroundColor: ['#4f46e5','#9333ea'] }]
      }
    });
    const pieCtx = document.getElementById('pieChart');
    if (pieCtx) new Chart(pieCtx, {
      type: 'pie',
      data: {
        labels: ['Kas', 'Beban'],
        datasets: [{ data: [kas, beban], backgroundColor: ['#4f46e5','#9333ea'] }]
      }
    });
  }
}

// Laporan
function renderLaporan() {
  const tbody = document.querySelector('#tabelLaporan tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  let pendapatan = 0, beban = 0;
  transaksi.forEach(t => {
    if (t.jenis==='pendapatan') pendapatan+=t.jumlah;
    else beban+=t.jumlah;
  });
  tbody.innerHTML += `<tr><td>Pendapatan</td><td></td><td>Rp${pendapatan.toLocaleString()}</td></tr>`;
  tbody.innerHTML += `<tr><td>Beban</td><td>Rp${beban.toLocaleString()}</td><td></td></tr>`;
  const kas = pendapatan - beban;
  document.getElementById('laporanKas').innerText = `Kas: Rp${kas.toLocaleString()}`;
  document.getElementById('laporanPendapatan').innerText = `Pendapatan: Rp${pendapatan.toLocaleString()}`;
  document.getElementById('laporanBeban').innerText = `Beban: Rp${beban.toLocaleString()}`;
  document.getElementById('laporanLabaBersih').innerText = `Laba Bersih: Rp${kas.toLocaleString()}`;
}