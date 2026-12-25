import { defineModule } from '../module';
import { installVaults } from './vaults';
export default defineModule({ id: 'mdx_vaults', install: installVaults });
