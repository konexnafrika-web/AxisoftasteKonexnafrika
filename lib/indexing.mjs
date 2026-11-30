// Preview hosts and non-public or incomplete screens should not be indexed.
const privateRoots = ['/admin', '/account', '/vendor', '/checkout', '/login', '/signup', '/sign-up', '/my-account', '/forgot', '/reset-password', '/submit-listing', '/auth', '/api'];
export function shouldNoIndex(hostname, path) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (host !== 'konexnafrika.com' && host !== 'www.konexnafrika.com') return true;
  return privateRoots.some(root => path === root || path.startsWith(root + '/')) || path === '/forums' || path === '/how-to-create-listing-that-gets-traffic';
}
