import api from './client';

export const loginRequest = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const registerRequest = (data: { username: string; email: string; password: string }) =>
  api.post('/auth/register', data);

export const guestLoginRequest = () =>
  api.post('/auth/guest');

export const updateStatusRequest = (status: string) =>
  api.put('/auth/status', { status });