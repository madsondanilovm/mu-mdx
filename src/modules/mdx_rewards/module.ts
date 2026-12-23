import { defineModule } from '../module';
import { installRewards } from './rewards';
export default defineModule({ id: 'mdx_rewards', install: installRewards });
