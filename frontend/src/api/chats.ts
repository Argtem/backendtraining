import api from './client';

export const getRooms = () => api.get('/chats/rooms');

export const createRoom = (name: string) =>
  api.post('/chats/rooms', { name });

export const getMessages = (roomId: number) =>
  api.get(`/chats/rooms/${roomId}/messages`);

export const sendMessage = (roomId: number, text: string) =>
  api.post(`/chats/rooms/${roomId}/messages`, { text });