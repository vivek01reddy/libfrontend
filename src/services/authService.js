import api from './api';

const login = async (username, password) => {
  const response = await api.post('/api/auth/signin', { username, password });
  if (response.data.accessToken) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }
  return response.data;
};

const register = async (username, email, password, role) => {
  return api.post('/api/auth/signup', {
    username,
    email,
    password,
    role: role ? [role] : undefined,
  });
};

const logout = () => {
  localStorage.removeItem('user');
};

const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'));
};

const authService = { login, register, logout, getCurrentUser };
export default authService;
