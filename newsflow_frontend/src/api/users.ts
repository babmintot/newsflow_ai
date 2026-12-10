// src/api/users.ts
import { apiClient } from './client';
import type { User, UserCreate, UserUpdate, UserListParams, PaginatedResponse } from '@/types';

export const usersApi = {
  getAll: (params: UserListParams): Promise<PaginatedResponse<User>> =>
    apiClient.get('/users/', { params }).then((r) => r.data),

  getById: (id: string): Promise<User> =>
    apiClient.get(`/users/${id}`).then((r) => r.data),

  create: (data: UserCreate): Promise<User> =>
    apiClient.post('/users/', data).then((r) => r.data),

  update: (id: string, data: UserUpdate): Promise<User> =>
    apiClient.put(`/users/${id}`, data).then((r) => r.data),

  delete: (id: string): Promise<void> =>
    apiClient.delete(`/users/${id}`).then(() => undefined),
};