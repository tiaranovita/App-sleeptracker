import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/home',
    pathMatch: 'full'
  },
{
  path: 'tabs',
  loadChildren: () =>
    import('./tabs/tabs.module').then(m => m.TabsPageModule)
},
  {
    path: 'informasi',
    loadChildren: () => import('./informasi/informasi.module').then( m => m.InformasiPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule {}