import { createApp } from 'vue';

import App from '@/ui/App.vue';
import { installPorts } from '@/composition-root';

import '@/ui/styles/global.scss';
import '@/ui/styles/markdown-body.scss';

const app = createApp(App);
installPorts(app, 'web');
app.mount('#app');
