import React, { useState, useEffect , } from 'react';
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Polyline, Marker } from "react-leaflet";
import { Button, Modal, Box, Typography } from "@mui/material";
import axios from "axios";
import "./MapView.css"
import Fab from '@mui/material/Fab';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

import { useNavigate } from "react-router-dom";


import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix marker icon issue
delete L.Icon.Default.prototype._getIconUrl;

// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
//   iconUrl: require("leaflet/dist/images/marker-icon.png"),
//   shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
// });
const startIcon = new L.Icon({
  iconUrl: "https://img.icons8.com/?size=100&id=21613&format=png&color=40C057",
  iconSize: [32, 32],
});

const endIcon = new L.Icon({
  iconUrl: "https://img.icons8.com/?size=100&id=13800&format=png&color=000000",
  iconSize: [32, 32],
});

const MapVehicleView = () => {

  const [route, setRoute] = useState([]);
  const [smalldata, setSmalldata] = useState(null);
  const [open, setOpen] = React.useState(false);
  const [vehicleInfo, setVehicleInfo] = useState();
  const [startAddress, setStartAddress] = useState("");
  const [endAddress, setEndAddress] = useState("");
const [fullData, setFullData] = useState([]);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
const navigate = useNavigate();

  useEffect(() => {
    fetchData();

  }, []);

  const fetchData = async () => {
    try {
      console.log("🚀 Calling API...");

      // const res = await axios.get("http://localhost:3005/get_link", {192.168.1.168
      const res = await axios.get("http://192.168.1.168:3005/get_link", {
        params: { link: "eXo4xzZENyrHmZiekDXe" },
      });

      console.log("✅ Full API Response:", res);
      console.log("📦 Response Data:", res.data);
      console.log("📍 GPS Data:", res.data?.gpsData);
      console.log("🚗 Vehicle Data:", res.data?.vehicleData);
      console.log("📊 Small Data:", res.data?.smallData);

      const gpsData = res.data?.gpsData || [];
      const vechiclevalues = res.data?.smallData || [];
      const vehicleInformations = res.data?.vehicleData || [];


      console.log("📍 GPS Length:", gpsData.length);
      console.log("📍 GPS Length:", vechiclevalues);
      console.log("📍 GPS Length:", vehicleInformations);


      setSmalldata(vechiclevalues);
      setVehicleInfo(vehicleInformations);


      // const coords = gpsData.map((item, index) => {
      //   console.log(`➡️ Point ${index}:`, item.latitude, item.longitude);

      //   return [item.latitude, item.longitude];
      // });

      const fullData = gpsData
  .filter(item => item.latitude && item.longitude)
  .map((item, index) => ({
    lat: item.latitude,
    lng: item.longitude,
    speed: item.speed,
    timestamp: item.timestamp,
  }));

// map only needs lat lng
const coords = fullData.map(point => [point.lat, point.lng]);

console.log("ajay fullData",fullData);
console.log("ajay cors",coords);

      if (coords.length > 0) {
        const start = coords[0];
        const end = coords[coords.length - 1];

        console.log("🟢 Start coords:", start);
        console.log("🔴 End coords:", end);

        // 🔥 Fetch addresses
        const startAddr = await getAddress(start[0], start[1]);
        const endAddr = await getAddress(end[0], end[1]);

        console.log("📍 Start Address:", startAddr);
        console.log("📍 End Address:", endAddr);

        setStartAddress(startAddr);
        setEndAddress(endAddr);
      }

      console.log("🗺️ Converted Route:", coords);

      setRoute(coords);
      setFullData(fullData);

    } catch (err) {
      console.error("❌ API Error:", err);
    }
  };

  const getAddress = async (lat, lng) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse`,
        {
          params: {
            lat,
            lon: lng,
            format: "json",
          },
        }
      );

      return res.data.display_name;
    } catch (err) {
      console.error("❌ Address fetch error:", err);
      return "Address not found";
    }
  };


  const start = route.length > 0 ? route[0] : null;
  const end = route.length > 0 ? route[route.length - 1] : null;




  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 300,
    bgcolor: 'background.paper',
    border: '2px solid #ffffff',
    boxShadow: 24,
    p: 4,
  };

  return (
    <>

      <div style={{ height: "800px", width: "100%" }}>

<div className='top_section'>
        <div className='dis_duration' >
          <h4 style={{ margin: '0px', }}>Vehicle Details</h4>
          <p>Distance: {smalldata?.distance || 0}km</p>
          <p>Duration: {smalldata?.duration || 0} hrs</p>
        </div>







        <div  className='vech_detail_button'>
          <Button onClick={handleOpen} style={{ color: 'black' }}>Show Vehicle Details</Button>
          <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            className='modal_info'
          >
            <Box sx={style}>
              <Typography id="modal-modal-title" variant="h6" component="h2">
                <b>Overview</b>
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>


                {/* {vehicleInfo.length > 0 ? ( */}
                {vehicleInfo ? (
                  vehicleInfo.map((item, index) => (
                    <div key={index} style={{ marginBottom: "10px" }}>
                      <div >
                        <p className='popup_content'>Driver Name: {item.driverName}</p>
                        <p className='popup_content'>Mobile: {item.driverMobileNo}</p>
                      </div>
                      <hr />
                      <div>
                        <p className='popup_content'>Vehicle model: {item.vehicleName}</p>
                        <p className='popup_content'>Fuel: {item.fueltype}</p>
                        <p className='popup_content'>Distance: {smalldata?.distance || 0}km</p>
                        <p className='popup_content'>Duration: {smalldata?.duration || 0} hrs</p>
                        <hr />

                        <p><b>Start:</b> {startAddress}</p>
                        <p><b>End:</b> {endAddress}</p>
                      </div>

                    </div>
                  ))
                ) : (
                  <p>No vehicle data</p>
                )}


              </Typography>
            </Box>
          </Modal>
        </div>
</div>

  <MapContainer
          center={start || [13.03, 80.24]}
          zoom={13}
          zoomControl={false}   // 🔥 this removes + and -
          style={{ height: "100%", width: "100%" }}
          className='map_cont'
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {/* 🔥 Draw full route */}
          {route.length > 0 && <Polyline positions={route} />}

          {/* 🔥 Start Marker */}
          {start && <Marker position={start} icon={startIcon} />}

          {/* 🔥 End Marker */}
          {end && <Marker position={end} icon={endIcon} />}
        </MapContainer>

        


        <div  className='player_button' onClick={()=>{navigate("/MapPlayer", {
  state: {
    start,
    end,
    route,
        fullData 

  }
});}
      
      
      
      }>

          <Box sx={{ '& > :not(style)': { m: 1 } }}>
            <Fab variant="extended">
              <PlayArrowIcon sx={{ mr: 1 }} />
              Play Map
            </Fab>
          </Box>
        </div>



      </div>
    </>

  )
}

export default MapVehicleView