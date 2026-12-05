const Vehicle = require('../models/Vehicle');
const Trip = require('../models/Trip');
const Fee = require('../models/Fee');
const Attendance = require('../models/Attendance');

exports.getReportSummary = async (req, res) => {
  try {
    const { busId } = req.query;

    let vehicles = [];
    let trips = [];

    // 1. If a specific bus is selected
    if (busId && busId !== 'all') {
      // Get the specific vehicle
      vehicles = await Vehicle.findAll({ where: { id: busId } });
      
      if (vehicles.length > 0) {
        // Get the registration number of this vehicle (e.g., 'KA-01-SB-4060')
        const regNo = vehicles[0].regNo; 
        
        // Filter trips using the column name we saw in your error log
        trips = await Trip.findAll({ where: { vehicleRegNo: regNo } });
      }
    } else {
      // 2. If 'all' is selected, get everything
      vehicles = await Vehicle.findAll();
      trips = await Trip.findAll();
    }

    const fees = await Fee.findAll(); 
    const attendance = await Attendance.findAll();

    // --- CALCULATIONS ---

    const totalBilled = fees.reduce((sum, f) => sum + f.amountInr, 0);
    const totalCollected = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amountInr, 0);
    const feeCollectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    const totalTrips = trips.length;
    const delayedTrips = trips.filter(t => t.status === 'DELAYED').length;
    const punctualityRate = totalTrips > 0 ? Math.round(((totalTrips - delayedTrips) / totalTrips) * 100) : 100;

    const totalVehicles = vehicles.length;
    const compliantVehicles = vehicles.filter(v => 
      v.insurance_status === 'valid' && 
      v.fitness_status === 'valid' && 
      v.permit_status === 'valid'
    ).length;
    const complianceRate = totalVehicles > 0 ? Math.round((compliantVehicles / totalVehicles) * 100) : 100;

    const totalLogs = attendance.length;
    const boardedLogs = attendance.filter(a => a.status === 'Boarded').length;
    const attendanceRate = totalLogs > 0 ? Math.round((boardedLogs / totalLogs) * 100) : 0;

    res.json({
      feeCollectionRate,
      punctualityRate,
      complianceRate,
      attendanceRate,
      totalVehicles,
      totalTrips,
      totalBilled,
      totalCollected
    });

  } catch (error) {
    console.error("REPORT ERROR:", error);
    res.status(500).json({ error: error.message });
  }
};