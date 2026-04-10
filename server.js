/********************************************************************************
* WEB422 – Assignment 3
*
* I declare that this assignment is my own work in accordance with Seneca's
* Academic Integrity Policy:
*
* https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
*
* Name: Hong Anh Pham
* Student ID: 149513236
* Date: April 2026
*
* Vercel API (Deployed) Link:
*
********************************************************************************/

const express = require('express');
const cors = require('cors');
const app = express();

const jwt = require("jsonwebtoken");
require("dotenv").config();


const passport = require("passport");
const passportJWT = require("passport-jwt");

const ExtractJWT = passportJWT.ExtractJwt;
const JWTStrategy = passportJWT.Strategy;

const dataService = require('./modules/data-service.js');

const HTTP_PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

/* =========================
   JWT / Passport Setup
========================= */
let opts = {};
opts.jwtFromRequest = ExtractJWT.fromAuthHeaderAsBearerToken();
opts.secretOrKey = process.env.JWT_SECRET;

passport.use(
  new JWTStrategy(opts, (jwt_payload, done) => {
    return done(null, jwt_payload);
  })
);

app.use(passport.initialize());

/* =========================
   USER ROUTES
========================= */

// REGISTER
app.post("/api/user/register", (req, res) => {
  dataService.registerUser(req.body)
    .then(() => {
      res.json({ message: "User created successfully" });
    })
    .catch((msg) => {
      res.status(422).json({ message: msg });
    });
});

// LOGIN (returns JWT)
app.post("/api/user/login", (req, res) => {
  dataService.checkUser(req.body)
    .then((user) => {
      const payload = {
        _id: user._id,
        userName: user.userName
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET);

      res.json({ message: "login successful", token });
    })
    .catch((msg) => {
      res.status(422).json({ message: msg });
    });
});

// GET FAVOURITES (PROTECTED)
app.get("/api/user/favourites",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.getFavourites(req.user._id)
      .then(data => res.json(data))
      .catch(err => res.status(422).json({ error: err }));
  }
);

// ADD FAVOURITE (PROTECTED)
app.put("/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.addFavourite(req.user._id, req.params.id)
      .then(data => res.json(data))
      .catch(err => res.status(422).json({ error: err }));
  }
);

// REMOVE FAVOURITE (PROTECTED)
app.delete("/api/user/favourites/:id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.removeFavourite(req.user._id, req.params.id)
      .then(data => res.json(data))
      .catch(err => res.status(422).json({ error: err }));
  }
);

/* =========================
   ROOT ROUTE
========================= */

app.get('/', (req, res) => {
  res.json({
    message: "A3 – Secured API Listening",
    term: "Winter 2026",
    student: "Hong Anh Pham",
    learnID: "hapham1"
  });
});

/* =========================
   SITES ROUTES
========================= */

// CREATE SITE (PROTECTED)
app.post("/api/sites",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.addNewSite(req.body)
      .then(() => res.status(201).json("New site added"))
      .catch(err => res.status(400).json(err));
  }
);

// GET ALL SITES (PUBLIC)
app.get("/api/sites", (req, res) => {
  dataService.getAllSites(req.query.page, req.query.perPage)
    .then(data => res.json(data))
    .catch(err => res.status(400).json(err));
});

// GET ONE SITE (PUBLIC)
app.get("/api/sites/:_id", (req, res) => {
  dataService.getSiteById(req.params._id)
    .then(data => res.json(data))
    .catch(err => res.status(404).json(err));
});

// UPDATE SITE (PROTECTED)
app.put("/api/sites/:_id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.updateSiteById(req.body, req.params._id)
      .then(() => res.json("Site updated"))
      .catch(err => res.status(404).json(err));
  }
);

// DELETE SITE (PROTECTED)
app.delete("/api/sites/:_id",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    dataService.deleteSiteById(req.params._id)
      .then(() => res.json("Site deleted"))
      .catch(err => res.status(404).json(err));
  }
);

/* =========================
   404 HANDLER
========================= */

app.use((req, res) => {
  res.status(404).send("Resource not found");
});

/* =========================
   START SERVER
========================= */

dataService.initialize()
  .then(() => {
    app.listen(HTTP_PORT, () => {
      console.log(`Server listening on: ${HTTP_PORT}`);
    });
  })
  .catch((err) => {
    console.log("Unable to start server:", err);
  });