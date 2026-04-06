

import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Polyline, Marker } from "react-leaflet";
import L from "leaflet";
import idleimage from "../../assets/img/Idle.png";
import { useMap } from "react-leaflet";
import { useLocation } from "react-router-dom";

import "./MapPlayer.css"



// 🔥 Utility function (OUTSIDE component)
const getRotationAngle = (start, end) => {
  if (!start || !end) return 0;

  const lat1 = start[0] * Math.PI / 180;
  const lat2 = end[0] * Math.PI / 180;
  const diffLng = (end[1] - start[1]) * Math.PI / 180;

  const y = Math.sin(diffLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(diffLng);

  const bearing = Math.atan2(y, x) * (180 / Math.PI);

  return (bearing + 360) % 360;
};

const getRotatedIcon = (angle) =>
  L.divIcon({
    html: `
      <div style="transform: rotate(${angle}deg);">
        <img src="${idleimage}"  class="car_icon" />
      </div>
    `,
    className: "",
    iconSize: [40, 40],
  });




const FollowCar = ({ position }) => {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom(), {
        animate: true,
      });
    }
  }, [position, map]);

  return null;
};

const MapTracking = () => {

  const routerLocation = useLocation();
console.log("📦 Full Router State:", routerLocation.state);

const passedStart = routerLocation.state?.start;
const passedEnd = routerLocation.state?.end;
const passedRoute = routerLocation.state?.route;
const passedFullData = routerLocation.state?.fullData;

console.log("📊 Full Data:", passedFullData);
console.log("🟢 Start from previous page:", passedStart);
console.log("🔴 End from previous page:", passedEnd);
console.log("🗺️ Route from previous page:", passedRoute);




  const [route, setRoute] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [fullData, setFullData] = useState([]);
  const intervalRef = useRef(null);

  // 🔥 Start & End (for now static)
  // const start = [13.0300, 80.2400];
  // const end = [13.0800, 80.2700];

  const start = passedStart || [13.03, 80.24];
const end = passedEnd || [13.08, 80.27];

  // 🚀 GET ROAD ROUTE FROM OSRM
  // const getRoute = async () => {
  //   try {
  //     const res = await fetch(
  //       `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`
  //     );

  //     const data = await res.json();

  //     const coords = data.routes[0].geometry.coordinates;

  //     // convert [lng, lat] → [lat, lng]
  //     const formatted = coords.map(([lng, lat]) => [lat, lng]);

  //     setRoute(formatted);

  //   } catch (err) {
  //     console.error("Route fetch error:", err);
  //   }
  // };

  // useEffect(() => {
  //   getRoute();
  // }, []);

//   useEffect(() => {
//   if (passedRoute && passedRoute.length > 0) {
//     console.log("✅ Setting route from navigation");
//     setRoute(passedRoute);
//   } else {
//     console.log("❌ No route received");
//   }
// }, [passedRoute]);


useEffect(() => {
  if (passedRoute && passedRoute.length > 0) {
    setRoute(passedRoute);
  }

  if (passedFullData && passedFullData.length > 0) {
    setFullData(passedFullData);
  }
}, [passedRoute, passedFullData]);

console.log("🗺️ Route length:", route.length);

const currentPosition = route[currentIndex];
const nextPosition = route[currentIndex + 1];

const rotationAngle = nextPosition
  ? getRotationAngle(currentPosition, nextPosition)
  : 0;



  // ▶️ PLAY
  // const handlePlay = () => {
  //   if (playing || route.length === 0) return;
  //   // 🔥 If already at end → restart from beginning
  //   if (currentIndex >= route.length - 1) {
  //     setCurrentIndex(0);
  //   }


  //   setPlaying(true);
  // clearInterval(intervalRef.current); // ✅ always clear before starting

  //   intervalRef.current = setInterval(() => {
  //     setCurrentIndex((prev) => {
  //       if (prev >= route.length - 1) {
  //         clearInterval(intervalRef.current);
  //         setPlaying(false);
  //         // return 1;
  //         return 0;
  //       }
  //       return prev + 1;
  //     });
  //   }, 200 / speed); // 🔥 smooth speed
  // };

  const handlePlay = () => {
  if (route.length === 0) return;

  if (currentIndex >= route.length - 1) {
    setCurrentIndex(0);
  }

  setPlaying(true);
};

  // ⏸ STOP
  const handlePause = () => {
    clearInterval(intervalRef.current);
    setPlaying(false);
  };

  // 🔄 RESET
  const handleReset = () => {
    clearInterval(intervalRef.current);
    setPlaying(false);
    // setCurrentIndex(0);
  };



 useEffect(() => {
  if (!playing || route.length === 0) return;

  clearInterval(intervalRef.current); // ✅ clear old interval

  intervalRef.current = setInterval(() => {
    setCurrentIndex((prev) => {
      if (prev >= route.length - 1) {
        clearInterval(intervalRef.current);
        setPlaying(false);
        return prev;
      }
      return prev + 1;
    });
  }, 200 / speed); // 🔥 reacts to speed change

  return () => clearInterval(intervalRef.current);
}, [playing, speed, route.length]);


const currentData = fullData[currentIndex];

const currentSpeed = currentData?.speed || 0;
const currentTime = currentData?.timestamp || "";

  return (

    <div style={{ background: "white", padding: "20px" }}>


      <div style={{ height: "400px", width: "100%", position: "relative", }}>

            
            <div style={{position:'absolute',top:'20px',left:'20px',background:'white',padding:' 10px',borderRadius:'8px',boxShadow:'0 2px 6px rgba(0,0,0,0.2)',fontSize:'12px',marginBottom:"4px",whiteSpace:'nowrap',zIndex:'1000'}}>
              🚗<b>Speed :  </b>
               {currentSpeed} km/h<br/>
              ⏱<b>Date and time : </b> {currentTime}
            </div>

            


        {/* 🎮 CONTROLS */}

        {/* 🗺️ MAP */}
        <MapContainer
          center={start}
          zoom={14}
          zoomControl={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* ✅ ROAD ROUTE */}
          {route.length > 0 && (


<Polyline
  positions={route.slice(0, currentIndex + 1)}
  pathOptions={{ color: "blue", weight: 5 }}
/>



          )}

          {/* 🟢 START */}
          {/* <Marker position={start} icon={startIcon} /> */}

          {/* 🔴 END */}
          {/* <Marker position={end} icon={endIcon} /> */}

          {/* 🚗 MOVING CAR */}
          {/* {currentPosition && <Marker position={currentPosition} icon={carIcon} />} */}
          {currentPosition && (
            <>
              <FollowCar position={currentPosition} />
              {/* <Marker position={currentPosition} icon={carIcon} */}
              <Marker position={currentPosition} icon={getRotatedIcon(rotationAngle)} />


            
            </>
          )}        </MapContainer>
      </div>
      {/* <div
  style={{
    // position: "absolute",
    // top: "20px",
    // left: "20px",
    zIndex: 1000,
    background: "#fff",
    padding: "10px",
    borderRadius: "10px",
  }}
>
  <button onClick={playing ? handlePause : handlePlay}>
    {playing ? "⏸ Pause" : "▶ Play"}
  </button>

  <button onClick={handleReset}>🔄 Reset</button>

  <br /><br />

  <label>Speed: </label>
  <select onChange={(e) => setSpeed(Number(e.target.value))}>
    <option value={1}>1x</option>
    <option value={2}>2x</option>
    <option value={5}>5x</option>
    <option value={10}>10x</option>
    <option value={20}>20x</option>
  </select>
</div> */}

      <div
        // style={{
        //   // position: "absolute",
        //   // top: "20px",
        //   // left: "20px",
        //   zIndex: 1000,
        //   background: "rgba(255,255,255,0.9)",
        //   padding: "16px",
        //   borderRadius: "16px",
        //   boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
        //   width: "90%",
        //   backdropFilter: "blur(6px)",
        //   fontFamily: "sans-serif",
        // }}
        className="trip_playback"
      >
        {/* TITLE */}
        <h3 style={{ margin: "0 0 10px", fontSize: "16px" }}>
          🚗 Trip Playback
        </h3>

        {/* PLAY / PAUSE */}
        <div style={{ display: 'flex', alignItems: 'center', gap: "10px" }}>


          <button
            onClick={playing ? handlePause : handlePlay}
            style={{
              width: "200px",
              padding: "10px",
              borderRadius: "10px",
              border: "none",
              background: playing ? "#ff4d4f" : "#1890ff",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
              marginBottom: "10px",
              transition: "0.3s",
            }}
          >
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>

          {/* RESET */}
          <button
            onClick={handleReset}
            style={{
              width: "200px",
              padding: "8px",
              borderRadius: "10px",
              border: "1px solid #ddd",
              background: "#f5f5f5",
              cursor: "pointer",
              marginBottom: "12px",
            }}
          >
            🔄 Reset
          </button>

          {/* <div>
            🚗Speed ${currentSpeed} km/h<br/>
              ⏱ Date and time ${currentTime}

          </div> */}



        </div>
        {/* SPEED */}
        <div style={{ marginBottom: "12px" }}>
          <label style={{ fontSize: "13px", fontWeight: "bold" }}>
            ⚡ Speed
          </label>

          <div
            style={{
              display: "flex",
              gap: "8px",
              marginTop: "8px",
              alignItems: "center",
            }}
          >
            {[1, 2, 5, 10, 20].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%", // 🔥 makes it round
                  border: speed === s ? "2px solid #1890ff" : "1px solid #ccc",
                  background: speed === s ? "#1890ff" : "#fff",
                  color: speed === s ? "#fff" : "#333",
                  fontWeight: "bold",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "0.2s",
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div>
          <label style={{ fontSize: "13px", fontWeight: "bold" }}>
            📊 Progress
          </label>

          <div
            onClick={(e) => {
              if (!route.length) return;

              const rect = e.currentTarget.getBoundingClientRect();
              let percent = (e.clientX - rect.left) / rect.width;

              // ✅ clamp between 0 and 1
              percent = Math.max(0, Math.min(1, percent));

              const newIndex = Math.floor(percent * (route.length - 1));
              setCurrentIndex(newIndex);
            }}
            style={{
              height: "8px",
              background: "#eee",
              borderRadius: "10px",
              overflow: "hidden",
              marginTop: "6px",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: `${(currentIndex / (route.length || 1)) * 100}%`,
                height: "100%",
                background: "#1890ff",
                transition: "width 0.2s linear",
              }}
            />
          </div>

          <p style={{ fontSize: "12px", marginTop: "4px", textAlign: "right" }}>
            {Math.round((currentIndex / (route.length || 1)) * 100)}%
          </p>
        </div>
      </div>

    </div>
  );
};

export default MapTracking;