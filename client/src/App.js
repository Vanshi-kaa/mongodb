import { useEffect, useState } from "react";
import Quill from "quill";
import { io } from "socket.io-client";
import "quill/dist/quill.snow.css";

const socket = io("http://localhost:3001");

function App() {
  const [quill, setQuill] = useState(null);

  useEffect(() => {
    const editor = new Quill("#editor", { theme: "snow" });
    setQuill(editor);
  }, []);

  useEffect(() => {
    if (!quill) return;

    socket.emit("get-document", "doc1");

    socket.on("load-document", (content) => {
      quill.setContents(content);
      quill.enable();
    });

    quill.on("text-change", (delta, old, source) => {
      if (source !== "user") return;
      socket.emit("send-changes", delta);
    });

    socket.on("receive-changes", (delta) => {
      quill.updateContents(delta);
    });

    setInterval(() => {
      socket.emit("save-document", quill.getContents());
    }, 2000);

  }, [quill]);

  return <div id="editor" style={{ height: "100vh" }}></div>;
}

export default App;
