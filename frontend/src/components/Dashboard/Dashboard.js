import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { locationAPI, incidentAPI } from '../../services/api';
import { getCurrentPosition } from '../../services/geolocation';
import {
  subscribeToUpdates,
  subscribeToDeletions,
  unsubscribeFromUpdates,
  unsubscribeFromDeletions
} from '../../services/socket';
import MapComponent from './MapComponent';
import ReportButton from './ReportButton';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [dangerZones, setDangerZones] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user's current location on mount
    getCurrentPosition()
      .then(async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        
        // Update location on server
        try {
          await locationAPI.updateLocation(latitude, longitude);
        } catch (error) {
          console.error('Failed to update location:', error);
        }
        
        setLoading(false);
      })
      .catch((error) => {
        console.error('Geolocation error:', error);
        setLoading(false);
      });

    // Fetch initial danger zones
    fetchDangerZones();

    // Subscribe to WebSocket updates
    subscribeToUpdates((newZone) => {
      setDangerZones((prev) => {
        const existing = prev.find((z) => z.city === newZone.city);
        if (existing) {
          return prev.map((z) =>
            z.city === newZone.city ? newZone : z
          );
        }
        return [...prev, newZone];
      });
    });

    subscribeToDeletions((data) => {
      setDangerZones((prev) =>
        prev.filter((z) => z.city !== data.city)
      );
    });

    return () => {
      unsubscribeFromUpdates();
      unsubscribeFromDeletions();
    };
  }, []);

  const fetchDangerZones = async () => {
    try {
      const response = await incidentAPI.getDangerZones();
      if (response.data.success) {
        setDangerZones(response.data.dangerZones);
      }
    } catch (error) {
      console.error('Failed to fetch danger zones:', error);
    }
  };

  const handleReportSuccess = () => {
    // Refresh danger zones after reporting
    fetchDangerZones();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Armed Incident Alert System</h1>
          <div className="header-actions">
            <span className="user-info">Welcome, {user?.username}</span>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>
      
      <div className="dashboard-content">
        <div className="map-container">
          <MapComponent
            userLocation={userLocation}
            dangerZones={dangerZones}
          />
        </div>
        
        <div className="dashboard-sidebar">
          <ReportButton
            userLocation={userLocation}
            onReportSuccess={handleReportSuccess}
          />
          
          <div className="danger-zones-list">
            <h2>Active Danger Zones</h2>
            {dangerZones.length === 0 ? (
              <p className="no-zones">No active danger zones</p>
            ) : (
              <ul>
                {dangerZones.map((zone) => (
                  <li key={zone.city} className="danger-zone-item">
                    <strong>{zone.city}</strong>
                    <span>{zone.incidentCount} incidents</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
