const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const urlModule = require("url");
const { log } = require("node:console");
let port = 3000;

function listen() {
  return server.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

const server = http.createServer((req, res, next) => {
  const { url, method } = req;

  if (url === "/addUser" && method === "POST") {
    let userData = "";
    req.on("data", (chunk) => {
      userData += chunk;
    });

    req.on("end", async () => {
      try {
        const data = JSON.parse(userData);
        const { id, name, email, age, password } = data;
        console.log({ data });

        let existUser = await fs.readFile(path.resolve("./users.json"), {
          encoding: "utf-8",
        });

        const users = JSON.parse(existUser);
        const existEmail = users.find((user) => user.email === email);

        if (existEmail) {
          res.writeHead(409, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "User already exist" }));
        } else {
          users.push({ id, name, email, age, password });
          await fs.writeFile(
            path.resolve("./users.json"),
            JSON.stringify(users)
          );
          res.writeHead(201, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "User added successfully" }));
        }
      } catch (error) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "internal error" }));
      }
    });
  } else if (url.startsWith("/updateUser") && method === "PUT") {
    const parsedUrl = urlModule.parse(req.url);
    let userData = "";

    req.on("data", (chunk) => {
      userData += chunk;
    });

    req.on("end", async () => {
      try {
        const updateUser = JSON.parse(userData);
        const userId = parseInt(parsedUrl.path.split("/").pop());

        let usersFile = await fs.readFile(path.resolve("./users.json"), {
          encoding: "utf-8",
        });

        const users = JSON.parse(usersFile);

        const existUser = users.findIndex((user) => user.id === userId);

        if (existUser !== -1) {
          users[existUser] = { ...users[existUser], ...updateUser };
          await fs.writeFile(
            path.resolve("./users.json"),
            JSON.stringify(users),
            {
              encoding: "utf-8",
            }
          );
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "user Updated Successfully" }));
        } else {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "user id not found" }));
        }
      } catch (error) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "internal error" }));
      }
    });
  } else if (url.startsWith("/deleteUser") && method === "DELETE") {
    req.on("data", () => {});
    req.on("end", async () => {
      const parsedUrl = urlModule.parse(req.url);
      try {
        const userId = parseInt(parsedUrl.path.split("/").pop());
        let usersFile = await fs.readFile(path.resolve("./users.json"), {
          encoding: "utf-8",
        });
        const users = JSON.parse(usersFile);

        const existUser = users.findIndex((user) => user.id === userId);

        if (existUser !== -1) {
          users.splice(existUser, 1);
          await fs.writeFile(
            path.resolve("./users.json"),
            JSON.stringify(users),
            {
              encoding: "utf-8",
            }
          );
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "user deleted successfully" }));
        } else {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "user id not found" }));
        }
      } catch (error) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "internal error" }));
      }
    });
  } else if (url.startsWith("/users") && method === "GET") {
    req.on("data", () => {});
    req.on("end", async () => {
      try {
        let usersFile = await fs.readFile(path.resolve("./users.json"), {
          encoding: "utf-8",
        });
        let users = JSON.parse(usersFile);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ users }));
      } catch (error) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "internal error" }));
      }
    });
  } else if (url.startsWith("/getUser") && method === "GET") {
    req.on("data", () => {});
    req.on("end", async () => {
      const parsedUrl = urlModule.parse(req.url);
      try {
        const userId = parseInt(parsedUrl.path.split("/").pop());
        let usersFile = await fs.readFile(path.resolve("./users.json"), {
          encoding: "utf-8",
        });
        const users = JSON.parse(usersFile);
        const currentUser = users.find((user) => user.id === userId);

        if (currentUser) {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ user: currentUser }));
        } else {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "user not found" }));
        }
      } catch (error) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "internal error" }));
      }
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end("404 page not found");
  }
});

server.on("error", (e) => {
  console.log(e);

  if (e.code === "EADDRINUSE") {
    console.log(`server already in use`);
    port++;
    listen();
  }
});

listen();
