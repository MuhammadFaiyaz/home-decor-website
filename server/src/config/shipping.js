// The only place that decides courier prices. All amounts are in paisa.
export const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cumilla", "Cox's Bazar", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj",
  "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore",
  "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali",
  "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira",
  "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
];

export const COURIER_FEE = {
  insideDhaka: 8000, // ৳80
  outsideDhaka: 13000, // ৳130
};

// Set a paisa amount to give free delivery above it. null = no free delivery.
export const FREE_DELIVERY_OVER = null;

export const courierFeeFor = (district, subtotal) => {
  if (FREE_DELIVERY_OVER !== null && subtotal >= FREE_DELIVERY_OVER) return 0;
  return district === "Dhaka" ? COURIER_FEE.insideDhaka : COURIER_FEE.outsideDhaka;
};