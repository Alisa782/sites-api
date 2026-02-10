const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const HTTP_PORT = process.env.PORT || 8080;

const dataService = require('./modules/data-service.js');
require ('dotenv').config();

app.use(cors());
app.use(express.json());


// Get all
app.get('/', (req, res) => {
  res.json({message: "API Listening", term: "Winter 2026", student: "Hong Anh Pham", learnID: "hapham1@myseneca.ca" });
});



app.post("/api/sites", (req,res) => {
    dataService.addNewSite(req.body)
    .then(() => {
            res.status(201).json(`new site successfully added`);
        })
        .catch((err) => {
            res.status(400).json(err);
        });
});
app.get("/api/sites", (req,res) => {
    dataService.getAllSites(req.query.page, req.query.perPage)
        .then((sites) => {
            res.status(200).json(sites);
        })
        .catch((err) => {
            res.status(400).json(err);
        });
});

app.get("/api/sites/:_id", (req,res) => {
    dataService.getSiteById(req.params._id)
        .then((sites) => {
            res.status(200).json(sites);
        })
        .catch((err) => {
            res.status(404).json(err);
        });
});

app.put("/api/sites/:_id", (req,res) => {
    dataService.updateSiteById(req.body, req.params._id)
        .then(() => {
            res.status(200).json(`site ${req.body._id} successfully updated`);
        })
        .catch((err) => {
            res.status(404).json(err);
        });
});

app.delete("/api/sites/:_id", (req,res) => {
    dataService.deleteSiteById(req.params._id)
        .then(() => {
            res.status(200).json(`site ${req.params._id} successfully deleted`);
        })
        .catch((err) => {
            res.status(404).json(err);
        });
});

app.use((req, res) => {
  res.status(404).send('Resource not found');
});


dataService.initialize().then(()=>{
    app.listen(HTTP_PORT, ()=>{
        console.log(`server listening on: ${HTTP_PORT}`);
    });
}).catch((err)=>{
    console.log(err);
});