export function getPublicFrontendOrigin() {
  const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
  const configured = process.env.PUBLIC_FRONTEND_ORIGIN || (isProduction ? '' : 'http://localhost:5173');
  if (!configured) throw new Error('PUBLIC_FRONTEND_ORIGIN must be set to the deployed frontend origin.');

  const url = new URL(configured);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('PUBLIC_FRONTEND_ORIGIN must use http or https.');
  }
  return url.origin;
}
