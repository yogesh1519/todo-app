const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "todos.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

function load() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return []; }
}
function save(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
}

app.get("/api/todos", (req, res) => res.json(load()));

app.post("/api/todos", (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ error: "Text required" });
  const todos = load();
  const todo = { id: Date.now(), text, done: false };
  todos.push(todo);
  save(todos);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", (req, res) => {
  const todos = load();
  const todo = todos.find(t => t.id === Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Not found" });
  todo.done = !todo.done;
  save(todos);
  res.json(todo);
});

app.delete("/api/todos/:id", (req, res) => {
  save(load().filter(t => t.id !== Number(req.params.id)));
  res.status(204).end();
});

app.get("/health", (req, res) => res.send("ok"));

app.listen(PORT, () => console.log(`To-do app running on port ${PORT}`));
