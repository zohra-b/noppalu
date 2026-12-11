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
    quartier: "Niakhnakhal",
    ville: "Saly",
    pays: "SN",
  },
  gps: { latitude: 14.431296, longitude: -16.99658 },
  mapsRequete: "Casa Noppalu Saly Senegal",
  
  reseaux: {
    facebook: "https://www.facebook.com/CasaNoppalu",
    instagram: "https://www.instagram.com/casanoppalu/",
  },
} as const;

export const WHATSAPP_URL = `https://wa.me/${ETABLISSEMENT.whatsapp.numero}`;

const REQUETE_MAPS = encodeURIComponent(ETABLISSEMENT.mapsRequete);
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${REQUETE_MAPS}`;
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${REQUETE_MAPS}&t=&z=15&ie=UTF8&iwloc=&output=embed`;