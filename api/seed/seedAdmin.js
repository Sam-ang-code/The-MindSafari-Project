const mongoose = require("mongoose");
const bcrypt = require("bcrypt"); // Import bcrypt

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
 
const User = mongoose.model("user", userSchema);

require("dotenv").config();

if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI environment variable");
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

async function seedAdmin() {
    try {
        // Hash the password before saving
        const hashedPassword = await bcrypt.hash("admin", 10); // 10 is the salt rounds
        const admin = new User({
            username: "admin",
            password: hashedPassword, // Store the hashed password
        });
        await admin.save();
        console.log("Admin user created with hashed password!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Error creating admin user:", err);
        mongoose.connection.close();
    }
}

seedAdmin();
