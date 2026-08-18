// Varsayılan gelir/gider kategorileri
// icon alanı @expo/vector-icons (Ionicons) isimlerine karşılık gelir

export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: "Market", icon: "cart-outline", color: "#1FAE7C", type: "expense" },
  { name: "Yemek & Kafe", icon: "cafe-outline", color: "#C77DFF", type: "expense" },
  { name: "Ulaşım", icon: "car-outline", color: "#FFB020", type: "expense" },
  { name: "Konut & Kira", icon: "home-outline", color: "#00007B", type: "expense" },
  { name: "Eğlence", icon: "game-controller-outline", color: "#E5484D", type: "expense" },
  { name: "Fatura", icon: "receipt-outline", color: "#8E7CFF", type: "expense" },
  { name: "Sağlık", icon: "medkit-outline", color: "#FF7CA3", type: "expense" },
  { name: "Giyim", icon: "shirt-outline", color: "#4CC9F0", type: "expense" },
  { name: "Diğer", icon: "ellipsis-horizontal-outline", color: "#6E7191", type: "expense" },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: "Maaş", icon: "cash-outline", color: "#1FAE7C", type: "income" },
  { name: "Freelance", icon: "laptop-outline", color: "#00007B", type: "income" },
  { name: "Yatırım", icon: "trending-up-outline", color: "#FFB020", type: "income" },
  { name: "Hediye", icon: "gift-outline", color: "#FF7CA3", type: "income" },
  { name: "Diğer", icon: "ellipsis-horizontal-outline", color: "#6E7191", type: "income" },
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
