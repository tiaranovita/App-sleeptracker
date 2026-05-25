import { Component } from '@angular/core';
import { addIcons } from 'ionicons';
import { home, barChart, settings } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: false,
})
export class TabsPage {
  constructor() {
    addIcons({
      home,
      'bar-chart': barChart,
      settings
    });
  }
}