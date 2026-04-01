export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  priceXaf: number;
  image: string;
};

export const PRODUCTS: Product[] = [
  {
    id: 1,
    slug: "ultraboost-light",
    name: "Ultraboost Light",
    category: "Performance",
    description: "Explosive energy return and lightweight comfort.",
    priceXaf: 12000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC4ydAX-LYjLfSkkMImV3lHxn6WvDVcChDdTdsrnz5sCFUM9-R6ZKB27hoAup2P5KNQvBrIgQRs1v1NW4OkC0GIJL5ReOuAirtwwQLWzqTOsuy8mdjl-4YmyIe9dFPMAYp_qzmL8ws_3UW-CRlaEGsWYMzNYGSXuOaRy-YX2wkftwGpwUbLRlKXApXaNrV2bvsHtpkdwTb0AgrEarfSXgwv3fOE6TbpPZMwxgi0e3kn4MCeuCwBY0OJgzmlb07wI3iYBMBoJz_ao98",
  },
  {
    id: 2,
    slug: "samba-og",
    name: "Samba OG",
    category: "Originals",
    description: "A timeless icon with premium finish.",
    priceXaf: 10000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDrETw3m2qKlObTfkf981CO39zVha3w4QDaxWG5xwhnQcJD3C126108GyQCM38BZoOCZmYpXfn6eXlH_snUyhcYlmafjk-FoC_GCybOJRiI0jHW4g_Oxss9yyxNsT8WKmHI75y2BSxOhxnXko9KXveR9rJznwDYT9Nl5W1Ele5Lv9gT6fVewFHMkyuhz426VXRkYV_YpE_uvvqc9_NWfdM6p8bjRUuycAcmZni6F2XNWHEWprMfLvyafgVGxbi__EhTKH7kDegUtn8",
  },
  {
    id: 3,
    slug: "adizero-pro-3",
    name: "Adizero Pro 3",
    category: "Performance",
    description: "Race-day speed, stability, and confidence.",
    priceXaf: 18000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDlh4SWPWfJk4dv0Okty52lMIlxP8L0JfjCJXt6b0F51rDyGsPa9dCZHDkZl0Q3Z_4X83DtFmnVTMBN914ODtnkZA8JuIq8C34eL_n5O0yBGYRk8lmOWXtuDFT_Ssfat5CxLj3YaQ5UyGlXozT2iEFaVUYeSEgcd3TZ-IOVKWrBEVkNYcntvD_OYXX84fG_Bi76v4urwrX5avyhBNdKCFruKpGcfhN2IkVKkqcTtTMqGkiD1tN0-wkAGG3_m6dmTgCVzjHFl4PaJ5E",
  },
];

export const formatXaf = new Intl.NumberFormat("en-US");
