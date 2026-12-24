import express from "express";
import "dotenv/config";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 7000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => {
    return res.send("It's working 🙌");
});

// CI/CD deployment testing endpoint
app.get("/version", (req, res) => {
    return res.json({
        message: "CI/CD Pipeline Working Successfully 🚀",
        version: "2.0",
        deployed: true,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
});
