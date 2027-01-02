import api from './axios.js';

export const registerRequest = (data) => api.post('/auth/register', data);
export const loginRequest = (data) => api.post('/auth/login', data);
export const logoutRequest = () => api.post('/auth/logout');
export const getMeRequest = () => api.get('/auth/me');

export const verifyEmailRequest = (token) => api.post('/auth/verify-email', {token})
export const resendVerificationRequest = () => api.post('/auth/resend-verification')
export const forgotPasswordRequest = (data) => api.post('/auth/forgot-password', data)
export const resetPasswordRequest = (data) => api.post('/auth/reset-password', data)

export const updateProfileRequest = (data) => api.patch('/auth/me', data)
export const changePasswordRequest = (data) => api.post('/auth/change-password', data)
export const uploadAvatarRequest = (blob) =>
  api.put('/auth/me/avatar', blob, { headers: { 'Content-Type': 'image/jpeg' }, timeout: 30000 })
export const removeAvatarRequest = () => api.delete('/auth/me/avatar')