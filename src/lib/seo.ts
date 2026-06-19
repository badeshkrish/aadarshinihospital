import type { Metadata } from "next";
import type { HospitalContent } from "@/types";

export function generateHomeMetadata(content: HospitalContent): Metadata {
  const title =
    content.seo?.metaTitle ||
    `${content.header.hospitalName} | Caring For You, For Life`;
  const description =
    content.seo?.metaDescription ||
    `${content.header.hospitalName} - Trusted specialty healthcare in Marandahalli, Tamil Nadu. ${content.hero.subtitle} Call ${content.header.emergencyNumber}.`;
  const keywords = (
    content.seo?.keywords ||
    "Aadarshini Hospital, hospital Marandahalli, doctor appointment"
  )
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const ogImage = content.seo?.ogImage || content.hero.bannerImage;

  return {
    title,
    description,
    keywords,
    authors: [{ name: content.header.hospitalName }],
    creator: content.header.hospitalName,
    publisher: content.header.hospitalName,
    category: "healthcare",
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
      siteName: content.header.hospitalName,
      images: [
        {
          url: ogImage,
          width: 1920,
          height: 1279,
          alt: `${content.header.hospitalName} - ${content.hero.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: "/",
    },
  };
}

export function generatePageMetadata(
  content: HospitalContent,
  page: {
    title: string;
    description: string;
    path: string;
  }
): Metadata {
  const hospital = content.header.hospitalName;
  return {
    title: `${page.title} | ${hospital}`,
    description: page.description,
    keywords: content.seo?.keywords?.split(",").map((k) => k.trim()),
    openGraph: {
      title: `${page.title} | ${hospital}`,
      description: page.description,
      type: "website",
      locale: "en_IN",
      siteName: hospital,
      images: [content.seo?.ogImage || content.hero.bannerImage],
    },
    alternates: { canonical: page.path },
    robots: { index: true, follow: true },
  };
}

export function generateHospitalJsonLd(content: HospitalContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Hospital",
    name: content.header.hospitalName,
    description: content.seo?.metaDescription || content.about.introduction,
    url: "/",
    telephone: content.contact.phone,
    email: content.contact.email,
    image: content.seo?.ogImage || content.hero.bannerImage,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.contact.address,
      addressLocality: "Marandahalli",
      addressRegion: "Tamil Nadu",
      postalCode: "636806",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 12.1271,
      longitude: 78.1575,
    },
    openingHours: content.contact.workingHours,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: content.googleReviews?.rating ?? 4.8,
      reviewCount: content.googleReviews?.totalReviews ?? 100,
    },
    medicalSpecialty: content.departments.map((d) => d.name),
    priceRange: "$$",
  };
}
