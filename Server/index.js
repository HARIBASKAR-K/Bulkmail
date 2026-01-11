require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const multer = require("multer");
const XLSX = require("xlsx");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());
app.use(cors());
const upload = multer({ dest: "uploads/" });

//mongodb//
mongoose
  .connect("mongodb://127.0.0.1:27017/bulkmail")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const EmailSchema = new mongoose.Schema({
  email: String,
  message: String,
  status: String, // sent / failed
  date: { type: Date, default: Date.now },
});

const Email = mongoose.model("Email", EmailSchema);
// For production, replace with your actual SMTP server details.
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // SSL
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

// Send an email using async/await
app.get("/sendemail", function (req, res) {
  transporter.sendMail(
    {
      from: "haribaskar316@gmail.com",
      to: "haribaskar316@gmail.com",
      subject: "A message from Bulk Mail App",
      text: "Hi, How are you ?",
    },
    function (error, info) {
      if (error) {
        console.log(error);
        res.send("error");
      } else {
        console.log(info);
        res.send("success");
      }
    }
  );
});

app.post("/sendbulkfile", upload.single("file"), async (req, res) => {
  const workbook = XLSX.readFile(req.file.path);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet);

  const emails = data
    .map((row) => row.Email)
    .filter((email) => email && email.includes("@"));

  const message = req.body.message;

  try {
    for (let email of emails) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL,
          to: email,
          subject: "Bulk Mail",
          text: message,
        });

        // ✅ Save success in MongoDB
        await Email.create({ email, message, status: "sent" });
      } catch (err) {
        console.log("Failed:", email);
        // ✅ Save failure in MongoDB
        await Email.create({ email, message, status: "failed" });
      }
    }

    res.json({ success: true, count: emails.length });
  } catch (err) {
    console.log(err);
    res.json({ success: false });
  }
});

app.listen(5000, function () {
  console.log("Server Started.....");
});
