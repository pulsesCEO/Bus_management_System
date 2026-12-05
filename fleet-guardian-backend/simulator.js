// fleet-guardian-backend/simulator.js
const simulateDynamicBus = async () => {
  const busId = "MH-01-AB-1234";
  
  // 1. Fetch the route and its stops from your backend
  // (Change 'route-id-here' to an actual ID from your database)
  try {
    const response = await fetch('http://localhost:5000/api/routes'); 
    const routes = await response.json();
    
    if (!routes || routes.length === 0) {
      console.log("No routes found in DB. Please create a route first.");
      return;
    } 

    // Pick the first route for this simulation
    const route = routes[0]; 
    const stops = route.stops; 

    if (!stops || stops.length < 2) {
      console.log("Need at least 2 stops to simulate a route.");
      return;
    }

    console.log(`🚌 Starting dynamic simulation for Route: ${route.name}`);
    console.log(`📍 Stops: ${stops.map(s => s.name).join(' -> ')}`);

    let currentStopIndex = 0;
    let lat = stops[0].lat;
    let lng = stops[0].lng;

    setInterval(async () => {
      const targetStop = stops[currentStopIndex + 1];

      if (!targetStop) {
        // Reached the end, loop back to start
        currentStopIndex = 0;
        console.log("🏁 Reached terminal. Restarting route.");
        return;
      }

      // Calculate step to move towards the next stop
      const latStep = (targetStop.lat - lat) * 0.1; // Move 10% closer every tick
      const lngStep = (targetStop.lng - lng) * 0.1;

      lat += latStep;
      lng += lngStep;

      // If we are very close to the stop, move to the next one
      if (Math.abs(lat - targetStop.lat) < 0.001 && Math.abs(lng - targetStop.lng) < 0.001) {
        console.log(`✅ Arrived at ${targetStop.name}`);
        currentStopIndex++;
      }

      // Send the data to your backend
      const data = {
        busId: busId,
        lat: lat,
        lng: lng,
        speed: Math.floor(Math.random() * 30) + 20,
        status: 'on-route'
      };

      try {
        await fetch('http://localhost:5000/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
      } catch (error) {
        console.error("Simulator Error:", error.message);
      }
    }, 3000); // Send data every 3 seconds

  } catch (error) {
    console.error("Failed to load routes:", error);
  }
};

simulateDynamicBus();