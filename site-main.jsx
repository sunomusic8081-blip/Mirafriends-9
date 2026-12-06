import React from 'react';
import { createRoot } from 'react-dom/client';
import MiraFriendsApp from './site-app.jsx';
import './site-style.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><MiraFriendsApp /></React.StrictMode>);
