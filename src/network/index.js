import { HTTP_STATUS, HTTP_STATUS_TEXT, httpStatus } from './httpStatus.js';
import { url } from './url.js';
import {
  HttpError,
  FetchBuilder,
  fetchBuilder,
  createHttpClient,
  request,
  fetchJson,
} from './fetch.js';
import { createNetworkInterceptor, createMockResponse } from './interceptor.js';

export {
  HTTP_STATUS,
  HTTP_STATUS_TEXT,
  httpStatus,
  url,
  HttpError,
  FetchBuilder,
  fetchBuilder,
  createHttpClient,
  request,
  fetchJson,
  createNetworkInterceptor,
  createMockResponse,
};

export const network = {
  HTTP_STATUS,
  HTTP_STATUS_TEXT,
  httpStatus,
  url,
  HttpError,
  FetchBuilder,
  fetchBuilder,
  createHttpClient,
  request,
  fetchJson,
  createNetworkInterceptor,
  createMockResponse,
};