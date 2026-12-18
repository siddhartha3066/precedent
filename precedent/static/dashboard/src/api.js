import { invoke, view } from '@forge/bridge';
import * as mock from './mock.js';

// Inside Jira the app runs in an iframe; outside it we fall back to the mock backend.
export const inForge = window.self !== window.top;

const call = (fn, payload) => (inForge ? invoke(fn, payload) : mock.invoke(fn, payload));

export const getContext = () => (inForge ? view.getContext() : Promise.resolve(mock.mockContext));

export const api = {
  list: () => call('list'),
  stats: () => call('stats'),
  create: (d) => call('create', d),
  update: (d) => call('update', d),
  remove: (id) => call('remove', { id }),
  search: (query) => call('search', { query }),
  related: (p = {}) => call('related', p),
};
