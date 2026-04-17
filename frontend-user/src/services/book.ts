import api from './api';

export interface Book {
  id: string;
  title: string;
  description?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface BookCreate {
  title: string;
  description?: string;
}

export const bookService = {
  async createBook(data: BookCreate): Promise<Book> {
    const response = await api.post<Book>('/books', data);
    return response.data;
  },

  async getBooks(): Promise<Book[]> {
    const response = await api.get<Book[]>('/books');
    return response.data;
  },

  async getBook(id: string): Promise<Book> {
    const response = await api.get<Book>(`/books/${id}`);
    return response.data;
  },

  async getPublicBook(id: string): Promise<Book> {
    const response = await api.get<Book>(`/books/public/${id}`);
    return response.data;
  },

  async updateBook(id: string, data: BookCreate): Promise<Book> {
    const response = await api.put<Book>(`/books/${id}`, data);
    return response.data;
  },

  async deleteBook(id: string): Promise<void> {
    await api.delete(`/books/${id}`);
  }
};

export default bookService;
