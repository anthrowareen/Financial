import {Router} from "express"
export const api=Router()
api.get("/health",(_req,res)=>res.json({status:"ok"}))
