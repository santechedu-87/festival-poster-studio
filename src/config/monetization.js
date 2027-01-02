export const MONETIZATION = {
  // Brand & Legal Footer Details (leave optional fields "" to hide them)
  brandName: "FestivalPoster Studio",
  studioOwner: "",
  websiteUrl: "",
  supportEmail: "",

  // Ad Network Mode:
  // "promo"   = Built-in Pro / Share banner (default until ad network is approved)
  // "adsense" = Google AdSense responsive units (requires adsbygoogle.js in index.html)
  // "custom"  = Adsterra / Monetag / custom HTML banner snippet
  adMode: "promo",

  // Google AdSense settings (used when adMode is "adsense")
  adsenseClient: "",
  adsenseSlots: {
    top: "",
    bottom: ""
  },

  // Custom HTML banners (used when adMode is "custom")
  customBanners: {
    topHtml: "",
    bottomHtml: ""
  },

  // Dedicated Pro Checkout Link (leave "" to hide the paid checkout button until ready)
  proPriceLabel: "",
  proCheckoutUrl: "",

  // License keys that unlock permanent Pro on the user's device
  validProKeys: [
    "FPS-PRO-2027"
  ]
};
