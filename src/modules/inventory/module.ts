import { defineModule } from '../module';
import { installAutoPotion } from './autoPotion';
import { installNet } from './net';

export default defineModule({
  id: 'inventory',
  core: true,
  install: () => {
    installNet();
    installAutoPotion();
  },
});
