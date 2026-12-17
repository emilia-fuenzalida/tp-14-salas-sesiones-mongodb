const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  claveHash: {
    type: String,
    required: true,
    select: false,
  },
});

module.exports = mongoose.model("Usuario", usuarioSchema, "usuarios");
