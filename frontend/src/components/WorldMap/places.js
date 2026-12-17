// Every place on the map. `type` picks the pin colour:
// pres = presented at Cultural Night, ev = celebrated at our events, com = a committee member's home, home = Adelaide
export const places = {
  vanuatu: {
    type: "pres",
    name: "Vanuatu",
    hello: "Halo!",
    lngLat: [168.32, -17.73],
    text: "Jill and her family brought the island spirit of Vanuatu to Cultural Night, with a mini Bislama lesson, a taste of bunya and a language quiz.",
  },
  pakistan: {
    type: "pres",
    name: "Pakistan",
    hello: "Assalam-o-Alaikum!",
    lngLat: [73.05, 33.68],
    text: "Sumbal took us through Pakistan's history, landmarks and traditions at Cultural Night, with lassi for everyone.",
  },
  bhutan: {
    type: "pres",
    name: "Bhutan",
    hello: "Kuzuzangpo la!",
    lngLat: [89.64, 27.47],
    text: "Rinzin introduced the Land of the Thunder Dragon at Cultural Night, with home-cooked curry noodles, porridge and traditional dress.",
  },
  laos: {
    type: "pres",
    name: "Laos",
    hello: "Sabaidee!",
    lngLat: [102.63, 17.97],
    text: "Kem cooked spicy papaya salad, shared stories from home and taught us a Lao dance at Cultural Night.",
  },
  korea: {
    type: "ev",
    name: "Korea",
    hello: "Annyeonghaseyo!",
    lngLat: [126.98, 37.57],
    text: "Our KBBQ Night in September: Korean barbecue, performances and mini games at Oasis.",
  },
  philippines: {
    type: "ev",
    name: "Philippines",
    hello: "Kumusta!",
    lngLat: [120.98, 14.6],
    text: "Our FiLOS x Barbie BBQ Party in October, a Filipino feast with our friends from the FiLOS club.",
  },
  japan: {
    type: "com",
    name: "Japan",
    hello: "Konnichiwa!",
    lngLat: [139.69, 35.69],
    text: "Home of Yuto, our President and the founder of Barbie at Flinders.",
  },
  thailand: {
    type: "com",
    name: "Thailand",
    hello: "Sawasdee!",
    lngLat: [100.5, 13.76],
    text: "Home of Wren, our Vice President.",
    labelLeft: true,
  },
  malaysia: {
    type: "com",
    name: "Malaysia",
    hello: "Apa khabar!",
    lngLat: [101.69, 3.14],
    text: "Home of Jeanelle, our Treasurer.",
  },
  cambodia: {
    type: "com",
    name: "Cambodia",
    hello: "Suostei!",
    lngLat: [104.92, 11.56],
    text: "Home of Paulika, our Secretary.",
    labelBelow: true,
  },
  adelaide: {
    type: "home",
    name: "Adelaide, Australia",
    label: "Adelaide (home)",
    hello: "G'day!",
    lngLat: [138.6, -34.93],
    text: "Where every barbie happens: Flinders University, at Bedford Park and the City campus.",
  },
};

export const typeNames = {
  pres: "Presented at Cultural Night",
  ev: "Celebrated at our events",
  com: "Committee's home",
  home: "Our home base",
};
