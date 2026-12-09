// require('dotenv').config({ path: './env' })

import dotenv from "dotenv"


/* import mongoose from "mongoose";
import { DB_NAME } from "./constants";  */
import connectDB from "./db/index.js"
import { app } from "./app.js";


dotenv.config({
    path:'./.env'
})
connectDB()

    .then(() => {

        app.on("error", (error) => {
            console.log("ERRR", error);
            throw error
        })

        
        app.listen(process.env.PORT || 800, () => {
            console.log(`Server is running at port :${process.env.PORT || 8000}`);
        })
    })
    .catch((err) => {
        console.log("MONGO db connection failed !!!!", err);
    
})

console.log("Mongo URI exists:", !!process.env.MONGODB_URI);
console.log("Mongo URI length:", process.env.MONGODB_URI?.length);

/*
import express from "express"
const app=express()
    
    (async () => {
        try {
            await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
            app.on("error", (error) => {
                console.log("ERRR: ", error);
            })     // listeners

            app.listen(process.env.PORT, () => {
                console.log(`App is listening on port $ {process.env.PORT}`);
            })
        
        } catch (error) {
            console.error("ERROR: ", error)
            throw error
    }
 })()
 
 */

