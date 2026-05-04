import api from './client';

export const getPosts = () => api.get('/posts');

export const getPost = (id: number) => api.get(`/posts/${id}`);

export const createPost = (data: { title: string; content?: string }) =>
  api.post('/posts', data);

export const updatePost = (id: number, data: { title?: string; content?: string }) =>
  api.put(`/posts/${id}`, data);

export const deletePost = (id: number) => api.delete(`/posts/${id}`);