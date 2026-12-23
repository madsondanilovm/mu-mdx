import { defineModule } from '../module';
import { installShop } from './shop';
export default defineModule({ id: 'mdx_shop', install: installShop });
