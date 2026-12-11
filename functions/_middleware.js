export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'prabhat-maharjan.pages.dev') {
    url.hostname = 'prabhatmaharjan.com.np';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
