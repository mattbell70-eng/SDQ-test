"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { URL } = require("node:url");

const {
  ANSWER_OPTIONS,
  IMPACT_OPTIONS,
  OVERALL_DIFFICULTY_OPTIONS,
  SCALE_DETAILS,
  QUESTIONNAIRE_ITEMS,
  IMPACT_QUESTIONS,
  PARENT_CUTPOINTS,
  scoreSdq,
} = require("./src/sdq");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendError(response, statusCode, message) {
  sendJson(response, statusCode, { error: message });
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    request.on("data", (chunk) => {
      size += chunk.length;

      if (size > 1_000_000) {
        reject(new Error("Request body is too large."));
        request.destroy();
        return;
      }

      chunks.push(chunk);
    });

    request.on("error", reject);
    request.on("end", () => {
      const body = Buffer.concat(chunks).toString("utf8");

      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error("Request body must be valid JSON."));
      }
    });
  });
}

function serveStatic(response, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendError(response, 403, "Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendError(response, 404, "Not found");
      return;
    }

    const extension = path.extname(filePath);
    response.writeHead(200, {
      "content-type": CONTENT_TYPES[extension] || "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(content);
  });
}

function getQuestionnairePayload() {
  return {
    answerOptions: ANSWER_OPTIONS,
    impactOptions: IMPACT_OPTIONS,
    overallDifficultyOptions: OVERALL_DIFFICULTY_OPTIONS,
    scaleDetails: SCALE_DETAILS,
    items: QUESTIONNAIRE_ITEMS,
    impactQuestions: IMPACT_QUESTIONS,
    cutpoints: PARENT_CUTPOINTS,
  };
}

async function handleRequest(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "GET" && url.pathname === "/api/questionnaire") {
    sendJson(response, 200, getQuestionnairePayload());
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/score") {
    try {
      const payload = await readBody(request);
      const score = scoreSdq(payload);
      sendJson(response, 200, score);
    } catch (error) {
      sendError(response, 400, error.message);
    }
    return;
  }

  if (request.method === "GET") {
    serveStatic(response, decodeURIComponent(url.pathname));
    return;
  }

  sendError(response, 405, "Method not allowed");
}

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);
    sendError(response, 500, "Internal server error");
  });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Try PORT=3001 npm start.`);
    process.exit(1);
  }

  if (error.code === "EPERM") {
    console.error(`This environment blocked listening on ${HOST}:${PORT}.`);
    process.exit(1);
  }

  throw error;
});

server.listen(PORT, HOST, () => {
  console.log(`SDQ app running at http://${HOST}:${PORT}`);
});
