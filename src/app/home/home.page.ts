import { Component, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {

  lastSleepDuration: number = 0;
  lastSleepStart: string = '--:--';
  lastSleepEnd: string = '--:--';
  statusLabel: string = 'Belum Ada Data';
  progressPercent: number = 0;
  progressColor: string = '#4caf50';

  sleepHistory: any[] = [];
  isSleeping: boolean = false;

  private _storage: Storage | null = null;


  /// kode buat test lingkaran
  testProgress(hours: number) {
    this.lastSleepDuration = hours;

    this.progressPercent = (hours / 9) * 100;
    if (this.progressPercent > 100) this.progressPercent = 100;

    if (hours < 4) {
      this.progressColor = '#7f1d1d';
      this.statusLabel = 'Buruk';

    } else if (hours < 7) {
      this.progressColor = '#f97316';
      this.statusLabel = 'Kurang';

    } else if (hours <= 9) {
      this.progressColor = '#22c55e';
      this.statusLabel = 'Cukup';

    } else {
      this.progressColor = '#3b82f6';
      this.statusLabel = 'Berlebih';
    }
  }
  

  constructor(
    private storage: Storage,
    private router: Router,
    private route: ActivatedRoute,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}



  getTodayHistory() {
    const today = new Date().toLocaleDateString('id-ID');
    return this.sleepHistory.filter(item => item.date === today).slice(0, 2);
  }

  async ngOnInit() {
    
    this._storage = await this.storage.create();

    // this.testProgress(2); ///input buat test progress
  
    window.addEventListener('sleepUpdated', async () => {
      await this.loadData();
    });
  }

  async ionViewWillEnter() {
    await this.loadData();

    this.route.queryParams.subscribe(async params => {
      if (params['error'] === 'limit') {
        const alert = await this.alertCtrl.create({
          header: 'Batas Harian',
          message: 'Maksimal 2 data per hari 😴',
          buttons: ['OK']
        });

        await alert.present();

        this.router.navigate([], {
          queryParams: {},
          replaceUrl: true
        });
      }
    });
  }

  async loadData() {
    if (!this._storage) {
      this._storage = await this.storage.create();
    }

    const history = await this._storage.get('sleep_history');
    const start = await this._storage.get('sleep_start');

    this.sleepHistory = history || [];
    this.isSleeping = !!start;

    if (this.sleepHistory.length > 0) {
      const last = this.sleepHistory[0];

      this.lastSleepDuration = last.hours;
      this.lastSleepStart = last.start;
      this.lastSleepEnd = last.end;
      this.statusLabel = last.label;

      // 🔥 INI YANG LU LUPA (BIANG KELADI)
      this.progressColor = last.textColor || '#ffffff';

    } else {
      this.lastSleepDuration = 0;
      this.lastSleepStart = '--:--';
      this.lastSleepEnd = '--:--';
      this.statusLabel = 'Belum Ada Data';
      this.progressColor = '#ffffff';
    }
  }

  // 🔥 MAIN BUTTON LOGIC
  async handleSleepAction() {

    if (!this._storage) {
      this._storage = await this.storage.create();
    }

    // 🟢 MULAI TIDUR
    if (!this.isSleeping) {
      const now = new Date().toISOString();
      await this._storage.set('sleep_start', now);
      this.isSleeping = true;
      return;
    }

    // 🔴 BANGUN
    const startISO = await this._storage.get('sleep_start');
    if (!startISO) return;

    const start = new Date(startISO);
    const end = new Date();

    let diffMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    if (diffMinutes < 0) diffMinutes += 24 * 60;

    // 🔥 VALIDASI < 5 MENIT
    if (diffMinutes < 5) {
      const alert = await this.alertCtrl.create({
        header: 'Durasi Terlalu Singkat',
        message: 'Waktu tidur kurang dari 5 menit. Tetap ingin menyimpan?',
        buttons: [
          {
            text: 'Batal',
            role: 'cancel'
          },
          {
            text: 'Simpan',
            handler: () => {
              this.processSave(start, end);
            }
          }
        ]
      });

      await alert.present();
      return;
    }

    await this.processSave(start, end);
  }

  // 🔥 SIMPAN DATA
  async processSave(start: Date, end: Date) {

    let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (diff < 0) diff += 24;

    const duration = parseFloat(diff.toFixed(1));

    const startStr = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const endStr = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let label = '';
    let txtColor = '';
    let colorClass = '';

    if (duration < 4) {
      label = 'Buruk';
      txtColor = '#ef4444';
      colorClass = 'dark-red';

    } else if (duration < 7) {
      label = 'Kurang';
      txtColor = '#facc15';
      colorClass = 'orange';

    } else if (duration <= 9) {
      label = 'Cukup';
      txtColor = '#22c55e';
      colorClass = 'green';

    } else {
      label = 'Berlebih';
      txtColor = '#60a5fa';
      colorClass = 'blue';
    }

    this.progressColor = txtColor;

        // 🎯 MAX target 9 jam (biar 100%)
    let percent = (duration / 9) * 100;
    if (percent > 100) percent = 100;

    // simpan ke variable
    this.progressPercent = percent;

    // 🎨 warna sesuai kondisi
    if (label === 'Buruk') {
      this.progressColor = '#7f1d1d';
    } else if (label === 'Kurang') {
      this.progressColor = '#f97316';
    } else if (label === 'Cukup') {
      this.progressColor = '#22c55e';
    } else {
      this.progressColor = '#3b82f6';
    }

    const history = (await this._storage?.get('sleep_history')) || [];

    const today = new Date().toLocaleDateString('id-ID');
    const todayEntries = history.filter((item: any) => item.date === today);

    // 🔥 LIMIT 2 DATA
    if (todayEntries.length >= 2) {
      await this._storage?.remove('sleep_start');
      this.isSleeping = false;

      this.router.navigate(['/tabs/home'], {
        queryParams: { error: 'limit' }
      });

      return;
    }

    history.unshift({
      hours: duration,
      start: startStr,
      end: endStr,
      date: today,
      label: label,
      textColor: txtColor,
      colorClass: colorClass
    });

    await this._storage?.set('sleep_history', history);
    await this._storage?.remove('sleep_start');

    // 🔥 TOAST NOTIF
    let message = '';
    let bg = '#333';

    if (label === 'Buruk') {
      message = 'Tidur Kamu Parah Banget 💀';
      bg = '#7f1d1d';
    } 
    else if (label === 'Kurang') {
      message = 'Perbaiki Jam Tidur Kamu 😴';
      bg = '#f97316';
    } 
    else if (label === 'Cukup') {
      message = 'Pertahankan Pola Tidur Kamu 👍';
      bg = '#22c55e';
    } 
    else {
      message = 'Tidur Kamu Berlebihan, Kurangi Ya ⚠️';
      bg = '#3b82f6';
    }

    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2500,
      position: 'top',
      cssClass: 'custom-toast'
    });

    await toast.present();

    // 🔥 inject warna
    const el = document.querySelector('.custom-toast');
    if (el) {
      (el as HTMLElement).style.setProperty('--background', bg);
    }

    window.dispatchEvent(new Event('sleepUpdated'));
    this.isSleeping = false;
  }
}