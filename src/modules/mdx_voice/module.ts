import { defineModule } from '../module';
import { installVoice } from './voice';

export default defineModule({ id: 'mdx_voice', install: installVoice });
