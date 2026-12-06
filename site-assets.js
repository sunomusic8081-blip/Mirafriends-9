const files = import.meta.glob('./asset-*', { eager: true, query: '?url', import: 'default' });
export function asset(filename) {
  return filename ? (files[`./${filename}`] || '') : '';
}
