import { defineModule } from '../module';
import { installMaster } from './master';
export default defineModule({ id: 'mdx_master', install: installMaster });
