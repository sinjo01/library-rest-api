import { apiLogStore } from './store';

interface RequestOptions {
  method: string;
  url: string;
  body?: any;
  timeoutMs?: number;
}

export async function apiClient<T = any>({ method, url, body, timeoutMs = 8000 }: RequestOptions) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  const startTime = performance.now();
  const requestBodyStr = body ? JSON.stringify(body, null, 2) : null;
  
  // The base URL for all API calls is "" (relative), prepended with "/api"
  const fullUrl = url.startsWith('/api') ? url : `/api${url}`;

  let status: number | null = null;
  let statusText = '';
  let responseBodyStr = '';
  let ok = false;
  let errorMsg: string | undefined = undefined;
  let data: T | null = null;

  try {
    const res = await fetch(fullUrl, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    status = res.status;
    statusText = res.statusText;
    ok = res.ok;

    const text = await res.text();
    try {
      data = JSON.parse(text);
      responseBodyStr = JSON.stringify(data, null, 2);
    } catch (e) {
      responseBodyStr = text;
    }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      errorMsg = `Request timed out after ${timeoutMs}ms`;
    } else {
      errorMsg = err.message || 'Unknown error';
    }
  } finally {
    clearTimeout(id);
    const duration = performance.now() - startTime;
    
    apiLogStore.addLog({
      method,
      url: fullUrl,
      status,
      statusText,
      requestBody: requestBodyStr,
      responseBody: responseBodyStr,
      duration: Math.round(duration),
      timestamp: new Date(),
      ok,
      error: errorMsg
    });
  }

  if (errorMsg) {
    throw new Error(errorMsg);
  }

  return { 
    ok, 
    status, 
    statusText, 
    data, 
    duration: Math.round(performance.now() - startTime), 
    requestBody: requestBodyStr, 
    url: fullUrl, 
    method, 
    error: errorMsg 
  };
}
