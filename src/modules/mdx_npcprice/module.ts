import { defineModule } from '../module';
import { installNpcPrices } from './prices';
export default defineModule({ id: 'mdx_npcprice', install: installNpcPrices });
