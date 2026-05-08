import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'NQ Wigs & Curls';
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://nqcollection.vercel.app';
const DEFAULT_DESC = 'Premium wigs and luxury bags in Cameroon. Shop our collection of high-quality hair pieces and designer-inspired bags. Fast delivery. Pay with MTN MoMo.';
const DEFAULT_IMAGE = '/og-image.jpg';

export default function SEOHead({
  title,
  description = DEFAULT_DESC,
  image = DEFAULT_IMAGE,
  url,
  type = 'website',
  product,
  noIndex = false,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Premium Wigs & Luxury Bags in Cameroon`;
  const canonicalUrl = url || SITE_URL + (typeof window !== 'undefined' ? window.location.pathname : '');

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content={type} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="fr_CM" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Product structured data */}
      {product && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            image: product.images?.map(i => i.url),
            sku: product.sku,
            brand: { '@type': 'Brand', name: product.brand || SITE_NAME },
            offers: {
              '@type': 'Offer',
              price: product.price,
              priceCurrency: 'XAF',
              availability: product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            },
            aggregateRating: product.numReviews > 0 ? {
              '@type': 'AggregateRating',
              ratingValue: product.rating,
              reviewCount: product.numReviews,
            } : undefined,
          })}
        </script>
      )}

      {/* Local business */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ClothingStore',
          name: SITE_NAME,
          description: DEFAULT_DESC,
          address: { '@type': 'PostalAddress', addressCountry: 'CM' },
          priceRange: '$$',
          paymentAccepted: 'MTN Mobile Money, Cash on Delivery',
          currenciesAccepted: 'XAF',
        })}
      </script>
    </Helmet>
  );
}
