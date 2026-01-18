const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

mongoose.connect("mongodb://127.0.0.1:27017/collab");

const Document = require("./models/Document");

io.on("connection", (socket) => {
  socket.on("get-document", async (id) => {
    const doc = await Document.findById(id) || 
                await Document.create({ _id: id, content: "" });

    socket.join(id);
    socket.emit("load-document", doc.content);

    socket.on("send-changes", (delta) => {
      socket.to(id).emit("receive-changes", delta);
    });

    socket.on("save-document", async (data) => {
      await Document.findByIdAndUpdate(id, { content: data });
    });
  });
});

server.listen(3001, () => {
  console.log("Server running on port 3001");
});
