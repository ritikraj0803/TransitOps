const { query, get } = require('../config/db');

exports.getAnalytics = async (req, res) => {
  try {
    // 1. Fleet Utilization
    // (Vehicles On Trip) / (Total Vehicles - Retired Vehicles) * 100
    const utilizationData = await get(`
      SELECT 
        COUNT(CASE WHEN status = 'On Trip' THEN 1 END) as on_trip,
        COUNT(CASE WHEN status != 'Retired' THEN 1 END) as active_total,
        COUNT(*) as total
      FROM vehicles
    `);
    
    const onTripCount = utilizationData.on_trip || 0;
    const activeTotalCount = utilizationData.active_total || 1; // prevent div by zero
    const utilizationRate = Math.round((onTripCount / activeTotalCount) * 100);

    // 2. Vehicle-specific Metrics (Fuel Efficiency, Costs, ROI)
    // We fetch all vehicles and aggregate their stats
    const vehiclesList = await query('SELECT id, registration_number, model, acquisition_cost, status, type FROM vehicles');
    
    const vehicleMetrics = [];

    for (const vehicle of vehiclesList) {
      // Get Fuel details
      const fuelStats = await get('SELECT SUM(liters) as total_liters, SUM(cost) as total_cost FROM fuel_logs WHERE vehicle_id = ?', [vehicle.id]);
      const fuelLiters = fuelStats.total_liters || 0;
      const fuelCost = fuelStats.total_cost || 0;

      // Get Maintenance details
      const maintStats = await get('SELECT SUM(cost) as total_cost FROM maintenance_logs WHERE vehicle_id = ?', [vehicle.id]);
      const maintenanceCost = maintStats.total_cost || 0;

      // Get General Expenses details
      const expStats = await get('SELECT SUM(cost) as total_cost FROM expenses WHERE vehicle_id = ?', [vehicle.id]);
      const otherExpensesCost = expStats.total_cost || 0;

      // Get Completed Trips details (distance & revenue)
      const tripStats = await get(`
        SELECT SUM(planned_distance) as total_distance, SUM(revenue) as total_revenue
        FROM trips
        WHERE vehicle_id = ? AND status = 'Completed'
      `, [vehicle.id]);
      const totalDistance = tripStats.total_distance || 0;
      const totalRevenue = tripStats.total_revenue || 0;

      // Fuel Efficiency = Distance / Fuel (liters)
      const fuelEfficiency = fuelLiters > 0 ? parseFloat((totalDistance / fuelLiters).toFixed(2)) : 0;

      // Operational Cost = Fuel + Maintenance + General Expenses
      const totalOperationalCost = fuelCost + maintenanceCost + otherExpensesCost;

      // ROI = (Revenue - (Maintenance + Fuel + Expenses)) / Acquisition Cost
      const netProfit = totalRevenue - totalOperationalCost;
      const roi = vehicle.acquisition_cost > 0 ? parseFloat((netProfit / vehicle.acquisition_cost).toFixed(4)) : 0;

      vehicleMetrics.push({
        id: vehicle.id,
        registration_number: vehicle.registration_number,
        model: vehicle.model,
        type: vehicle.type,
        status: vehicle.status,
        acquisition_cost: vehicle.acquisition_cost,
        fuel_liters: fuelLiters,
        fuel_cost: fuelCost,
        maintenance_cost: maintenanceCost,
        other_expenses_cost: otherExpensesCost,
        total_operational_cost: totalOperationalCost,
        total_distance: totalDistance,
        total_revenue: totalRevenue,
        fuel_efficiency_km_l: fuelEfficiency,
        roi_rate: roi,
        roi_percentage: parseFloat((roi * 100).toFixed(2))
      });
    }

    // 3. Overall Fleet Totals (for summary cards)
    const overallStats = {
      utilization_rate: utilizationRate,
      on_trip_count: onTripCount,
      active_total_count: activeTotalCount,
      total_vehicles: utilizationData.total,
      total_maintenance_cost: vehicleMetrics.reduce((sum, v) => sum + v.maintenance_cost, 0),
      total_fuel_cost: vehicleMetrics.reduce((sum, v) => sum + v.fuel_cost, 0),
      total_other_cost: vehicleMetrics.reduce((sum, v) => sum + v.other_expenses_cost, 0),
      total_revenue: vehicleMetrics.reduce((sum, v) => sum + v.total_revenue, 0)
    };

    res.json({
      overall: overallStats,
      vehicles: vehicleMetrics
    });
  } catch (error) {
    console.error('Error generating analytics report:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
