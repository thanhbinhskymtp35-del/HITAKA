// Schema.org Structured Data Generator for HITAKA JSC

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface ProductSchemaData {
  name: string;
  description?: string;
  imageUrl?: string;
  categoryName?: string;
  sku?: string;
  url?: string;
}

export interface ArticleSchemaData {
  title: string;
  summary?: string;
  content?: string;
  imageUrl?: string;
  publishedAt?: string;
  modifiedAt?: string;
  categoryName?: string;
  url?: string;
}

const BASE_URL = typeof window !== 'undefined' ? window.location.origin : 'https://hitaka.vn';

export const getOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: 'Công ty Cổ phần HITAKA',
  alternateName: 'HITAKA JSC',
  url: BASE_URL,
  logo: `${BASE_URL}/logo-hitaka.png`,
  description: 'HITAKA JSC chuyên phân phối thuốc bảo vệ thực vật, phân bón và các giải pháp kỹ thuật nông nghiệp chất lượng cao tại Việt Nam.',
  taxID: '0315114995',
  telephone: '+842723817556',
  email: 'info@hitaka.vn',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Lô MA5-3, KCN Đức Hòa 1, ấp 5',
    addressLocality: 'Xã Mỹ Hạnh',
    addressRegion: 'Tây Ninh',
    addressCountry: 'VN',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+84-272-3817-556',
      contactType: 'customer service',
      areaServed: 'VN',
      availableLanguage: ['Vietnamese'],
    },
  ],
  sameAs: [],
});

export const getLocalBusinessSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${BASE_URL}/#localbusiness`,
  name: 'Công ty Cổ phần HITAKA',
  image: `${BASE_URL}/logo-hitaka.png`,
  telephone: '02723817556',
  email: 'info@hitaka.vn',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Lô MA5-3, KCN Đức Hòa 1, ấp 5, Xã Mỹ Hạnh',
    addressRegion: 'Tây Ninh',
    addressCountry: 'VN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 10.8655,
    longitude: 106.4950,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:00',
    },
  ],
});

export const getWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${BASE_URL}/#website`,
  url: BASE_URL,
  name: 'HITAKA JSC - Giải pháp Nông nghiệp',
  description: 'HITAKA JSC phân phối thuốc bảo vệ thực vật, phân bón và giải pháp nông nghiệp bền vững cho nhà nông Việt Nam.',
  publisher: {
    '@id': `${BASE_URL}/#organization`,
  },
  inLanguage: 'vi-VN',
});

export const getProductSchema = (product: ProductSchemaData) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  image: product.imageUrl ? [product.imageUrl] : [`${BASE_URL}/logo-hitaka.png`],
  description: product.description || `Sản phẩm ${product.name} chính hãng phân phối bởi HITAKA JSC.`,
  category: product.categoryName || 'Thuốc bảo vệ thực vật & Phân bón',
  sku: product.sku || `HTK-${product.name.replace(/\s+/g, '-').toUpperCase()}`,
  brand: {
    '@type': 'Brand',
    name: 'HITAKA',
  },
  offers: {
    '@type': 'Offer',
    url: product.url || window.location.href,
    priceCurrency: 'VND',
    price: '0',
    priceValidUntil: '2030-12-31',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: {
      '@type': 'Organization',
      name: 'HITAKA JSC',
    },
  },
});

export const getArticleSchema = (article: ArticleSchemaData) => ({
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  headline: article.title,
  description: article.summary || article.title,
  image: article.imageUrl ? [article.imageUrl] : [`${BASE_URL}/logo-hitaka.png`],
  datePublished: article.publishedAt || new Date().toISOString(),
  dateModified: article.modifiedAt || article.publishedAt || new Date().toISOString(),
  author: {
    '@type': 'Organization',
    name: 'HITAKA JSC',
    url: BASE_URL,
  },
  publisher: {
    '@type': 'Organization',
    name: 'HITAKA JSC',
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/logo-hitaka.png`,
    },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': article.url || window.location.href,
  },
  articleSection: article.categoryName || 'Kiến thức nông nghiệp',
  inLanguage: 'vi-VN',
});

export const getBreadcrumbSchema = (items: BreadcrumbItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url}`,
  })),
});
