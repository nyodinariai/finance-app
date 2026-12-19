export type BrandKind = "bank" | "card";

export type BrandEntry = {
  id: string;
  name: string;
  kind: BrandKind;
  logo: string;
  aliases: string[];
};

export const brandCatalog: BrandEntry[] = [
  {
    "id": "visa",
    "name": "Visa",
    "kind": "card",
    "logo": "/logos/cards/visa.svg",
    "aliases": [
      "visa"
    ]
  },
  {
    "id": "mastercard",
    "name": "Mastercard",
    "kind": "card",
    "logo": "/logos/cards/mastercard.svg",
    "aliases": [
      "master",
      "master card",
      "mastercard"
    ]
  },
  {
    "id": "elo",
    "name": "Elo",
    "kind": "card",
    "logo": "/logos/cards/elo.svg",
    "aliases": [
      "elo"
    ]
  },
  {
    "id": "american-express",
    "name": "American Express",
    "kind": "card",
    "logo": "/logos/cards/american-express.svg",
    "aliases": [
      "amex",
      "americanexpress",
      "american express"
    ]
  },
  {
    "id": "hipercard",
    "name": "Hipercard",
    "kind": "card",
    "logo": "/logos/cards/hipercard.svg",
    "aliases": [
      "hiper",
      "hipercard"
    ]
  },
  {
    "id": "diners",
    "name": "Diners Club",
    "kind": "card",
    "logo": "/logos/cards/diners.svg",
    "aliases": [
      "diners",
      "diners club"
    ]
  },
  {
    "id": "discover",
    "name": "Discover",
    "kind": "card",
    "logo": "/logos/cards/discover.svg",
    "aliases": []
  },
  {
    "id": "maestro",
    "name": "Maestro",
    "kind": "card",
    "logo": "/logos/cards/maestro.svg",
    "aliases": []
  },
  {
    "id": "unionpay",
    "name": "UnionPay",
    "kind": "card",
    "logo": "/logos/cards/unionpay.svg",
    "aliases": []
  },
  {
    "id": "jcb",
    "name": "JCB",
    "kind": "card",
    "logo": "/logos/cards/jcb.svg",
    "aliases": []
  },
  {
    "id": "00000000",
    "name": "Banco do Brasil",
    "kind": "bank",
    "logo": "/logos/banks/00000000.svg",
    "aliases": [
      "bb",
      "banco do brasil",
      "bco do brasil"
    ]
  },
  {
    "id": "90400888",
    "name": "Santander",
    "kind": "bank",
    "logo": "/logos/banks/90400888.svg",
    "aliases": [
      "banco santander"
    ]
  },
  {
    "id": "92702067",
    "name": "Banrisul",
    "kind": "bank",
    "logo": "/logos/banks/92702067.svg",
    "aliases": []
  },
  {
    "id": "00416968",
    "name": "Inter",
    "kind": "bank",
    "logo": "/logos/banks/00416968.svg",
    "aliases": [
      "banco inter"
    ]
  },
  {
    "id": "02332886",
    "name": "XP Investimentos",
    "kind": "bank",
    "logo": "/logos/banks/02332886.svg",
    "aliases": [
      "xp",
      "xp investimentos"
    ]
  },
  {
    "id": "00360305",
    "name": "Caixa",
    "kind": "bank",
    "logo": "/logos/banks/00360305.svg",
    "aliases": [
      "cef",
      "caixa economica",
      "caixa economica federal"
    ]
  },
  {
    "id": "10664513",
    "name": "Agibank",
    "kind": "bank",
    "logo": "/logos/banks/10664513.svg",
    "aliases": []
  },
  {
    "id": "10398952",
    "name": "Cresol",
    "kind": "bank",
    "logo": "/logos/banks/10398952.svg",
    "aliases": []
  },
  {
    "id": "00315557",
    "name": "Unicred",
    "kind": "bank",
    "logo": "/logos/banks/00315557.svg",
    "aliases": []
  },
  {
    "id": "16501555",
    "name": "Stone",
    "kind": "bank",
    "logo": "/logos/banks/16501555.svg",
    "aliases": []
  },
  {
    "id": "30306294",
    "name": "BTG Pactual",
    "kind": "bank",
    "logo": "/logos/banks/30306294.svg",
    "aliases": [
      "btg",
      "banco btg"
    ]
  },
  {
    "id": "92894922",
    "name": "Banco Original",
    "kind": "bank",
    "logo": "/logos/banks/92894922.svg",
    "aliases": [
      "original"
    ]
  },
  {
    "id": "60746948",
    "name": "Bradesco",
    "kind": "bank",
    "logo": "/logos/banks/60746948.svg",
    "aliases": [
      "banco bradesco"
    ]
  },
  {
    "id": "18236120",
    "name": "Nubank",
    "kind": "bank",
    "logo": "/logos/banks/18236120.svg",
    "aliases": [
      "nu",
      "nu pagamentos",
      "nubank"
    ]
  },
  {
    "id": "08561701",
    "name": "PagBank",
    "kind": "bank",
    "logo": "/logos/banks/08561701.svg",
    "aliases": [
      "pagseguro",
      "pag bank",
      "pagseguro internet"
    ]
  },
  {
    "id": "61186680",
    "name": "BMG",
    "kind": "bank",
    "logo": "/logos/banks/61186680.svg",
    "aliases": []
  },
  {
    "id": "10573521",
    "name": "Mercado Pago",
    "kind": "bank",
    "logo": "/logos/banks/10573521.svg",
    "aliases": [
      "mercadopago",
      "mercado pago"
    ]
  },
  {
    "id": "31872495",
    "name": "C6 Bank",
    "kind": "bank",
    "logo": "/logos/banks/31872495.svg",
    "aliases": [
      "c6",
      "c6bank",
      "banco c6"
    ]
  },
  {
    "id": "60701190",
    "name": "Itaú",
    "kind": "bank",
    "logo": "/logos/banks/60701190.svg",
    "aliases": [
      "itau",
      "itau unibanco",
      "banco itau"
    ]
  },
  {
    "id": "22896431",
    "name": "PicPay",
    "kind": "bank",
    "logo": "/logos/banks/22896431.svg",
    "aliases": [
      "pic pay"
    ]
  },
  {
    "id": "37880206",
    "name": "Cora",
    "kind": "bank",
    "logo": "/logos/banks/37880206.svg",
    "aliases": []
  },
  {
    "id": "58160789",
    "name": "Safra",
    "kind": "bank",
    "logo": "/logos/banks/58160789.svg",
    "aliases": [
      "banco safra"
    ]
  },
  {
    "id": "20855875",
    "name": "Neon",
    "kind": "bank",
    "logo": "/logos/banks/20855875.svg",
    "aliases": [
      "banco neon"
    ]
  },
  {
    "id": "59285411",
    "name": "Banco Pan",
    "kind": "bank",
    "logo": "/logos/banks/59285411.svg",
    "aliases": [
      "pan",
      "bancopan"
    ]
  },
  {
    "id": "60889128",
    "name": "Sofisa",
    "kind": "bank",
    "logo": "/logos/banks/60889128.svg",
    "aliases": []
  },
  {
    "id": "59588111",
    "name": "Banco Votorantim",
    "kind": "bank",
    "logo": "/logos/banks/59588111.svg",
    "aliases": [
      "votorantim"
    ]
  },
  {
    "id": "01181521",
    "name": "Sicredi",
    "kind": "bank",
    "logo": "/logos/banks/01181521.svg",
    "aliases": []
  },
  {
    "id": "02038232",
    "name": "Sicoob",
    "kind": "bank",
    "logo": "/logos/banks/02038232.svg",
    "aliases": []
  },
  {
    "id": "04902979",
    "name": "Banco da Amazônia",
    "kind": "bank",
    "logo": "/logos/banks/04902979.svg",
    "aliases": []
  },
  {
    "id": "07237373",
    "name": "Banco do Nordeste",
    "kind": "bank",
    "logo": "/logos/banks/07237373.svg",
    "aliases": []
  },
  {
    "id": "33657248",
    "name": "BNDES",
    "kind": "bank",
    "logo": "/logos/banks/33657248.svg",
    "aliases": []
  },
  {
    "id": "28127603",
    "name": "Banestes",
    "kind": "bank",
    "logo": "/logos/banks/28127603.svg",
    "aliases": []
  },
  {
    "id": "03323840",
    "name": "Banco Alfa",
    "kind": "bank",
    "logo": "/logos/banks/03323840.svg",
    "aliases": []
  },
  {
    "id": "06271464",
    "name": "Bradesco BBI",
    "kind": "bank",
    "logo": "/logos/banks/06271464.svg",
    "aliases": []
  },
  {
    "id": "04913711",
    "name": "Banpará",
    "kind": "bank",
    "logo": "/logos/banks/04913711.svg",
    "aliases": []
  },
  {
    "id": "13009717",
    "name": "Banese",
    "kind": "bank",
    "logo": "/logos/banks/13009717.svg",
    "aliases": []
  },
  {
    "id": "04184779",
    "name": "Bradescard",
    "kind": "bank",
    "logo": "/logos/banks/04184779.svg",
    "aliases": []
  },
  {
    "id": "61033106",
    "name": "Crefisa",
    "kind": "bank",
    "logo": "/logos/banks/61033106.svg",
    "aliases": []
  },
  {
    "id": "00000208",
    "name": "BRB",
    "kind": "bank",
    "logo": "/logos/banks/00000208.svg",
    "aliases": []
  },
  {
    "id": "03017677",
    "name": "J. Safra",
    "kind": "bank",
    "logo": "/logos/banks/03017677.svg",
    "aliases": []
  },
  {
    "id": "09516419",
    "name": "PicPay Bank",
    "kind": "bank",
    "logo": "/logos/banks/09516419.svg",
    "aliases": []
  },
  {
    "id": "02398976",
    "name": "Sisprime",
    "kind": "bank",
    "logo": "/logos/banks/02398976.svg",
    "aliases": []
  },
  {
    "id": "05463212",
    "name": "Ailos",
    "kind": "bank",
    "logo": "/logos/banks/05463212.svg",
    "aliases": []
  },
  {
    "id": "61723847",
    "name": "Neon Corretora",
    "kind": "bank",
    "logo": "/logos/banks/61723847.svg",
    "aliases": []
  },
  {
    "id": "13720915",
    "name": "Western Union",
    "kind": "bank",
    "logo": "/logos/banks/13720915.svg",
    "aliases": []
  },
  {
    "id": "33147315",
    "name": "Bradesco BERJ",
    "kind": "bank",
    "logo": "/logos/banks/33147315.svg",
    "aliases": []
  },
  {
    "id": "45246410",
    "name": "Genial",
    "kind": "bank",
    "logo": "/logos/banks/45246410.svg",
    "aliases": []
  },
  {
    "id": "62169875",
    "name": "Nu Investimentos",
    "kind": "bank",
    "logo": "/logos/banks/62169875.svg",
    "aliases": []
  },
  {
    "id": "43180355",
    "name": "Pefisa",
    "kind": "bank",
    "logo": "/logos/banks/43180355.svg",
    "aliases": []
  },
  {
    "id": "54403563",
    "name": "Arbi",
    "kind": "bank",
    "logo": "/logos/banks/54403563.svg",
    "aliases": []
  },
  {
    "id": "62421979",
    "name": "BMG Soluções Financeiras",
    "kind": "bank",
    "logo": "/logos/banks/62421979.svg",
    "aliases": []
  },
  {
    "id": "28195667",
    "name": "ABC Brasil",
    "kind": "bank",
    "logo": "/logos/banks/28195667.svg",
    "aliases": []
  },
  {
    "id": "50585090",
    "name": "BMG Consignado",
    "kind": "bank",
    "logo": "/logos/banks/50585090.svg",
    "aliases": []
  },
  {
    "id": "53518684",
    "name": "HSBC",
    "kind": "bank",
    "logo": "/logos/banks/53518684.svg",
    "aliases": []
  },
  {
    "id": "11581339",
    "name": "BMP",
    "kind": "bank",
    "logo": "/logos/banks/11581339.svg",
    "aliases": []
  },
  {
    "id": "33042151",
    "name": "Banco de la Nación Argentina",
    "kind": "bank",
    "logo": "/logos/banks/33042151.svg",
    "aliases": []
  },
  {
    "id": "13370835",
    "name": "Dock",
    "kind": "bank",
    "logo": "/logos/banks/13370835.svg",
    "aliases": []
  },
  {
    "id": "03311443",
    "name": "meutudo",
    "kind": "bank",
    "logo": "/logos/banks/03311443.svg",
    "aliases": []
  },
  {
    "id": "32402502",
    "name": "QI Tech",
    "kind": "bank",
    "logo": "/logos/banks/32402502.svg",
    "aliases": []
  },
  {
    "id": "13140088",
    "name": "Acesso",
    "kind": "bank",
    "logo": "/logos/banks/13140088.svg",
    "aliases": []
  },
  {
    "id": "27098060",
    "name": "Digio",
    "kind": "bank",
    "logo": "/logos/banks/27098060.svg",
    "aliases": []
  },
  {
    "id": "33264668",
    "name": "Banco XP",
    "kind": "bank",
    "logo": "/logos/banks/33264668.svg",
    "aliases": [
      "banco xp"
    ]
  },
  {
    "id": "29162769",
    "name": "Santander Corretora",
    "kind": "bank",
    "logo": "/logos/banks/29162769.svg",
    "aliases": []
  },
  {
    "id": "09464032",
    "name": "Midway",
    "kind": "bank",
    "logo": "/logos/banks/09464032.svg",
    "aliases": []
  },
  {
    "id": "01027058",
    "name": "Cielo",
    "kind": "bank",
    "logo": "/logos/banks/01027058.svg",
    "aliases": []
  },
  {
    "id": "62285390",
    "name": "QI Corretora",
    "kind": "bank",
    "logo": "/logos/banks/62285390.svg",
    "aliases": []
  },
  {
    "id": "09089356",
    "name": "Efí",
    "kind": "bank",
    "logo": "/logos/banks/09089356.svg",
    "aliases": []
  },
  {
    "id": "08357240",
    "name": "Banco Carrefour",
    "kind": "bank",
    "logo": "/logos/banks/08357240.svg",
    "aliases": []
  },
  {
    "id": "27351731",
    "name": "Realize",
    "kind": "bank",
    "logo": "/logos/banks/27351731.svg",
    "aliases": []
  },
  {
    "id": "21018182",
    "name": "EBANX",
    "kind": "bank",
    "logo": "/logos/banks/21018182.svg",
    "aliases": []
  },
  {
    "id": "30680829",
    "name": "Nu Financeira",
    "kind": "bank",
    "logo": "/logos/banks/30680829.svg",
    "aliases": []
  },
  {
    "id": "17184037",
    "name": "Mercantil",
    "kind": "bank",
    "logo": "/logos/banks/17184037.svg",
    "aliases": []
  },
  {
    "id": "13884775",
    "name": "MagaluPay",
    "kind": "bank",
    "logo": "/logos/banks/13884775.svg",
    "aliases": []
  },
  {
    "id": "34088029",
    "name": "Listo",
    "kind": "bank",
    "logo": "/logos/banks/34088029.svg",
    "aliases": []
  },
  {
    "id": "15111975",
    "name": "iugu",
    "kind": "bank",
    "logo": "/logos/banks/15111975.svg",
    "aliases": []
  },
  {
    "id": "37241230",
    "name": "SumUp",
    "kind": "bank",
    "logo": "/logos/banks/37241230.svg",
    "aliases": []
  },
  {
    "id": "37715993",
    "name": "Accredito",
    "kind": "bank",
    "logo": "/logos/banks/37715993.svg",
    "aliases": []
  },
  {
    "id": "01858774",
    "name": "BV",
    "kind": "bank",
    "logo": "/logos/banks/01858774.svg",
    "aliases": [
      "bv financeira"
    ]
  },
  {
    "id": "11285104",
    "name": "Neon Financeira",
    "kind": "bank",
    "logo": "/logos/banks/11285104.svg",
    "aliases": []
  },
  {
    "id": "39664698",
    "name": "CredSystem",
    "kind": "bank",
    "logo": "/logos/banks/39664698.svg",
    "aliases": []
  },
  {
    "id": "19540550",
    "name": "Asaas",
    "kind": "bank",
    "logo": "/logos/banks/19540550.svg",
    "aliases": []
  },
  {
    "id": "07138049",
    "name": "PicPay Invest",
    "kind": "bank",
    "logo": "/logos/banks/07138049.svg",
    "aliases": []
  },
  {
    "id": "10371492",
    "name": "Yamaha",
    "kind": "bank",
    "logo": "/logos/banks/10371492.svg",
    "aliases": []
  },
  {
    "id": "33042953",
    "name": "Citibank",
    "kind": "bank",
    "logo": "/logos/banks/33042953.svg",
    "aliases": []
  },
  {
    "id": "60394079",
    "name": "ItaúBank",
    "kind": "bank",
    "logo": "/logos/banks/60394079.svg",
    "aliases": []
  },
  {
    "id": "37229413",
    "name": "Efí Financeira",
    "kind": "bank",
    "logo": "/logos/banks/37229413.svg",
    "aliases": []
  },
  {
    "id": "13935893",
    "name": "Celcoin",
    "kind": "bank",
    "logo": "/logos/banks/13935893.svg",
    "aliases": []
  },
  {
    "id": "03816413",
    "name": "PagueVeloz",
    "kind": "bank",
    "logo": "/logos/banks/03816413.svg",
    "aliases": []
  },
  {
    "id": "37679449",
    "name": "Mercado Crédito",
    "kind": "bank",
    "logo": "/logos/banks/37679449.svg",
    "aliases": []
  },
  {
    "id": "00954288",
    "name": "FGC",
    "kind": "bank",
    "logo": "/logos/banks/00954288.svg",
    "aliases": []
  },
  {
    "id": "18189547",
    "name": "InfinitePay",
    "kind": "bank",
    "logo": "/logos/banks/18189547.svg",
    "aliases": []
  },
  {
    "id": "28811341",
    "name": "StoneX",
    "kind": "bank",
    "logo": "/logos/banks/28811341.svg",
    "aliases": []
  },
  {
    "id": "02682287",
    "name": "Pan Financeira",
    "kind": "bank",
    "logo": "/logos/banks/02682287.svg",
    "aliases": []
  },
  {
    "id": "33040601",
    "name": "Mercantil Financeira",
    "kind": "bank",
    "logo": "/logos/banks/33040601.svg",
    "aliases": []
  },
  {
    "id": "11351086",
    "name": "Mercado Bitcoin",
    "kind": "bank",
    "logo": "/logos/banks/11351086.svg",
    "aliases": []
  },
  {
    "id": "20308187",
    "name": "Avancard",
    "kind": "bank",
    "logo": "/logos/banks/20308187.svg",
    "aliases": []
  },
  {
    "id": "27084098",
    "name": "Transfeera",
    "kind": "bank",
    "logo": "/logos/banks/27084098.svg",
    "aliases": []
  },
  {
    "id": "48703388",
    "name": "ASA",
    "kind": "bank",
    "logo": "/logos/banks/48703388.svg",
    "aliases": []
  },
  {
    "id": "19468242",
    "name": "iFood Pago",
    "kind": "bank",
    "logo": "/logos/banks/19468242.svg",
    "aliases": []
  },
  {
    "id": "31880826",
    "name": "Guanabara",
    "kind": "bank",
    "logo": "/logos/banks/31880826.svg",
    "aliases": []
  },
  {
    "id": "51342763",
    "name": "Revolut",
    "kind": "bank",
    "logo": "/logos/banks/51342763.svg",
    "aliases": []
  },
  {
    "id": "61348538",
    "name": "C6 Consignado",
    "kind": "bank",
    "logo": "/logos/banks/61348538.svg",
    "aliases": []
  },
  {
    "id": "68900810",
    "name": "Rendimento",
    "kind": "bank",
    "logo": "/logos/banks/68900810.svg",
    "aliases": []
  },
  {
    "id": "17351180",
    "name": "Tribanco",
    "kind": "bank",
    "logo": "/logos/banks/17351180.svg",
    "aliases": []
  },
  {
    "id": "62144175",
    "name": "Pine",
    "kind": "bank",
    "logo": "/logos/banks/62144175.svg",
    "aliases": []
  },
  {
    "id": "92874270",
    "name": "Digimais",
    "kind": "bank",
    "logo": "/logos/banks/92874270.svg",
    "aliases": []
  },
  {
    "id": "48632754",
    "name": "Celcoin Financeira",
    "kind": "bank",
    "logo": "/logos/banks/48632754.svg",
    "aliases": []
  },
  {
    "id": "53505601",
    "name": "Stone Financeira",
    "kind": "bank",
    "logo": "/logos/banks/53505601.svg",
    "aliases": []
  },
  {
    "id": "30723871",
    "name": "Casas Bahia Pay",
    "kind": "bank",
    "logo": "/logos/banks/30723871.svg",
    "aliases": []
  },
  {
    "id": "10440482",
    "name": "Getnet",
    "kind": "bank",
    "logo": "/logos/banks/10440482.svg",
    "aliases": []
  },
  {
    "id": "62232889",
    "name": "Daycoval",
    "kind": "bank",
    "logo": "/logos/banks/62232889.svg",
    "aliases": []
  },
  {
    "id": "00517645",
    "name": "Banco Ribeirão Preto",
    "kind": "bank",
    "logo": "/logos/banks/00517645.svg",
    "aliases": []
  },
  {
    "id": "00795423",
    "name": "Semear",
    "kind": "bank",
    "logo": "/logos/banks/00795423.svg",
    "aliases": []
  },
  {
    "id": "01522368",
    "name": "BNP Paribas",
    "kind": "bank",
    "logo": "/logos/banks/01522368.svg",
    "aliases": []
  },
  {
    "id": "24313102",
    "name": "99Pay",
    "kind": "bank",
    "logo": "/logos/banks/24313102.svg",
    "aliases": []
  },
  {
    "id": "53908413",
    "name": "Kiwify",
    "kind": "bank",
    "logo": "/logos/banks/53908413.svg",
    "aliases": []
  },
  {
    "id": "31680151",
    "name": "Swap",
    "kind": "bank",
    "logo": "/logos/banks/31680151.svg",
    "aliases": []
  },
  {
    "id": "61021673",
    "name": "MagaluPay Financeira",
    "kind": "bank",
    "logo": "/logos/banks/61021673.svg",
    "aliases": []
  },
  {
    "id": "25021356",
    "name": "dLocal",
    "kind": "bank",
    "logo": "/logos/banks/25021356.svg",
    "aliases": []
  },
  {
    "id": "11275560",
    "name": "RecargaPay",
    "kind": "bank",
    "logo": "/logos/banks/11275560.svg",
    "aliases": [
      "recarga pay"
    ]
  }
];

export const cardBrands = brandCatalog.filter((item) => item.kind === "card");
export const bankBrands = brandCatalog.filter((item) => item.kind === "bank");

export function normalizeBrand(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function findBrand(value?: string | null) {
  if (!value) return null;
  const needle = normalizeBrand(value);
  if (!needle) return null;

  return brandCatalog.find((item) => {
    if (normalizeBrand(item.name) === needle) return true;
    return item.aliases.some((alias) => normalizeBrand(alias) === needle);
  }) ?? null;
}

export function brandsFor(kind: "institution" | "issuer" | "creditor") {
  if (kind === "issuer") return [...cardBrands, ...bankBrands];
  return bankBrands;
}
