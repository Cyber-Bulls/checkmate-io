import PocketBase from 'pocketbase';

const PB_URL = import.meta.env.VITE_POCKETBASE_URL || 'http://127.0.0.1:8090';

export const pb = new PocketBase(PB_URL);

// Auto-refresh auth token
pb.autoCancellation(false);

// Persist auth across page reloads
pb.authStore.onChange(() => {
  const authData = pb.authStore.isValid ? {
    token: pb.authStore.token,
    model: pb.authStore.model,
  } : null;
  
  if (authData) {
    localStorage.setItem('pb_auth', JSON.stringify(authData));
  } else {
    localStorage.removeItem('pb_auth');
  }
});

// Restore auth from localStorage on init
const storedAuth = localStorage.getItem('pb_auth');
if (storedAuth) {
  try {
    const authData = JSON.parse(storedAuth);
    pb.authStore.save(authData.token, authData.model);
  } catch (error) {
    console.error('Failed to restore auth:', error);
    localStorage.removeItem('pb_auth');
  }
}

export default pb;
