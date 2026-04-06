const express = require('express');

const router = express.Router();
const db = require('../db');

const moment = require('moment-timezone');

const Hashids =  require("hashids");
const linkGenerate = new Hashids("fleet-secret",8);
  console.log("ajay hitting inside");

  function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

router.get("/get_link",(req,res)=>{
  console.log("ajay hitting");
   const {link} = req.query;
      
   if(!link) return res.status(400).send({ message : "Invalid Credentials"});

    const data = linkGenerate.decode(link);

    console.log("Raw data ", data);
    
    const imei = data[0];
    const orgId = "ORG" + data[1];

    const extractDate = data[2].toString();

    const date = `${extractDate.slice(0,4)}-${extractDate.slice(4,6)}-${extractDate.slice(6,8)}`;

    console.log("all credentials for get link api",orgId,date,imei);
    
    const selectQuery = `
                SELECT t.latitude,t.longitude ,t.speed,t.timestamp FROM tgps_data t 
                LEFT JOIN vehicleinfo v ON t.imei = v.imei_number WHERE t.imei = ? 
                AND v.Organisation_Id = ? AND DATE(t.timestamp) = ? ORDER BY t.timestamp ASC
                `;
    
   db.query(selectQuery,[imei,orgId,date],(err, gpsData)=>{
      
      if(err){
          console.log("bbbbbbbbbbbbb 1",err);
          return res.status(500).send({ message :`Query Failed : ${err} `, success : false})
      } 

      if(gpsData.length === 0 ) {
          console.log("bbbbbbbbbbbbb 2");
        return res.status(400).send({ message : "No GPS information detected ", success : false});
      }

      let distance = 0;

      for (let i = 0; i < gpsData.length - 1; i++) {
          distance += haversineDistance(
            gpsData[i].latitude,gpsData[i].longitude,
            gpsData[i+1].latitude,gpsData[i+1].longitude
          )
      }
      
      const selectVehicleQuery  =  `SELECT * FROM vehicleinfo WHERE imei_number = ? AND Organisation_Id = ?`;

      db.query(selectVehicleQuery,[imei,orgId],(err, vehicleData)=>{

         if(err){
          console.log("bbbbbbbbbbbbb 3",err);
          return res.status(500).send({ message : `Query Failed : ${err} `, success : false})
      } 

       if(vehicleData.length === 0 ) {
          console.log("bbbbbbbbbbbbb 4");

        return res.status(400).send({ message : "No Vehicle Infomation Detected ", success : false});
       }
      
      const gpsDataWithIST = gpsData.map((item) => {
        return {
          ...item,
          timestamp: moment(item.timestamp)
            .tz("Asia/Kolkata")
            .format("YYYY-MM-DD HH:mm:ss"),
        };
      }); 

      const selectQuery = `
           SELECT t.imei,t.acc_status,t.timestamp  FROM tgps_alarm_events t 
           LEFT JOIN vehicleinfo v ON t.imei = v.imei_number WHERE t.imei = ? 
           AND v.Organisation_Id = ? AND DATE(t.timestamp) = ?
           `;

       db.query(selectQuery,[imei,orgId,date],(err, result)=>{
          
        if(err){
            return res.status(500).send({ message : `Query Failed : ${err} `, success : false})
        }

        let startTime = null;
        let totalDuration = 0;
        for (let i = 0; i < result.length; i++) {

          const acc_status = result[i].acc_status;
          const currentTime = new Date(result[i].timestamp);

          if(acc_status === 1 && startTime === null){
            startTime = currentTime;
          } 

          if(acc_status === 0 && startTime !== null){
            const endTime = currentTime;
            totalDuration += endTime - startTime;
            startTime =null;
          }
        }

        const runningHours = (totalDuration / (1000 * 60 * 60)).toFixed(2);
        const finalDistance = Number(distance).toFixed(2);
        const smallData ={
        distance :finalDistance,
        duration:runningHours
        }
          return res.status(200).send({ smallData,gpsData : gpsDataWithIST,vehicleData : vehicleData ,success : true})
       })
      })
    })
})

module.exports = router;