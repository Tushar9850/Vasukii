// Decorative photos for the Home page (hero, space tiles, story). Swap any URL for your own photo
// (e.g. upload to /public and use "/my-photo.jpg"). If a link fails to load, the page shows a plain green panel instead.
const u = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const MEDIA = {
  hero: u("photo-1600585154340-be6161a56a0c", 2000),
  story: u("photo-1618221195710-dd6b41faaea6", 1200),
  rooms: {
    living: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
    bedroom: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85",
    balcony: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1400&q=85",
  },
  spaces: {
    balcony: u("photo-1598902108854-10e335adac99", 900),
    lowLight: u("photo-1614594975525-e45190c55d0b", 900),
    desk: u("photo-1485955900006-10f4d324d411", 900),
    pots: u("photo-1610701596007-11502861dcfa", 900),
    gifting: u("photo-1463320726281-696a485928c7", 900),
  },
};

// Customer stories. Leave empty until you have real, permitted quotes: the section stays hidden while this is empty.
export const TESTIMONIALS = [
  // { location: "Gomti Nagar", quote: "…", author: "Name (with permission)", image: "/path-or-url.jpg" },
];
