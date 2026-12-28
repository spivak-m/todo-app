import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

// 401 от этих эндпоинтов — не «сессия истекла», а «неверные креды».
// Пропускаем как есть, без попытки refresh.
const SKIP_REFRESH_ENDPOINTS = ['/auth/login', '/auth/register'];

// обработчик провала авторизации (хук для инициализации в main.ts)

let onAuthFailed: (() => Promise<void>) | null = null

export function setAuthFailedHandler(fn: () => Promise<void>) {
  onAuthFailed = fn;
}

// single-flight: одна и та же операция не выполняется параллельно.
// Повторный вызов возвращает промис уже запущенной операции.

function singleFlight<T>(fn: () => Promise<T>): () => Promise<T> {
  let inFlight: Promise<T> | null = null;
  return () => {
    if (!inFlight) {
      inFlight = fn().finally(() => inFlight = null)
    }
    return inFlight;
  };
}

// дедуплицированный рефреш

const refreshSession = singleFlight(() =>
  axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, {}, { withCredentials: true })
);

// дедуплецированный обработчик провала авторизации

const handleAuthFailure = singleFlight(async () => {
  try {
    if (onAuthFailed) {
      await onAuthFailed();
    } else {
      window.location.href = "/login";
    }
  } catch (e) {
    console.error("[auth] logout failed", e);
  }
});

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    // Шаг 1: Если ошибка НЕ 401 или у запроса нет конфига — это не наше дело, пропускаем дальше
    if (error.response?.status !== 401 || !original) {
      return Promise.reject(error);
    }

    // Пропускаем эндпоинты из белого списка
    if (SKIP_REFRESH_ENDPOINTS.some((ep) => original.url?.includes(ep))) {
      return Promise.reject(error);
    }

    // Шаг 2: Если на запросе УЖЕ стоит галочка `_retry`, значит мы ЕГО УЖЕ ПОВТОРЯЛИ,
    // но сервер снова ответил 401. Значит сессия полностью битая. Разлогиниваем.
    if (original._retry) {
      await handleAuthFailure();
      return Promise.reject(error);
    }

    // Шаг 3: Мы столкнулись с 401 впервые для этого запроса. Ставим галочку.
    original._retry = true;

    try {
      // Пробуем обновить токены (если параллельно упало 10 запросов, рефреш уйдёт ОДИН раз)
      await refreshSession();
    } catch (refreshError) {
      // Сюда попадаем, только если САМ запрос /auth/refresh упал с ошибкой.
      // 1. Проверяем, является ли ошибка ошибкой Axios
      if(axios.isAxiosError(refreshError)) {
        const status = refreshError.response?.status;
        // 2. Если это ошибка сервера (5xx) или ошибка сети (статуса нет вообще)
        if (!status || status >= 500) {
          // МЫ НЕ ВЫЗЫВАЕМ logout()! Сессия жива, просто сервер временно недоступен.
          // Возвращаем ошибку сети, чтобы UI показал "Ошибка соединения"
          return Promise.reject(refreshError);
        }
      }

      // 3. Сюда попадаем ТОЛЬКО если это AxiosError со статусом 4xx (например, 400 или 401).
      // Это значит, что рефреш-токен невалиден — разлогиниваем.
      await handleAuthFailure();
      return Promise.reject(error);
    }

    // Шаг 4: Рефреш прошёл успешно! Повторяем исходный запрос.
    // Возвращаем БЕЗ await, чтобы возможные сетевые ошибки (500) улетали напрямую в компонент,
    // а повторный 401 ушёл на «Второй круг» конвейера и попал в Шаг 2.
    return http(original);
  },
)
