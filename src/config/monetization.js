export const MONETIZATION = {
  // Brand & Legal Footer Details
  brandName: "FestivalPoster Studio",
  studioOwner: "SynthLabsStudio",
  websiteUrl: "https://synthlabsstudio.com",
  supportEmail: "support@synthlabsstudio.com",

  // Ad Network Mode:
  // "promo"   = Clean built-in upgrade/share banners (default until ad network is approved)
  // "adsense" = Google AdSense responsive units (requires adsbygoogle.js in index.html)
  // "custom"  = Adsterra / Monetag / custom HTML banner snippet
  adMode: "promo",

  // Google AdSense settings (used when adMode is "adsense")
  adsenseClient: "", // e.g., "ca-pub-XXXXXXXXXXXXXXXX"
  adsenseSlots: {
    top: "", // e.g., "1234567890"
    bottom: "" // e.g., "0987654321"
  },

  // Custom HTML banners (used when adMode is "custom")
  customBanners: {
    topHtml: "",
    bottomHtml: ""
  },

  // Real Pro Checkout Settings (Gumroad, Lemon Squeezy, Razorpay, or UPI payment page)
  proPriceLabel: "$4.99 / ₹199 One-Time",
  proCheckoutUrl: "https://sancares.gumroad.com",

  // License keys that unlock permanent Pro on the user's device.
  // Deliver one of these keys automatically on your Gumroad / Lemon Squeezy receipt.
  validProKeys: [
    "FPS-PRO-2027",
    "SYNTH-PRO-2027",
    "FOUNDER-2027"
  ]
};
