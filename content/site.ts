/**
 * ─────────────────────────────────────────────────────────────
 *  LAHAT NG LAMAN NG WEBSITE NASA FILE NA ITO.
 *
 *  Pictures / videos:
 *    Nasa  public/media/  lahat. Para palitan, ilagay ang bagong
 *    file na KAPAREHO ANG PANGALAN (hal. palitan ang hero.mp4),
 *    o baguhin ang path dito sa ibaba.
 *
 *  Logo:
 *    Ilagay ang logo nila sa  public/brand/logo.png  tapos gawing
 *    logo: "/brand/logo.png"  sa ibaba. Kapag walang laman, text
 *    logo muna ang lalabas.
 *
 *  Presyo, rules, amenities: SAMPLE lang muna. Palitan kapag
 *  nakuha na ang totoong detalye sa resort.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  name: "Casa Yambao",
  tagline: "Private Pool Resort",
  // Galing sa FB page nila
  about: "Your exclusive tropical retreat in the picturesque paradise of Concepcion, San Simon, Pampanga.",
  location: "Concepcion, San Simon, Pampanga",
  // Ginaya na logo (SVG). Kapag binigay nila ang original, palitan ng "/brand/logo.png"
  logo: "/brand/logo.svg" as string,

  contact: {
    facebook: "https://www.facebook.com/CasaYambao/",
    messenger: "https://m.me/CasaYambao",
    phone: "0968 388 3277", // galing sa FB page
    instagram: "https://www.instagram.com/casayambao/",
    mapEmbed:
      "https://www.google.com/maps?q=Concepcion,+San+Simon,+Pampanga&output=embed",
  },

  hero: {
    video: "/media/hero.mp4",
    poster: "/media/hero-poster.jpg",
    eyebrow: "Concepcion · San Simon · Pampanga",
    title: ["Your own", "private paradise."],
    subtitle:
      "The whole resort is yours: the pool, the garden and the nights. Just your family and friends, no strangers.",
  },

  intro:
    "Book the entire place for your group. Swim all day, grill by the pool, sing until late, and wake up to the sound of the water.",

  stats: [
    { value: 31, suffix: "K", label: "Facebook followers" }, // galing sa FB
    { value: 96, suffix: "%", label: "guests recommend" }, // galing sa FB
    { value: 1, suffix: "", label: "group at a time" },
    { value: 4, suffix: "-day", label: "group stays" }, // galing sa review (youth camp)
  ],

  // Para saan ang resort (galing sa mga review: team building, youth camp)
  occasions: [
    { title: "Team buildings", note: "Rooms and space for the whole company", img: "/media/palms.jpg" },
    { title: "Youth camps", note: "Multi-day stays for big groups", img: "/media/loungers.jpg" },
    { title: "Family reunions", note: "Lolo to apo, all in one place", img: "/media/float.jpg" },
    { title: "Birthdays", note: "Pool party all day, videoke all night", img: "/media/night.jpg" },
    { title: "Barkada overnights", note: "22 hours of just your group", img: "/media/sunset.jpg" },
  ],

  gallery: [
    { src: "/media/pool-main.jpg", label: "Main pool" },
    { src: "/media/cabana.jpg", label: "Poolside cabana" },
    { src: "/media/night.jpg", label: "Pool at night" },
    { src: "/media/lounge.jpg", label: "Lounge deck" },
    { src: "/media/sunset.jpg", label: "Golden hour" },
    { src: "/media/house-pool.jpg", label: "Villa" },
    { src: "/media/villa-garden.jpg", label: "Garden pool" },
    { src: "/media/pool-curve.jpg", label: "Kiddie pool" },
  ],

  feature: {
    video: "/media/aerial.mp4",
    poster: "/media/aerial.jpg",
    title: "Seen from above.",
    text: "A full private compound surrounded by green: pools, kubo, grill area and rooms in one gated space.",
  },

  amenities: [
    { icon: "waves", title: "Adult & kiddie pools", text: "Clean, filtered water, ready when you arrive." },
    { icon: "bed", title: "Air-conditioned rooms", text: "Rooms for the whole group to rest after a long swim." },
    { icon: "mic", title: "Videoke", text: "Sing as loud as you want, the place is yours." },
    { icon: "flame", title: "Grill area", text: "Bring food and grill by the pool." },
    { icon: "utensils", title: "Kitchen & dining", text: "Ref, stove and a long table for the group." },
    { icon: "wifi", title: "Free Wi-Fi", text: "Post your photos while you are still swimming." },
    { icon: "car", title: "Free parking", text: "Inside the gate, safe for several cars." },
    { icon: "shield", title: "Caretaker on site", text: "Kuya Jeff is there to help your group anytime, our guests say so." },
  ],

  // SAMPLE na presyo. Palitan ng totoo.
  rates: [
    {
      id: "day",
      name: "Day Swim",
      time: "8:00 AM – 5:00 PM",
      weekday: 6500,
      weekend: 7500,
      includedPax: 20,
      extraPerPax: 150,
      maxPax: 40,
      highlight: false,
    },
    {
      id: "night",
      name: "Night Swim",
      time: "7:00 PM – 6:00 AM",
      weekday: 7500,
      weekend: 8500,
      includedPax: 20,
      extraPerPax: 150,
      maxPax: 40,
      highlight: false,
    },
    {
      id: "22h",
      name: "22 Hours",
      time: "2:00 PM – 12:00 NN next day",
      weekday: 11500,
      weekend: 13000,
      includedPax: 20,
      extraPerPax: 200,
      maxPax: 40,
      highlight: true,
    },
  ],

  downpaymentPercent: 50,


  rules: [
    "50% downpayment to confirm your date",
    "Check-in and check-out times follow your chosen package",
    "Proper swimming attire in the pool",
    "Pets allowed, please clean up after them",
    "No loud videoke after 10:00 PM",
    "Glass bottles not allowed near the pool",
  ],

  faqs: [
    { q: "How do I book?", a: "Pick your date and package below and reserve it for free. Then message us on Messenger. We will tell you how to pay the 50% downpayment, and your date is confirmed once we receive it." },
    { q: "Can we bring our own food?", a: "Yes. There is a kitchen, a grill area and a long dining table you can use for free." },
    { q: "Is the whole resort ours?", a: "Yes. We only accept one group at a time, so the whole place is private." },
    { q: "What if we go over the guest limit?", a: "Extra guests are charged per head, up to the maximum capacity listed in each package." },
    { q: "Can we reschedule?", a: "Yes, once, if you tell us at least 7 days before your date. The downpayment is non-refundable." },
  ],

  /**
   * Reviews: galing sa FB page nila (Recommendations).
   * Ang FB ay "recommend / don't recommend" lang, walang stars.
   * Pag pumayag sila, puwedeng kunin ito nang live gamit ang Facebook Graph API
   * (kailangan ng Page access token mula sa admin ng page).
   */
  reviews: {
    percent: 96,
    count: 38,
    url: "https://www.facebook.com/CasaYambao/reviews",
    items: [
      {
        name: "Dhon R.",
        date: "April",
        group: "Team building · 2-day stay",
        text: "Thank you, Casa Yambao, for the wonderful 2-day stay during our team building. We rate it 100/100, every penny was worth it. All the rooms were clean, comfortable and spacious, as well as the entire resort. Truly ideal for big groups.",
      },
      {
        name: "Nicole M.",
        date: "April",
        group: "Youth camp · 4-day stay",
        text: "Staying at Casa Yambao is highly recommended. We had a great and memorable 4-day stay for our Youth Camp. Super ganda and relaxing nung sa resort. Shoutout to Kuya Jeff for being so accommodating and helpful the whole time!",
      },
      {
        name: "Dhon R.",
        date: "April",
        group: "About the staff",
        text: "From the moment we arrived, we were already being assisted by Kuya Jeff, the caretaker. Anytime we needed something, he was always there to help right away.",
      },
    ],
  },

} as const;

export type Rate = (typeof site.rates)[number];
