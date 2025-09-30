const express = require ('express');
var cors = require('cors')
const rateLimit  = require("express-rate-limit");



// const { createDedicatedAccount } = require('./src/controllers/payment_controller');
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 10000, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	// store: ... , // Redis, Memcached, etc. See below.
})

// const allowedIPs = ['localhost:4000', '98.76.54.32']; // Replace with your allowed IPs

// const ipWhitelistMiddleware = (req, res, next) => {
//   const clientIP = req.ip || req.connection.remoteAddress;

//   if (allowedIPs.includes(clientIP)) {
//     return next();
//   }

//   res.status(403).send('Access Denied: Your IP is not allowed.');
// };
  
// createDedicatedAccount("Titan Paystack").then((response) => {console.log(response);
// });

const app = express ();

app.use(cors())


app.use(limiter)
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true}));
// app.use(ipWhitelistMiddleware); 


  


const endpoint  = '/';

 
// app.use(`${endpoint}`, WebhookUrl)
 


module.exports = app;
