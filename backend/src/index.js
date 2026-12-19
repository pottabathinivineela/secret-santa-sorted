import { createApp } from './app.js';
import { dynamoStore } from './lib/store.js';

export const handler = createApp(dynamoStore());
