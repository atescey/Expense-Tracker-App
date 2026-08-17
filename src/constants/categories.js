// Varsayılan gelir/gider kategorileri
// icon alanı react-native-vector-icons (Ionicons) isimlerine karşılık gelir

export const DEFAULT_EXPENSE_CATEGORIES = [
  { id: "market", name: "Market", icon: "cart-outline", color: "#00C896" },
  { id: "kira", name: "Kira", icon: "home-outline", color: "#5B6EE1" },
  { id: "ulasim", name: "Ulaşım", icon: "car-outline", color: "#FFB020" },
  { id: "eglence", name: "Eğlence", icon: "game-controller-outline", color: "#FF5A5F" },
  { id: "fatura", name: "Fatura", icon: "receipt-outline", color: "#8E7CFF" },
  { id: "saglik", name: "Sağlık", icon: "medkit-outline", color: "#FF7CA3" },
  { id: "giyim", name: "Giyim", icon: "shirt-outline", color: "#4CC9F0" },
  { id: "kafe", name: "Kafe & Restoran", icon: "cafe-outline", color: "#C77DFF" },
  { id: "diger_gider", name: "Diğer", icon: "ellipsis-horizontal-outline", color: "#9AA1AC" },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { id: "maas", name: "Maaş", icon: "cash-outline", color: "#00C896" },
  { id: "freelance", name: "Freelance", icon: "laptop-outline", color: "#5B6EE1" },
  { id: "yatirim", name: "Yatırım", icon: "trending-up-outline", color: "#FFB020" },
  { id: "hediye", name: "Hediye", icon: "gift-outline", color: "#FF7CA3" },
  { id: "diger_gelir", name: "Diğer", icon: "ellipsis-horizontal-outline", color: "#9AA1AC" },
];

export const PAYMENT_METHODS = [
  { id: "cash", label: "Nakit", icon: "cash-outline" },
  { id: "card", label: "Kart", icon: "card-outline" },
];

export const SUPPORTED_CURRENCIES = [
  { code: "TRY", symbol: "₺", name: "Türk Lirası" },
  { code: "USD", symbol: "$", name: "Amerikan Doları" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "İngiliz Sterlini" },
];
