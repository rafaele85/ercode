import 'dotenv/config';
import React from 'react';
import { withFullScreen } from 'fullscreen-ink';
import { App } from './tui/App.js';

withFullScreen(<App />).start();