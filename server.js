

// import { SerialPort } from "serialport";
// import mysql from "mysql2/promise";
// import express from "express";
// import bodyParser from "body-parser";

// const COM_PORT = "COM20"; // ✅ change if needed
// const BAUD = 115200;

// // ✅ MySQL Connection
// const db = await mysql.createConnection({
//   host: "localhost",
//   user: "root",
//   password: "newpassword",
//   database: "water",
// });

// // ✅ Express App
// const app = express();

// // ... (All your Express setup code is the same) ...

// // ✅ Allow CORS for all origins
// app.use((req, res, next) => {
//   res.header("Access-Control-Allow-Origin", "*");
//   res.header(
//     "Access-Control-Allow-Methods",
//     "GET, POST, PUT, PATCH, DELETE, OPTIONS"
//   );
//   res.header(
//     "Access-Control-Allow-Headers",
//     "Origin, X-Requested-With, Content-Type, Accept"
//   );
//   if (req.method === "OPTIONS") return res.sendStatus(204);
//   next();
// });

// // ✅ Handle favicon
// app.use((req, res, next) => {
//   if (req.url === "/favicon.ico") return res.status(204).end();
//   next();
// });

// // ✅ Safe JSON body parser
// app.use((req, res, next) => {
//   if (["POST", "PUT", "PATCH"].includes(req.method)) {
//     bodyParser.json()(req, res, (err) => {
//       if (err) {
//         console.warn("⚠️ Invalid JSON ignored:", err.message);
//         req.body = {};
//       }
//       next();
//     });
//   } else {
//     next();
//   }
// });

// app.use(express.urlencoded({ extended: true }));

// // ✅ Helper: Format date/time to readable IST
// function formatDateTime(dateString) {
//   if (!dateString) return null;
//   const date = new Date(dateString);
//   if (isNaN(date)) return null;
//   return date.toLocaleString("en-IN", {
//     timeZone: "Asia/Kolkata",
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// }

// // ... (All your API endpoints /api/all, /api/latest, etc. are the same) ...

// // ✅ Get ALL entries
// app.get("/api/all", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM pump_status ORDER BY id DESC");

//   const formatted = rows.map((row) => ({
//     ...row,
//     clock: formatDateTime(row.clock),
//     received_at: formatDateTime(row.received_at),
//   }));

//   res.json(formatted);
// });

// // ✅ Get LATEST entry
// app.get("/api/latest", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM pump_status ORDER BY id DESC LIMIT 1"
//   );
//   if (rows.length === 0) return res.json({});

//   const row = rows[0];
//   row.clock = formatDateTime(row.clock);
//   row.received_at = formatDateTime(row.received_at);

//   res.json(row);
// });

// // ✅ Update entry
// app.post("/api/update/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const fields = req.body;
//     if (!Object.keys(fields).length)
//       return res.status(400).json({ error: "No fields provided to update" });

//     const updates = Object.keys(fields)
//       .map((key) => `${key} = ?`)
//       .join(", ");
//     const values = [...Object.values(fields), id];

//     await db.query(`UPDATE pump_status SET ${updates} WHERE id = ?`, values);
//     res.json({ message: "✅ Record updated successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Update failed" });
//   }
// });

// // ✅ Delete entry
// app.delete("/api/delete/:id", async (req, res) => {
//   try {
//     await db.query("DELETE FROM pump_status WHERE id = ?", [req.params.id]);
//     res.json({ message: "🗑️ Record deleted successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Delete failed" });
//   }
// });

// // ⭐ NEW CRUD OPERATIONS FOR 'LOCATIONS' TABLE ⭐

// // You might need to create the 'locations' table in your 'water' database.
// // Example SQL:
// // CREATE TABLE locations (
// //     phone_number VARCHAR(20) PRIMARY KEY,
// //     location VARCHAR(255) NOT NULL
// // );

// // ✅ Create a new phone number and location
// app.post("/api/locations", async (req, res) => {
//     try {
//       const { phone_number, location } = req.body;
//       if (!phone_number || !location) {
//         return res.status(400).json({ error: "Both 'phone_number' and 'location' are required." });
//       }
  
//       const [result] = await db.query(
//         "INSERT INTO locations (phone_number, location) VALUES (?, ?)",
//         [phone_number, location]
//       );
//       res.status(201).json({ message: "✅ Location added successfully", id: result.insertId });
//     } catch (err) {
//       console.error("Error creating location entry:", err);
//       if (err.code === 'ER_DUP_ENTRY') {
//         return res.status(409).json({ error: "Phone number already exists." });
//       }
//       res.status(500).json({ error: "Failed to add location." });
//     }
//   });
  
//   // ✅ Get ALL phone numbers and locations
//   app.get("/api/locations/all", async (req, res) => {
//     try {
//       const [rows] = await db.query("SELECT * FROM locations ORDER BY phone_number ASC");
//       res.json(rows);
//     } catch (err) {
//       console.error("Error fetching all locations:", err);
//       res.status(500).json({ error: "Failed to retrieve locations." });
//     }
//   });
  
//   // ✅ Get a specific phone number and its location
//   app.get("/api/locations/:phone_number", async (req, res) => {
//     try {
//       const { phone_number } = req.params;
//       const [rows] = await db.query(
//         "SELECT * FROM locations WHERE phone_number = ?",
//         [phone_number]
//       );
//       if (rows.length === 0) {
//         return res.status(404).json({ error: "Phone number not found." });
//       }
//       res.json(rows[0]);
//     } catch (err) {
//       console.error("Error fetching location by phone number:", err);
//       res.status(500).json({ error: "Failed to retrieve location." });
//     }
//   });
  
//   // ✅ Update the location for a specific phone number
//   app.put("/api/locations/:phone_number", async (req, res) => {
//     try {
//       const { phone_number } = req.params;
//       const { location } = req.body;
  
//       if (!location) {
//         return res.status(400).json({ error: "The 'location' field is required for update." });
//       }
  
//       const [result] = await db.query(
//         "UPDATE locations SET location = ? WHERE phone_number = ?",
//         [location, phone_number]
//       );
  
//       if (result.affectedRows === 0) {
//         return res.status(404).json({ error: "Phone number not found to update." });
//       }
//       res.json({ message: "✅ Location updated successfully" });
//     } catch (err) {
//       console.error("Error updating location:", err);
//       res.status(500).json({ error: "Failed to update location." });
//     }
//   });
  
//   // ✅ Delete a phone number and its location
//   app.delete("/api/locations/:phone_number", async (req, res) => {
//     try {
//       const { phone_number } = req.params;
//       const [result] = await db.query(
//         "DELETE FROM locations WHERE phone_number = ?",
//         [phone_number]
//       );
  
//       if (result.affectedRows === 0) {
//         return res.status(404).json({ error: "Phone number not found to delete." });
//       }
//       res.json({ message: "🗑️ Location deleted successfully" });
//     } catch (err) {
//       console.error("Error deleting location:", err);
//       res.status(500).json({ error: "Failed to delete location." });
//     }
//   })

// // ✅ SERIAL PORT SETUP
// let port;
// try {
//   port = new SerialPort({ path: COM_PORT, baudRate: BAUD });
// } catch (err) {
//   console.warn(
//     `⚠️ Cannot open COM port ${COM_PORT}. Continuing without hardware.`
//   );
// }

// let buffer = ""; // Raw serial buffer
// let currentSMSAccumulator = ""; // Accumulates SMS body parts from the same sender
// let lastSenderNumber = ""; // Tracks the sender to combine multi-part SMS
// const MANDATORY_KEYS = [
//   "Pump",
//   "Cause",
//   "Timer",
//   "Mode",
//   "Fault",
//   "Vry",
//   "Vyb",
//   "Vbr",
//   "Ir",
//   "Run Time",
//   "Clock",
//   "Network",
// ];

// // ✅ Safe numeric cleanup (fixes "380Vyy")
// const cleanNumber = (val) => {
//   if (val === null || val === undefined) return null;
//   const cleaned = String(val).replace(/[^\d.]/g, ""); // Ensure val is string before replace
//   const num = parseFloat(cleaned);
//   return isNaN(num) ? null : num;
// };

// if (port) {
//   port.on("open", () => {
//     console.log("✅ Connected to EC200U-CN on", COM_PORT);
//     port.write("AT\r");
//     port.write("AT+CMGF=1\r"); // Set SMS text mode
//     port.write("AT+CNMI=2,2,0,0,0\r"); // New SMS indication
//   });

//   port.on("data", async (data) => {
//     buffer += data.toString();
//     // console.log("Current buffer:", JSON.stringify(buffer)); // Debugging raw buffer

//     // Regex to find +CMT message, capture sender, optional alpha ID, timestamp, and body.
//     // Group 1: Sender Number
//     // Group 2: Optional Alpha ID
//     // Group 3: Timestamp String
//     // Group 4: SMS Body (non-greedy, ends before next known AT command response or +CMT)
//     const cmtPattern = /\+CMT: "(\+?\d+)",(?:"([^"]*)")?,?"([^"]+)"\r?\n([\s\S]*?)(?=\r?\n(?:OK|ERROR|AT|\+CMT:|\+QIND:)|$)/;

//     while (true) {
//       const cmtMatch = buffer.match(cmtPattern);

//       if (cmtMatch) {
//         const senderNumber = cmtMatch[1].trim();
//         // cmtMatch[2] is the optional alpha ID, cmtMatch[3] is the timestamp
//         let smsBodyPart = cmtMatch[4].trim(); // This is the SMS body part

//         console.log(`\n📩 RAW SMS PART from ${senderNumber}:`, smsBodyPart);

//         // Remove the processed CMT message block from the buffer
//         buffer = buffer.substring(cmtMatch[0].length);

//         // Check if this part belongs to the current accumulated message
//         // If sender is different or accumulator is empty and this is a new message, reset accumulator
//         if (lastSenderNumber === "" || lastSenderNumber === senderNumber) {
//           currentSMSAccumulator += smsBodyPart + "\n"; // Append with a newline for easier parsing
//           lastSenderNumber = senderNumber;
//         } else {
//           // New sender or distinct message, log previous if incomplete and start fresh
//           if (currentSMSAccumulator.trim().length > 0) {
//             console.warn(
//               `⚠️ Discarding incomplete buffered message from ${lastSenderNumber} due to new message from ${senderNumber}:\n${currentSMSAccumulator.trim()}`
//             );
//           }
//           currentSMSAccumulator = smsBodyPart + "\n";
//           lastSenderNumber = senderNumber;
//         }

//         console.log("🧩 Current SMS Accumulator:\n", currentSMSAccumulator.trim());

//         // --- Start of robust parsing for currentSMSAccumulator ---
//         const lines = currentSMSAccumulator
//           .split(/\r?\n/)
//           .filter((l) => l.trim().length > 0);

//         const processedLines = [];
//         // First pass: Merge lines that are clearly continuations without a new key (no colon)
//         for (const line of lines) {
//           if (line.includes(":")) {
//             processedLines.push(line);
//           } else if (processedLines.length > 0) {
//             const lastLine = processedLines.pop();
//             processedLines.push(lastLine + line.trim());
//           } else {
//             // Handle an orphaned line at the very beginning if it exists
//             processedLines.push(line);
//           }
//         }
//         // console.log("Intermediate processedLines:", processedLines);

//         const dataObj = {};
//         // Second pass: Build dataObj, handling specific fragmented keys
//         for (let i = 0; i < processedLines.length; i++) {
//           let line = processedLines[i];
//           const colonIndex = line.indexOf(":");
//           if (colonIndex > -1) {
//             const key = line.substring(0, colonIndex).trim();
//             let value = line.substring(colonIndex + 1).trim();

//             // Special heuristic for fragmented Clock: "Clock:1" then "3:00,09/10/25"
//             if (key === "Clock" && value.match(/^\d+$/) && i + 1 < processedLines.length) {
//               const nextLine = processedLines[i + 1].trim();
//               // Check if the next line starts with a number and contains time/date separators
//               if (nextLine.match(/^\d+[:,\/]/)) {
//                 value += nextLine; // Append the next line directly to the current value
//                 i++; // Consume the next line as it's part of the current key's value
//                 console.log(`🔨 Merged fragmented Clock: ${key}: ${value}`);
//               }
//             }
//             dataObj[key] = value;
//           } else {
//             // If a line doesn't have a colon, it's potentially a continuation of the *previous* value
//             if (processedLines.length > 0) {
//               const lastKey = Object.keys(dataObj).pop(); // Get the last key added
//               if (lastKey) {
//                 dataObj[lastKey] += line.trim(); // Append to its value
//                 console.log(`🔨 Appended orphaned line to ${lastKey}: ${dataObj[lastKey]}`);
//               } else {
//                 console.warn("⚠️ Orphaned line in SMS body without preceding key, ignoring:", line.trim());
//               }
//             } else {
//                 console.warn("⚠️ Orphaned initial line in SMS body, ignoring:", line.trim());
//             }
//           }
//         }
//         // console.log("Final dataObj after two passes:", dataObj);
//         // --- End of robust parsing ---


//         // Check if all mandatory keys are present and valid
//         const isComplete = MANDATORY_KEYS.every((key) => {
//           const rawValue = dataObj[key];
//           if (rawValue === undefined || rawValue === null || String(rawValue).trim() === "") {
//             console.warn(`Mandatory key '${key}' is missing or empty. Current value: '${rawValue}'`);
//             return false;
//           }

//           // Special handling for values that should be numeric but are clearly not (e.g., "N/A")
//           if (
//             ["Vry", "Vyb", "Vbr", "Ir", "Network"].includes(key)
//           ) {
//             const cleanedNum = cleanNumber(rawValue);
//             if (cleanedNum === null || isNaN(cleanedNum)) {
//               console.warn(
//                 `Mandatory numeric key '${key}' has invalid value: '${rawValue}' (cleaned to ${cleanedNum})`
//               );
//               return false;
//             }
//           } else if (key === "Timer") {
//             const parsedTimer = parseInt(rawValue);
//             if (isNaN(parsedTimer)) {
//               console.warn(
//                 `Mandatory Timer key has invalid value: '${rawValue}' (parsed to ${parsedTimer})`
//               );
//               return false;
//             }
//           } else if (key === "Clock") {
//             // Clock format is "time,date". Need both parts to be present for basic completeness.
//             const parts = rawValue.split(",");
//             if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
//               console.warn(`Mandatory Clock key has invalid format: '${rawValue}'`);
//               return false;
//             }
//           }
//           return true;
//         });


//         if (isComplete) {
//           console.log("✅ Complete SMS data received. Processing...");

//           // Extract and parse values after ensuring completeness
//           const pump_state = dataObj["Pump"] || null;
//           const cause = dataObj["Cause"] || null;
//           const timer = parseInt(dataObj["Timer"]) || null;
//           const mode = dataObj["Mode"] || null;
//           const fault = dataObj["Fault"] || null;
//           const vry = cleanNumber(dataObj["Vry"]);
//           const vyb = cleanNumber(dataObj["Vyb"]);
//           const vbr = cleanNumber(dataObj["Vbr"]);
//           const ir = cleanNumber(dataObj["Ir"]);
//           const run_time = dataObj["Run Time"] || null;
//           const network = cleanNumber(dataObj["Network"]);
//           const received_from = senderNumber;

//           // Safe clock parsing
//           let clock = null;
//           if (dataObj["Clock"]) {
//             const parts = dataObj["Clock"].split(",");
//             if (parts.length === 2 && parts[0] && parts[1]) {
//               const [time, date] = parts;
//               const [hh, mm] = time.split(":");
//               const [day, month, year] = date.split("/");

//               if (hh && mm && day && month && year) {
//                 const temp = new Date(`20${year}-${month}-${day}T${hh}:${mm}:00`);
//                 if (!isNaN(temp.getTime())) clock = temp;
//               }
//             }
//           }

//           try {
//             await db.execute(
//               `INSERT INTO pump_status 
//                (pump_state, cause, timer, mode, clock, fault, vry, vyb, vbr, ir, run_time, network, received_from) 
//                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//               [
//                 pump_state,
//                 cause,
//                 timer,
//                 mode,
//                 clock,
//                 fault,
//                 vry,
//                 vyb,
//                 vbr,
//                 ir,
//                 run_time,
//                 network,
//                 received_from,
//               ]
//             );
//             console.log("✅ Data saved to MySQL.");
//           } catch (err) {
//             console.error("❌ Error saving data to MySQL:", err);
//           }

//           // Clear accumulator after successful processing
//           currentSMSAccumulator = "";
//           lastSenderNumber = "";
//         } else {
//           console.log("⏳ Incomplete SMS data. Buffering for more parts...");
//         }
//       } else {
//         // No more CMT messages in the current buffer, break the while loop
//         break;
//       }
//     }

//     // Log any remaining buffer content if it's not part of a +CMT message
//     if (buffer.trim().length > 0) {
//       console.log("🚧 Unprocessed buffer remaining (non-+CMT):", JSON.stringify(buffer.trim()));
//     }
//   });
// }

// // ✅ Start server
// const PORT = 3000;
// app.listen(PORT, () => console.log(`🚀 API running at http://localhost:${PORT}`));

import { SerialPort } from "serialport";
import mysql from "mysql2/promise";
import express from "express";
import bodyParser from "body-parser";

const COM_PORT = "COM20"; // ✅ change if needed
const BAUD = 115200;

// ✅ MySQL Connection
const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "newpassword",
  database: "water",
});

// ✅ Express App
const app = express();

// ... (All your Express setup code is the same) ...

// ✅ Allow CORS for all origins
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ✅ Handle favicon
app.use((req, res, next) => {
  if (req.url === "/favicon.ico") return res.status(204).end();
  next();
});

// ✅ Safe JSON body parser
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    bodyParser.json()(req, res, (err) => {
      if (err) {
        console.warn("⚠️ Invalid JSON ignored:", err.message);
        req.body = {};
      }
      next();
    });
  } else {
    next();
  }
});

app.use(express.urlencoded({ extended: true }));

// ✅ Helper: Format date/time to readable IST
function formatDateTime(dateString) {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (isNaN(date)) return null;
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// --- API Endpoints adjusted for new simplified table ---

// ✅ Get ALL entries
app.get("/api/all", async (req, res) => {
  const [rows] = await db.query("SELECT id, received_from, full_text_message, received_at, status FROM pump_status ORDER BY id DESC"); // Added 'status'

  const formatted = rows.map((row) => ({
    ...row,
    received_at: formatDateTime(row.received_at),
  }));

  res.json(formatted);
});

// ✅ Get LATEST entry
app.get("/api/latest", async (req, res) => {
  const [rows] = await db.query(
    "SELECT id, received_from, full_text_message, received_at, status FROM pump_status ORDER BY id DESC LIMIT 1" // Added 'status'
  );
  if (rows.length === 0) return res.json({});

  const row = rows[0];
  row.received_at = formatDateTime(row.received_at);

  res.json(row);
});

// ✅ Update entry (flexible for any column, including 'status')
app.post("/api/update/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const fields = req.body;
    if (!Object.keys(fields).length)
      return res.status(400).json({ error: "No fields provided to update" });

    // Ensure only valid columns for the new schema are allowed in update
    const validColumns = ['received_from', 'full_text_message', 'status']; // Added 'status'
    const updates = Object.keys(fields)
      .filter(key => validColumns.includes(key)) // Filter out invalid columns
      .map((key) => `${key} = ?`)
      .join(", ");

    if (!updates) return res.status(400).json({ error: "No valid fields provided to update" });

    const values = [...Object.keys(fields).filter(key => validColumns.includes(key)).map(key => fields[key]), id];

    await db.query(`UPDATE pump_status SET ${updates} WHERE id = ?`, values);
    res.json({ message: "✅ Record updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Update failed" });
  }
});

// ✅ Delete entry
app.delete("/api/delete/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM pump_status WHERE id = ?", [req.params.id]);
    res.json({ message: "🗑️ Record deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
});

// ⭐ NEW CRUD OPERATIONS FOR 'LOCATIONS' TABLE ⭐ (Unchanged)

// You might need to create the 'locations' table in your 'water' database.
// Example SQL:
// CREATE TABLE locations (
//     phone_number VARCHAR(20) PRIMARY KEY,
//     location VARCHAR(255) NOT NULL
// );

// ✅ Create a new phone number and location
app.post("/api/locations", async (req, res) => {
    try {
      const { phone_number, location } = req.body;
      if (!phone_number || !location) {
        return res.status(400).json({ error: "Both 'phone_number' and 'location' are required." });
      }

      const [result] = await db.query(
        "INSERT INTO locations (phone_number, location) VALUES (?, ?)",
        [phone_number, location]
      );
      res.status(201).json({ message: "✅ Location added successfully", id: result.insertId });
    } catch (err) {
      console.error("Error creating location entry:", err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: "Phone number already exists." });
      }
      res.status(500).json({ error: "Failed to add location." });
    }
  });

  // ✅ Get ALL phone numbers and locations
  app.get("/api/locations/all", async (req, res) => {
    try {
      const [rows] = await db.query("SELECT * FROM locations ORDER BY phone_number ASC");
      res.json(rows);
    } catch (err) {
      console.error("Error fetching all locations:", err);
      res.status(500).json({ error: "Failed to retrieve locations." });
    }
  });

  // ✅ Get a specific phone number and its location
  app.get("/api/locations/:phone_number", async (req, res) => {
    try {
      const { phone_number } = req.params;
      const [rows] = await db.query(
        "SELECT * FROM locations WHERE phone_number = ?",
        [phone_number]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: "Phone number not found." });
      }
      res.json(rows[0]);
    } catch (err) {
      console.error("Error fetching location by phone number:", err);
      res.status(500).json({ error: "Failed to retrieve location." });
    }
  });

  // ✅ Update the location for a specific phone number
  app.put("/api/locations/:phone_number", async (req, res) => {
    try {
      const { phone_number } = req.params;
      const { location } = req.body;

      if (!location) {
        return res.status(400).json({ error: "The 'location' field is required for update." });
      }

      const [result] = await db.query(
        "UPDATE locations SET location = ? WHERE phone_number = ?",
        [location, phone_number]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Phone number not found to update." });
      }
      res.json({ message: "✅ Location updated successfully" });
    } catch (err) {
      console.error("Error updating location:", err);
      res.status(500).json({ error: "Failed to update location." });
    }
  });

  // ✅ Delete a phone number and its location
  app.delete("/api/locations/:phone_number", async (req, res) => {
    try {
      const { phone_number } = req.params;
      const [result] = await db.query(
        "DELETE FROM locations WHERE phone_number = ?",
        [phone_number]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Phone number not found to delete." });
      }
      res.json({ message: "🗑️ Location deleted successfully" });
    } catch (err) {
      console.error("Error deleting location:", err);
      res.status(500).json({ error: "Failed to delete location." });
    }
  })

// ✅ SERIAL PORT SETUP
let port;
try {
  port = new SerialPort({ path: COM_PORT, baudRate: BAUD });
} catch (err) {
  console.warn(
    `⚠️ Cannot open COM port ${COM_PORT}. Continuing without hardware.`
  );
}

let buffer = ""; // Raw serial buffer
let currentSMSAccumulator = ""; // Accumulates SMS body parts from the same sender
let lastSenderNumber = ""; // Tracks the sender to combine multi-part SMS


if (port) {
  port.on("open", () => {
    console.log("✅ Connected to EC200U-CN on", COM_PORT);
    port.write("AT\r");
    port.write("AT+CMGF=1\r"); // Set SMS text mode
    port.write("AT+CNMI=2,2,0,0,0\r"); // New SMS indication
  });

  port.on("data", async (data) => {
    buffer += data.toString();

    const cmtPattern = /\+CMT: "(\+?\d+)",(?:"([^"]*)")?,?"([^"]+)"\r?\n([\s\S]*?)(?=\r?\n(?:OK|ERROR|AT|\+CMT:|\+QIND:)|$)/;

    while (true) {
      const cmtMatch = buffer.match(cmtPattern);

      if (cmtMatch) {
        const senderNumber = cmtMatch[1].trim();
        let smsBodyPart = cmtMatch[4].trim();

        console.log(`\n📩 RAW SMS PART from ${senderNumber}:`, smsBodyPart);

        // Remove the processed CMT message block from the buffer
        buffer = buffer.substring(cmtMatch[0].length);

        // Check if this part belongs to the current accumulated message
        if (lastSenderNumber === "" || lastSenderNumber === senderNumber) {
          currentSMSAccumulator += smsBodyPart + "\n"; // Append with a newline for easier parsing
          lastSenderNumber = senderNumber;
        } else {
          // New sender or distinct message, log previous if incomplete and start fresh
          if (currentSMSAccumulator.trim().length > 0) {
            console.warn(
              `⚠️ Discarding incomplete buffered message from ${lastSenderNumber} due to new message from ${senderNumber}:\n${currentSMSAccumulator.trim()}`
            );
          }
          currentSMSAccumulator = smsBodyPart + "\n";
          lastSenderNumber = senderNumber;
        }

        console.log("🧩 Current SMS Accumulator:\n", currentSMSAccumulator.trim());

        // Heuristic for saving: If no more +CMT messages are immediately in the buffer
        // (or if the next +CMT is from a different sender), save the accumulated message.
        const nextCmtMatchAny = buffer.match(/\+CMT:/); // Checks for any +CMT
        const nextCmtMatchSameSender = buffer.match(new RegExp(`\\+CMT: "${lastSenderNumber}"`));

        if (currentSMSAccumulator.trim().length > 0 && (!nextCmtMatchAny || (nextCmtMatchAny && !nextCmtMatchSameSender))) {
            const full_text_message = currentSMSAccumulator.trim();
            const received_from = lastSenderNumber;

            if (received_from && full_text_message) {
                console.log("✅ Final accumulated SMS data received. Saving to MySQL.");
                try {
                    // No need to include 'status' as it has a DEFAULT value in the schema
                    await db.execute(
                        `INSERT INTO pump_status
                         (received_from, full_text_message)
                         VALUES (?, ?)`,
                        [received_from, full_text_message]
                    );
                    console.log("✅ Data saved to MySQL.");
                } catch (err) {
                    console.error("❌ Error saving data to MySQL:", err);
                }
            } else {
                console.warn("⚠️ Skipping database insertion: Received from or full text message is empty.");
            }

            // Clear accumulator after processing
            currentSMSAccumulator = "";
            lastSenderNumber = "";
        }
      } else {
        // No more CMT messages in the current buffer, break the while loop
        break;
      }
    }

    // Log any remaining buffer content if it's not part of a +CMT message
    if (buffer.trim().length > 0) {
      console.log("🚧 Unprocessed buffer remaining (non-+CMT):", JSON.stringify(buffer.trim()));
    }
  });
}

// ✅ Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 API running at http://localhost:${PORT}`));