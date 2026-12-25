import { http } from './http';
import type { Todo, CreateTodoInput, UpdateTodoInput } from 'shared';

export async function fetchTodos(): Promise<Todo[]> {
  const { data } = await http.get<Todo[]>('/todos');
  return data;
}

export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const { data } = await http.post<Todo>('/todos', input);
  return data;
}

export async function updateTodo(id: number, input: UpdateTodoInput): Promise<Todo> {
  const { data } = await http.patch<Todo>(`/todos/${id}`, input);
  return data;
}

export async function removeTodo(id: number): Promise<void> {
  await http.delete(`/todos/${id}`);
}
