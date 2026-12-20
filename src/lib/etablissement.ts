// Coordonnées de Casa Noppalu : à modifier ici uniquement.
export const ETABLISSEMENT = {
  nom: "Casa Noppalu",
  email: "contact@casanoppalu.com",
  whatsapp: {
    numero: "221768663367",
    affichage: "+221 76 866 33 67",
  },
  adresse: {
    rue: "Piste des Charrettes, angle Serigne Falou",
    quartier: "Niakhniakhal",
    ville: "Saly",
    pays: "SN",
  },
  gps: { latitude: 14.431296, longitude: -16.99658 },
  codePlus: "C2J3+G9 Saly, Sénégal", 
  mapsFiche: "https://maps.app.goo.gl/qmLZMtrPUEyu8CBG6", 
  
  reseaux: {
    facebook: "https://www.facebook.com/CasaNoppalu",
    instagram: "https://www.instagram.com/casanoppalu/",
  },
} as const;

export const WHATSAPP_URL = `https://wa.me/${ETABLISSEMENT.whatsapp.numero}`;

export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(ETABLISSEMENT.codePlus)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;