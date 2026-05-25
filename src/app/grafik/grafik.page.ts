import { Component, ViewChild, ElementRef } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-grafik',
  templateUrl: './grafik.page.html',
  styleUrls: ['./grafik.page.scss'],
  standalone: false
})
export class GrafikPage {

  @ViewChild('sleepChart') sleepChart!: ElementRef;
  chart: any;

  private _storage: Storage | null = null;

  constructor(private storage: Storage) {}

  // 🔥 tiap masuk halaman → reload chart
  async ionViewWillEnter() {
    if (!this._storage) {
      this._storage = await this.storage.create();
    }

    setTimeout(async () => {
      await this.createChart();
    }, 100);
  }

  async createChart() {

    const rawData = (await this._storage?.get('sleep_history')) || [];

    if (!rawData || rawData.length === 0) return;

    // 🔥 GROUP BY DATE (biar per hari, bukan per entry)
    const grouped: any = {};

    rawData.forEach((item: any) => {
      if (!grouped[item.date]) {
        grouped[item.date] = {
          total: 0,
          count: 0
        };
      }

      grouped[item.date].total += item.hours;
      grouped[item.date].count += 1;
    });

    // 🔥 HITUNG RATA-RATA PER HARI
    const dailyData = Object.keys(grouped).map(date => ({
      date,
      hours: grouped[date].total / grouped[date].count
    }));

    // 🔥 AMBIL 7 HARI TERAKHIR
    const last7Days = dailyData.slice(-7);

    const labels = last7Days.map(d => d.date);
    const values = last7Days.map(d => parseFloat(d.hours.toFixed(1)));

    // destroy chart lama
    if (this.chart) {
      this.chart.destroy();
    }

    // 🔥 LINE CHART (titik + garis)
    this.chart = new Chart(this.sleepChart.nativeElement, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Jam Tidur',
          data: values,
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76,175,80,0.2)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#4caf50',
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 12
          }
        }
      }
    });
  }
}