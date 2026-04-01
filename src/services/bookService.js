import api from './api';

const getAllBooks = (params) => api.get('/api/books', { params });
const getBookById = (id) => api.get(`/api/books/${id}`);
const createBook = (book) => api.post('/api/books', book);
const updateBook = (id, book) => api.put(`/api/books/${id}`, book);
const deleteBook = (id) => api.delete(`/api/books/${id}`);

const bookService = { getAllBooks, getBookById, createBook, updateBook, deleteBook };
export default bookService;
