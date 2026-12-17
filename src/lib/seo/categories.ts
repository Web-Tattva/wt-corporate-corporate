/**
 * Business category -> schema.org type used in the LocalBusiness JSON-LD.
 *
 * `business.category` in content/site.json must be one of these keys.
 * Most values are schema.org LocalBusiness subtypes. The corporate/industrial group maps to
 * "Corporation" (an Organization): plants and head offices are not walk-in shops.
 * To override for one site, set `business.schemaType` in site.json.
 * Reference: https://schema.org/LocalBusiness ("More specific Types").
 */
export const CATEGORY_SCHEMA_TYPES = {
  general: "LocalBusiness",
  other: "LocalBusiness",

  // Health
  clinic: "MedicalClinic",
  dentist: "Dentist",
  doctor: "Physician",
  hospital: "Hospital",
  optician: "Optician",
  pharmacy: "Pharmacy",
  physiotherapy: "Physiotherapy",
  veterinary: "VeterinaryCare",

  // Food and hospitality
  bakery: "Bakery",
  bar: "BarOrPub",
  cafe: "CafeOrCoffeeShop",
  hotel: "Hotel",
  restaurant: "Restaurant",

  // Beauty and fitness
  gym: "ExerciseGym",
  "nail-salon": "NailSalon",
  salon: "BeautySalon",
  spa: "DaySpa",
  tattoo: "TattooParlor",
  yoga: "SportsActivityLocation",

  // Professional services
  accountant: "AccountingService",
  consultant: "ProfessionalService",
  "event-planner": "ProfessionalService",
  financial: "FinancialService",
  insurance: "InsuranceAgency",
  "it-services": "ProfessionalService",
  lawyer: "Attorney",
  "marketing-agency": "ProfessionalService",
  photographer: "ProfessionalService",
  "real-estate": "RealEstateAgent",
  "travel-agency": "TravelAgency",

  // Home services
  cleaning: "HomeAndConstructionBusiness",
  contractor: "GeneralContractor",
  electrician: "Electrician",
  hvac: "HVACBusiness",
  "interior-design": "HomeAndConstructionBusiness",
  locksmith: "Locksmith",
  moving: "MovingCompany",
  painter: "HousePainter",
  "pest-control": "HomeAndConstructionBusiness",
  plumber: "Plumber",
  roofing: "RoofingContractor",

  // Automotive
  "auto-repair": "AutoRepair",
  "car-dealer": "AutoDealer",
  "car-wash": "AutoWash",

  // Retail
  "clothing-store": "ClothingStore",
  "electronics-store": "ElectronicsStore",
  florist: "Florist",
  "furniture-store": "FurnitureStore",
  grocery: "GroceryStore",
  "hardware-store": "HardwareStore",
  "jewelry-store": "JewelryStore",
  "pet-store": "PetStore",
  store: "Store",

  // Education and care
  childcare: "ChildCare",
  coaching: ["LocalBusiness", "EducationalOrganization"],
  school: ["LocalBusiness", "EducationalOrganization"],

  // Other local services
  laundry: "DryCleaningOrLaundry",

  // Corporate, industrial and B2B (organisation types, not local shops)
  manufacturer: "Corporation",
  "industrial-supplier": "Corporation",
  "b2b-supplier": "Corporation",
  logistics: "Corporation",
  "software-company": "Corporation",
  "energy-company": "Corporation",
  "construction-company": "GeneralContractor",
  warehousing: "Corporation",
} as const satisfies Record<string, string | readonly string[]>;

export type BusinessCategory = keyof typeof CATEGORY_SCHEMA_TYPES;

export const BUSINESS_CATEGORIES = Object.keys(CATEGORY_SCHEMA_TYPES) as [
  BusinessCategory,
  ...BusinessCategory[],
];
