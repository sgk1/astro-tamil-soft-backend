const axios = require('axios');

async function getLatLon(location) {
  const res = await axios.get(
    `https://api.opencagedata.com/geocode/v1/json?q=${location}&key=${process.env.OPENCAGE_KEY}`
  );

  if (!res.data.results.length) {
  throw new Error("Invalid location");
}

return res.data.results[0].geometry;
}

// TEMPORARY TEST VERSION (no astrology API)
// async function getChart(dob, time, location) {
//   const { lat, lng } = await getLatLon(location);

//   return {
//     ascendant: `Lat: ${lat}`,
//     moonSign: `Lng: ${lng}`
//   };
// }


// mock function below to test getChart for openAI API key

// async function getChart(dob, time, location) {
//   return {
//     ascendant: "Aries",
//     moonSign: "Taurus"
//   };
// }


// REAL FUNCTION USING ASTROLOGY API
async function getChart(dob, time, location) {
  try {
    const [year, month, day] = dob.split('-');
    const [hour, min] = time.split(':');

    const { lat, lng } = await getLatLon(location);

    // 1️⃣ Get planets (for Moon)
    const planetsRes = await axios.post(
      "https://json.astrologyapi.com/v1/planets",
      {
        day: Number(day),
        month: Number(month),
        year: Number(year),
        hour: Number(hour),
        min: Number(min),
        lat: lat,
        lon: lng,
        tzone: 5.5
      },
      {
        headers: {
          'x-astrologyapi-key': process.env.ASTRO_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    const moon = planetsRes.data.find(p => p.name === "Moon");

    // Extract all planets
const planets = planetsRes.data.map(p => ({
  name: p.name,
  sign: p.sign,
  house: p.house,
  degree: p.normDegree,
  retro: p.isRetro === "true" || p.isRetro === true
}));

    // 2️⃣ Get ascendant
    const astroRes = await axios.post(
  "https://json.astrologyapi.com/v1/astro_details",
  {
    day: Number(day),
    month: Number(month),
    year: Number(year),
    hour: Number(hour),
    min: Number(min),
    lat: lat,
    lon: lng,
    tzone: 5.5
  },
  {
    headers: {
      'x-astrologyapi-key': process.env.ASTRO_KEY,
      'Content-Type': 'application/json'
    }
  }
);

//adding temporary console log to check astrology API response
console.log("astro_details:", astroRes.data);
console.log("MOON DATA:", moon);

    return {
  ascendant: astroRes.data.ascendant || "Unknown",
  moonSign: moon?.sign || "Unknown",
  nakshatra: moon?.nakshatra || "Unknown",
  planets: planets   // 🔥 ADD THIS
};

  } catch (err) {
    console.error("Astrology API error:", err.response?.data || err.message);

    return {
      ascendant: "Aries",
      moonSign: "Taurus"
    };
  }
}



module.exports = { getChart };