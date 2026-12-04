
// Google Sheet Details
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";
const SHEET_NAME = "Sheet1";

// Handle Website Requests
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("No request data received.");
    }

    const data = JSON.parse(e.postData.contents);

    // Admin Login
    if (data.action === "login") {
      const properties = PropertiesService.getScriptProperties();

      const username = properties.getProperty("ADMIN_USERNAME");
      const password = properties.getProperty("ADMIN_PASSWORD");

      if (!username || !password) {
        throw new Error("Admin credentials are not configured.");
      }

      if (data.username !== username || data.password !== password) {
        return output({
          success: false,
          message: "Invalid username or password."
        });
      }

      const token = Utilities.getUuid();

      CacheService.getScriptCache().put(token, "admin", 21600);

      return output({
        success: true,
        token: token
      });
    }

    // Open Google Sheet
    const sheet = SpreadsheetApp
      .openById(SPREADSHEET_ID)
      .getSheetByName(SHEET_NAME);

    if (!sheet) {
      throw new Error("Sheet not found. Check the sheet tab name.");
    }

    // Register Participant
    if (data.action === "register") {
      const registrationId = String(data.registrationId || "").trim();
      const name = String(data.name || "").trim();
      const email = String(data.email || "").trim();
      const phone = String(data.phone || "").trim();
      const event = String(data.event || "").trim();

      if (!registrationId || !name || !email || !phone || !event) {
        throw new Error("Please fill in all registration fields.");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Invalid email address.");
      }

      if (!/^\d{10}$/.test(phone)) {
        throw new Error("Enter a valid 10-digit phone number.");
      }

      // Check for duplicate registration ID
      const lastRow = sheet.getLastRow();

      if (lastRow > 1) {
        const existingIDs = sheet
          .getRange(2, 1, lastRow - 1, 1)
          .getDisplayValues()
          .flat();

        if (existingIDs.includes(registrationId)) {
          throw new Error("Registration ID already exists. Please try again.");
        }
      }

      const now = new Date();

      const date = Utilities.formatDate(
        now,
        Session.getScriptTimeZone(),
        "dd-MM-yyyy"
      );

      const time = Utilities.formatDate(
        now,
        Session.getScriptTimeZone(),
        "hh:mm:ss a"
      );

      sheet.appendRow([
        registrationId,
        name,
        email,
        phone,
        event,
        date,
        time
      ]);

      return output({
        success: true,
        message: "Registration successful.",
        registrationId: registrationId
      });
    }

    // Retrieve Registrations for Admin
    if (data.action === "getRegistrations") {
      const token = data.token;

      const validToken = token &&
        CacheService.getScriptCache().get(token) === "admin";

      if (!validToken) {
        return output({
          success: false,
          message: "Session expired. Please log in again."
        });
      }

      const rows = sheet.getDataRange().getDisplayValues();

      const registrations = rows.slice(1)
        .filter(row => row.some(cell => cell !== ""))
        .map(row => ({
          registrationId: row[0],
          name: row[1],
          email: row[2],
          phone: row[3],
          event: row[4],
          date: row[5],
          time: row[6]
        }));

      return output({
        success: true,
        registrations: registrations
      });
    }

    return output({
      success: false,
      message: "Unknown action."
    });

  } catch (error) {
    return output({
      success: false,
      message: error.message
    });
  }
}

// Return JSON Response
function output(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function testSpreadsheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log(sheet.getName());
}
