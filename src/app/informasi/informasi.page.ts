import { Component, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Filesystem, Directory } from '@capacitor/filesystem';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-informasi',
  templateUrl: './informasi.page.html',
  styleUrls: ['./informasi.page.scss'],
  standalone: false
})
export class InformasiPage implements OnInit {

  private _storage: Storage | null = null;
  sleepHistory: any[] = [];

  constructor(private storage: Storage) {}

  async ngOnInit() {
    this._storage = await this.storage.create();

    const data = await this._storage.get('sleep_history');
    this.sleepHistory = data || [];
  }

  // ===============================
  // 📄 DOWNLOAD PDF
  // ===============================
  async downloadPDF() {

    // 🔥 cek data kosong
    if (!this.sleepHistory || this.sleepHistory.length === 0) {
      alert('Belum ada data untuk didownload');
      return;
    }

    try {

      // 🔥 buat pdf baru
      const doc = new jsPDF();

      // 🔥 title
      doc.setFontSize(18);
      doc.text('Sleep Tracker Report', 14, 20);

      doc.setFontSize(10);
      doc.text('Riwayat Data Tidur', 14, 28);

      let y = 40;

      // 🔥 isi data
      this.sleepHistory.forEach((item, i) => {

        const text =
          `${i + 1}. ${item.hours} jam | ${item.start} - ${item.end} | ${item.label} | ${item.date}`;

        doc.text(text, 14, y);

        y += 8;

        // 🔥 page break
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
      });

      // 🔥 convert ke base64
      const pdfOutput = doc.output('datauristring');
      const base64 = pdfOutput.split(',')[1];

      // 🔥 nama file unik
      const fileName = `sleep-report-${Date.now()}.pdf`;
      // 🔥 simpan ke Documents
      await Filesystem.writeFile({
        path: fileName,
        data: base64,
        directory: Directory.Documents
      });

      alert(`PDF berhasil disimpan:\n${fileName}`);

    } catch (error) {

      console.error('ERROR PDF:', error);

      alert('Gagal download PDF');
    }
  }
}