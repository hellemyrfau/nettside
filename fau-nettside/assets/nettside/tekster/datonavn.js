// Enkelte nettlesere mangler disse språkene i Intl.DateTimeFormat.
// Ukedagene starter på søndag, som Date.getUTCDay().
export const datonavn = {
  so: {
    maneder: [
      "Janaayo", "Febraayo", "Maarso", "Abriil", "Maajo", "Juun",
      "Luulyo", "Agoosto", "Sebtembar", "Oktoobar", "Nofeembar", "Diseembar"
    ],
    ukedager: ["Axad", "Isniin", "Talaado", "Arbaco", "Khamiis", "Jimce", "Sabti"]
  },
  ti: {
    maneder: [
      "ጥሪ", "ለካቲት", "መጋቢት", "ሚያዝያ", "ጉንበት", "ሰነ",
      "ሓምለ", "ነሓሰ", "መስከረም", "ጥቅምቲ", "ሕዳር", "ታሕሳስ"
    ],
    ukedager: ["ሰንበት", "ሰኑይ", "ሰሉስ", "ረቡዕ", "ሓሙስ", "ዓርቢ", "ቀዳም"]
  },
  ps: {
    maneder: [
      "جنوري", "فېبروري", "مارچ", "اپرېل", "مې", "جون",
      "جولای", "اګست", "سپتمبر", "اکتوبر", "نومبر", "دسمبر"
    ],
    ukedager: ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"]
  }
};
