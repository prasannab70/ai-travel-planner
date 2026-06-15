// Transport cost calculation utility
// Frontend calculates raw costs, Claude decides recommendations

export const calcCosts = (km, pax) => {
  const fp = 100; // fuel price per liter INR
  return {
    car: {
      selfDrive: { fuel: Math.round(km / 15 * fp), toll: Math.round(km * 1.5), total: Math.round(km / 15 * fp) + Math.round(km * 1.5) },
      taxi: { total: Math.round(km * 13), perPerson: Math.round(km * 13 / pax) },
      hours: Math.round(km / 60 * 10) / 10
    },
    bike: {
      own: { total: Math.round(km / 40 * fp) },
      rental: { total: Math.round(km / 40 * fp) + 800 },
      hours: Math.round(km / 50 * 10) / 10
    },
    train: {
      sl: { perPerson: Math.round(km * 1.2), total: Math.round(km * 1.2) * pax },
      threeA: { perPerson: Math.round(km * 2.5), total: Math.round(km * 2.5) * pax },
      twoA: { perPerson: Math.round(km * 3.8), total: Math.round(km * 3.8) * pax },
      oneA: { perPerson: Math.round(km * 5.5), total: Math.round(km * 5.5) * pax },
      hours: Math.round(km / 80 * 10) / 10
    },
    bus: {
      state: { perPerson: Math.round(km * 0.8), total: Math.round(km * 0.8) * pax },
      pvtNonAC: { perPerson: Math.round(km * 1.2), total: Math.round(km * 1.2) * pax },
      pvtACSeater: { perPerson: Math.round(km * 1.5), total: Math.round(km * 1.5) * pax },
      pvtACSleeper: { perPerson: Math.round(km * 1.8), total: Math.round(km * 1.8) * pax },
      hours: Math.round(km / 55 * 10) / 10
    },
    flight: {
      economy: { perPerson: km < 500 ? Math.round(km * 6) : Math.round(km * 4), total: km < 500 ? Math.round(km * 6) * pax : Math.round(km * 4) * pax },
      hours: 2.5
    }
  };
};

// Get booking URLs for each mode
export const getBookingUrls = (fromCity, toCity) => {
  const from = encodeURIComponent(fromCity);
  const to = encodeURIComponent(toCity);
  return {
    train: {
      irctc: 'https://www.irctc.co.in/nget/train-search',
      confirmtkt: `https://www.confirmtkt.com/train-between-stations?from=${from}&to=${to}`,
      railConnect: 'https://play.google.com/store/apps/details?id=cris.org.in.prs.ima'
    },
    bus: {
      redbus: `https://www.redbus.in/bus-tickets/${fromCity.toLowerCase().replace(/\s+/g, '-')}-to-${toCity.toLowerCase().replace(/\s+/g, '-')}`,
      abhibus: 'https://www.abhibus.com'
    },
    car: {
      ola: 'https://www.olacabs.com/intercity',
      uber: 'https://www.uber.com/in/en/ride/intercity/',
      mmtCab: 'https://www.makemytrip.com/cab/'
    },
    bike: {
      royalEnfield: 'https://www.royalenfield.com/in/en/ride/self-drive/',
      drivezy: 'https://drivezy.com',
      searchRentals: `https://www.google.com/search?q=bike+rental+${from}`
    },
    flight: {
      makemytrip: 'https://www.makemytrip.com/flights/',
      goibibo: 'https://www.goibibo.com/flights/',
      skyscanner: 'https://www.skyscanner.co.in',
      cleartrip: 'https://www.cleartrip.com/flights/',
      indigo: 'https://www.goindigo.in',
      airIndia: 'https://www.airindia.com'
    }
  };
};

// Mode display config
export const MODE_CONFIG = {
  car: { icon: '🚗', label: 'Car', comfort: '★★★★' },
  bike: { icon: '🏍️', label: 'Bike', comfort: '★★★' },
  train: { icon: '🚂', label: 'Train', comfort: '★★★★' },
  bus: { icon: '🚌', label: 'Bus', comfort: '★★' },
  flight: { icon: '✈️', label: 'Flight', comfort: '★★★★★' }
};
