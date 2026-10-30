import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Setup window interface for TypeScript
declare global {
  interface Window {
    Pusher: any;
    Echo: any;
  }
}

if (typeof window !== 'undefined') {
  window.Pusher = Pusher;

  window.Echo = new Echo({
    broadcaster: 'reverb',
    key: process.env.NEXT_PUBLIC_REVERB_APP_KEY || 'j2sq6s1t91hsw91w2n4u',
    wsHost: process.env.NEXT_PUBLIC_REVERB_HOST || '127.0.0.1',
    wsPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT || 8080),
    wssPort: Number(process.env.NEXT_PUBLIC_REVERB_PORT || 8080),
    forceTLS: (process.env.NEXT_PUBLIC_REVERB_SCHEME || 'http') === 'https',
    enabledTransports: ['ws', 'wss'],
  });
}

export const getEcho = () => {
  if (typeof window !== 'undefined') {
    return window.Echo;
  }
  return null;
};