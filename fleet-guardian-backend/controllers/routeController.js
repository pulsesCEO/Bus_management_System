// controllers/routeController.js
const Route = require('../models/Route');
const Stop = require('../models/Stop');

// 1. GET ALL ROUTES (Used by router.get('/'))
const getRoutes = async (req, res) => {
  try {
    const routes = await Route.findAll({
      include: [{ model: Stop, as: 'stops' }]
    });
    res.status(200).json(routes);
  } catch (error) {
    console.error("Error fetching routes:", error);
    res.status(500).json({ error: 'Failed to fetch routes' });
  }
};

// 2. CREATE A NEW ROUTE (Used by router.post('/'))
const createRoute = async (req, res) => {
  try {
    const { 
      id, 
      name, 
      start_location, 
      end_location, 
      distance_km, 
      status, 
      stops 
    } = req.body;

    // Create the Route
    const newRoute = await Route.create({
      id,
      name,
      startLocation: start_location, 
      endLocation: end_location,
      distanceKm: distance_km,
      status: status || 'Active'
    });

    // Save the Stops if they exist
    if (stops && stops.length > 0) {
      const stopsWithRouteId = stops.map(stop => ({
        ...stop,
        routeId: newRoute.id 
      }));
      await Stop.bulkCreate(stopsWithRouteId);
    }

    // Fetch the final route to return it
    const result = await Route.findByPk(newRoute.id, {
      include: [{ model: Stop, as: 'stops' }]
    });

    res.status(201).json(result);
  } catch (error) {
    console.error("❌ ERROR CREATING ROUTE:", error); 
    res.status(500).json({ error: 'Failed to create route', details: error.message });
  }
};

// controllers/routeController.js

const addStopToRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const stopData = req.body;
    
    const newStop = await Stop.create({
      id: stopData.id,
      routeId: routeId,
      order: stopData.order,
      name: stopData.name,
      landmark: stopData.landmark,
      pickupTime: stopData.pickupTime,
      geofenceMeters: stopData.geofenceMeters,
      studentCount: stopData.studentCount,
      isTerminal: stopData.isTerminal || false,
      lat: stopData.lat,
      lng: stopData.lng
    });
    
    res.status(201).json(newStop);
  } catch (error) {
    console.error("❌ Error adding stop to DB:", error); 
    res.status(500).json({ error: 'Failed to add stop', details: error.message });
  }
};

// Export all functions at the end
module.exports = {
  getRoutes,
  createRoute,
  addStopToRoute
};