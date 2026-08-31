import { useEffect } from 'react';

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  noindex?: boolean;
  schema?: object | object[];
}

const DEFAULT_TITLE = 'HITAKA JSC | Giải pháp nông nghiệp bền vững';
const DEFAULT_DESCRIPTION = 'HITAKA JSC chuyên phân phối thuốc bảo vệ thực vật, phân bón và vật tư nông nghiệp chất lượng cao, đồng hành cùng nhà nông Việt Nam kiến tạo mùa vàng.';
const DEFAULT_KEYWORDS = 'thuốc bảo vệ thực vật, phân bón, nông nghiệp, HITAKA, giải pháp mùa vụ, vật tư nông nghiệp, cây trồng, năng suất';
const SITE_NAME = 'HITAKA JSC';

function setMetaTag(name: string, content: string, isProperty = false) {
  const attr = isProperty ? 'property' : 'name';
  let tag = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function setCanonicalUrl(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.href = url;
}

function setStructuredData(schemaData?: object | object[]) {
  const SCRIPT_ID = 'schema-structured-data';
  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (!schemaData) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(
    Array.isArray(schemaData)
      ? { '@context': 'https://schema.org', '@graph': schemaData }
      : schemaData
  );
}

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  image,
  url,
  type = 'website',
  noindex = false,
  schema,
}: SEOProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = url ? (url.startsWith('http') ? url : `${origin}${url}`) : window.location.href;
    const fullTitle = title ? (title.includes('HITAKA') ? title : `${title} | ${SITE_NAME}`) : DEFAULT_TITLE;
    const ogImage = image
      ? (image.startsWith('http') ? image : `${origin}${image.startsWith('/') ? '' : '/'}${image}`)
      : `${origin}/logo-hitaka.png`;

    // 1. Page Title
    document.title = fullTitle;

    // 2. Standard Meta
    setMetaTag('description', description);
    setMetaTag('keywords', keywords);
    setMetaTag('robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMetaTag('author', SITE_NAME);

    // 3. Canonical
    setCanonicalUrl(currentUrl);

    // 4. Open Graph Meta (Facebook, Zalo, LinkedIn)
    setMetaTag('og:site_name', SITE_NAME, true);
    setMetaTag('og:type', type, true);
    setMetaTag('og:title', fullTitle, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:image', ogImage, true);
    setMetaTag('og:url', currentUrl, true);
    setMetaTag('og:locale', 'vi_VN', true);

    // 5. Twitter Card Meta
    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', fullTitle);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:image', ogImage);

    // 6. Schema JSON-LD Structured Data
    setStructuredData(schema);
  }, [title, description, keywords, image, url, type, noindex, schema]);

  return null;
}
