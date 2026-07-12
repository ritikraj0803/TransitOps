import useApi from './useApi';

/**
 * useFleetData — Convenience hook that fetches vehicles + drivers in parallel
 * and returns filtered subsets used by Trip creation and Dashboard dropdowns.
 *
 * Returns:
 *  - vehicles:             all vehicles
 *  - drivers:              all drivers
 *  - availableVehicles:    vehicles with status === 'Available'
 *  - availableDrivers:     drivers who are Available AND have a non-expired license
 *  - loadingVehicles
 *  - loadingDrivers
 *  - errorVehicles
 *  - errorDrivers
 *  - refreshVehicles()
 *  - refreshDrivers()
 *  - refreshAll()          — calls both refreshes
 *
 * Usage:
 *   const { availableVehicles, availableDrivers, refreshAll } = useFleetData();
 */
const useFleetData = () => {
  const {
    data: vehicles,
    loading: loadingVehicles,
    error: errorVehicles,
    refresh: refreshVehicles,
  } = useApi('/vehicles');

  const {
    data: drivers,
    loading: loadingDrivers,
    error: errorDrivers,
    refresh: refreshDrivers,
  } = useApi('/drivers');

  const today = new Date().toISOString().split('T')[0];

  const availableVehicles = (vehicles || []).filter(
    (v) => v.status === 'Available'
  );

  const availableDrivers = (drivers || []).filter(
    (d) => d.status === 'Available' && d.license_expiry_date >= today
  );

  const refreshAll = () => {
    refreshVehicles();
    refreshDrivers();
  };

  return {
    vehicles:         vehicles || [],
    drivers:          drivers  || [],
    availableVehicles,
    availableDrivers,
    loadingVehicles,
    loadingDrivers,
    errorVehicles,
    errorDrivers,
    refreshVehicles,
    refreshDrivers,
    refreshAll,
  };
};

export default useFleetData;
