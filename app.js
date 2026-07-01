require("dotenv").config();

const express = require("express");
const shortid = require("shortid");
const fs = require("fs");

const app = express();

app.use(express.json());

// Home Page
app.get("/", (req, res) => {
    res.send("Simple URL Shortener is Running...");
});

// Create Short URL
app.post("/shorten", (req, res) => {

    const { originalUrl } = req.body;

    if (!originalUrl) {
        return res.status(400).json({
            message: "Please provide a URL"
        });
    }

    const shortCode = shortid.generate();

    let urls = [];

    if (fs.existsSync("urls.json")) {
        urls = JSON.parse(fs.readFileSync("urls.json"));
    }

    urls.push({
        originalUrl,
        shortCode
    });

    fs.writeFileSync("urls.json", JSON.stringify(urls, null, 2));

    res.json({
        shortUrl: `http://localhost:${process.env.PORT}/${shortCode}`
    });

});

// Redirect to Original URL
app.get("/:code", (req, res) => {

    let urls = [];

    if (fs.existsSync("urls.json")) {
        urls = JSON.parse(fs.readFileSync("urls.json"));
    }

    const url = urls.find(item => item.shortCode === req.params.code);

    if (!url) {
        return res.status(404).send("URL Not Found");
    }

    res.redirect(url.originalUrl);

});

// Start Server
app.listen(process.env.PORT, () => {
    console.log(`Server Running at http://localhost:${process.env.PORT}`);
});