import express from "express";
import mongoose from "mongoose";   
import RequestLog from "./models/RequestLog";
import { create } from "domain";
const app = express();  
const PORT = 5000;

// mongoDb Connection

mongoose.connect("mongodb://127.0.0.1:27017/rateLimiterDB")
.than(()=>console.log("mongo db connected"))
.catch(err => console.error(err));

// in momory store

const userRateMap = new Map();
const ipRateMap = new Map();


// helper function

function rateLimiter(map,key,limit,windowMs){
    const currentTime = Date.now();

    if(!map.has(key)) {
        map.set(key,{
            count:1,
            startTime: currentTime,
        });
        return true;
    }
    const data = map.get(key);

    if(currentTime -  data.startTime > windowMs) {
        data.count = 1;
        data.startTime = currentTime;
        return true
    }
    if(data.count >= limit) {
        return false;
    }
    data.count++;
    return true;
}


//  Rate Limiter Middleware

 app.use(async(req,res,next) => {
    const userId = req.headers["userid"];
    const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.ip;


    if(!userId) {
        return res.status(400).json({
            message:"userid header missing"
        })
    }
    const   ONE_MINUTE = 60 * 1000;

    // user based limit

    const isUserAllowed = rateLimiter(
        userRateMap,
        userId,
        5,
        ONE_MINUTE
    );

    if(!isUserAllowed) {
        return res.status(429).json({
            message:"user rate limit exceeded ( 5 request par minit)"
        });
    }

    // ip based  limit

    const isIpAllowed = rateLimiter(
        ipRateMap,
        ip,
        20,
        ONE_MINUTE
    );

    if(!isIpAllowed) {
        return res.status(429).json({
            message:"ip rate limit exceeded (20 request par minit)"
        });
    }
     await RequestLog,create({
        userId,
        ip,
        endpoint:req.originalUrl
     })
     next();

    app.get("/data", (req,res) => {
        res.json({
            sucess:true,
            message:"Data fetch Sucessfully"
        });
    })

    app.listen(PORT ,()=> {
        console.log(`Server Running On http://localhost:${PORT}`);
    });


 })





