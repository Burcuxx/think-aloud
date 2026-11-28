import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => [
  'strapi::logger',
  'strapi::errors',
  'strapi::security',
  // Sites allowed to read content from the API (comma-separated in CORS_ORIGIN).
  { name: 'strapi::cors', config: { origin: env.array('CORS_ORIGIN', ['http://localhost:5173']) } },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
