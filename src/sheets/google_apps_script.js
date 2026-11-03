/**
 * =========================================================================================
 * GOOGLE APPS SCRIPT: QA AUTOMATION ENGINE (DUAL-PLATFORM & DYNAMIC SHEET SYNC)
 * Selaras dengan: MASTER QA TESTING STANDARD v3.1 & "Sekolah Bengkel Preview.xlsx"
 * 
 * Target Platform:
 * 1. Admin LMS:          https://lms.boostlab.id/          -> Sheet: "Test Case Admin" & "Error Report Admin"
 * 2. Portal Siswa/User:  https://sekolahbengkel.boostlab.id/ -> Sheet: "Test Case User"  & "Error Report User"
 * 
 * Karakteristik Engine:
 * - PURE ENGINE: Bersih tanpa hardcoded data test case di dalam kode script.
 * - DYNAMIC & ADAPTIVE: Mendeteksi struktur sheet, header, dan kolom secara otomatis.
 * - DUAL-DOMAIN ROUTER: Otomatis memetakan payload Admin ke "Test Case Admin" & User ke "Test Case User".
 * - BATCH & SINGLE SYNC: Mendukung pencatatan per-kasus maupun sinkronisasi ratusan kasus sekaligus (Batch).
 * - EVIDENCE ON ERROR ONLY v3.1: Evidence WAJIB KOSONG ("") jika Actual Result = [ Sesuai ] (PASS).
 * - READ-ONLY ERROR REPORT: Sheet Error Report dilindungi dari penulisan otomatis untuk menjaga audit QA.
 * =========================================================================================
 */

// Konfigurasi Nama Sheet Standar
const DEFAULT_SHEETS = {
  ADMIN_TC: "Test Case (Admin)",
  ADMIN_ERR: "Error Report (Admin)",
  USER_TC: "Test Case (User)",
  USER_ERR: "Error Report (User)",
  ALT_ADMIN_TC: "Test Case Admin",
  ALT_ADMIN_ERR: "Error Report Admin",
  ALT_USER_TC: "Test Case User",
  ALT_USER_ERR: "Error Report User",
  LEGACY_TC: "Test Case",
  LEGACY_ERR: "Error Report"
};

// Konfigurasi Default Baris Header & Data
const SCHEMA_CONFIG = {
  HEADER_ROW_TEST_CASE: 3,
  DATA_START_TEST_CASE: 4,
  HEADER_ROW_ERROR_REPORT: 7,
  DATA_START_ERROR_REPORT: 8,
};

// 20 Tipe Uji Standar MASTER QA TESTING STANDARD v3.1
const STANDARD_TEST_TYPES = [
  "Happy-Path", "Negative", "Edge-Case", "Integration", "Security / Role", "UI-UX", "Smoke",
  "Exploratory", "Functional", "API", "Data Integrity", "E2E", "Sanity", "Retest",
  "Regression", "Performance", "Compatibility", "Accessibility", "UAT", "Recovery"
];

// Pemetaan Nama Kolom Standar ke Properti Objek (Case-Insensitive)
const STANDARD_COLUMN_MAP = {
  "test case id": "testCaseId",
  "modul": "modul",
  "fitur": "fitur",
  "tipe uji": "tipeUji",
  "severity": "severity",
  "tujuan pengujian": "tujuanPengujian",
  "pre-condition": "preCondition",
  "test data": "testData",
  "test steps": "testSteps",
  "expected result": "expectedResult",
  "actual result": "actualResult",
  "evidence": "evidence"
};

/**
 * =========================================================================================
 * 1. RESOLVER CERDAS & HELPER STRUKTUR SHEET
 * =========================================================================================
 */

/**
 * Mendapatkan referensi sheet Test Case berdasarkan Mode atau Nama Sheet yang diminta
 */
function resolveTestCaseSheet(ss, requestedSheet, mode) {
  // 1. Jika nama sheet spesifik diberikan
  if (requestedSheet) {
    const s = ss.getSheetByName(requestedSheet);
    if (s) return s;
  }

  // 2. Normalisasi mode
  const m = (mode || "").toLowerCase().trim();

  // Mode User / Public / Siswa
  if (m === "user" || m === "public" || m === "siswa" || m === "student") {
    return ss.getSheetByName(DEFAULT_SHEETS.USER_TC) ||
           ss.getSheetByName(DEFAULT_SHEETS.ALT_USER_TC) ||
           findSheetByRegex(ss, /test.*case.*user|user.*test.*case/i) ||
           ss.getSheetByName(DEFAULT_SHEETS.LEGACY_TC) ||
           ss.getSheets()[0];
  }

  // Default: Mode Admin
  return ss.getSheetByName(DEFAULT_SHEETS.ADMIN_TC) ||
         ss.getSheetByName(DEFAULT_SHEETS.ALT_ADMIN_TC) ||
         findSheetByRegex(ss, /test.*case.*admin|admin.*test.*case/i) ||
         ss.getSheetByName(DEFAULT_SHEETS.LEGACY_TC) ||
         ss.getSheets()[0];
}

/**
 * Mendapatkan referensi sheet Error Report berdasarkan Mode (READ-ONLY)
 */
function resolveErrorReportSheet(ss, requestedSheet, mode) {
  if (requestedSheet) {
    const s = ss.getSheetByName(requestedSheet);
    if (s) return s;
  }

  const m = (mode || "").toLowerCase().trim();
  if (m === "user" || m === "public" || m === "siswa" || m === "student") {
    return ss.getSheetByName(DEFAULT_SHEETS.USER_ERR) ||
           ss.getSheetByName(DEFAULT_SHEETS.ALT_USER_ERR) ||
           findSheetByRegex(ss, /error.*report.*user|user.*error/i) ||
           ss.getSheetByName(DEFAULT_SHEETS.LEGACY_ERR);
  }

  return ss.getSheetByName(DEFAULT_SHEETS.ADMIN_ERR) ||
         ss.getSheetByName(DEFAULT_SHEETS.ALT_ADMIN_ERR) ||
         findSheetByRegex(ss, /error.*report.*admin|admin.*error/i) ||
         ss.getSheetByName(DEFAULT_SHEETS.LEGACY_ERR);
}

/**
 * Mencari sheet dengan ekspresi regex untuk toleransi variasi spasi / huruf
 */
function findSheetByRegex(ss, regex) {
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (regex.test(sheets[i].getName())) {
      return sheets[i];
    }
  }
  return null;
}

/**
 * Memetakan posisi indeks kolom header secara dinamis dari baris ke-3
 * Menjadikan script adaptif jika ada perubahan urutan kolom di masa depan
 */
function getColumnMapping(sheet, headerRow) {
  const lastCol = Math.max(sheet.getLastColumn(), 13);
  const headerValues = sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0];
  const colMap = {};

  for (let c = 0; c < headerValues.length; c++) {
    const headerText = (headerValues[c] || "").toString().toLowerCase().trim();
    for (const [pattern, propName] of Object.entries(STANDARD_COLUMN_MAP)) {
      if (headerText === pattern || headerText.includes(pattern)) {
        colMap[propName] = c + 1; // 1-indexed column
        break;
      }
    }
  }

  // Fallback standar jika header belum terbaca (Kolom B s/d M = 2 s/d 13)
  return {
    testCaseId: colMap.testCaseId || 2,
    modul: colMap.modul || 3,
    fitur: colMap.fitur || 4,
    tipeUji: colMap.tipeUji || 5,
    severity: colMap.severity || 6,
    tujuanPengujian: colMap.tujuanPengujian || 7,
    preCondition: colMap.preCondition || 8,
    testData: colMap.testData || 9,
    testSteps: colMap.testSteps || 10,
    expectedResult: colMap.expectedResult || 11,
    actualResult: colMap.actualResult || 12,
    evidence: colMap.evidence || 13,
  };
}

/**
 * =========================================================================================
 * 2. GET HANDLER: PEMBACAAN DATA, METRIK, DAN DIAGNOSTIK
 * =========================================================================================
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const params = e ? e.parameter : {};
    const action = params.action || "get_test_cases";
    const mode = (params.mode || "").toLowerCase().trim();

    // 1. HEALTH CHECK & PING
    if (action === "ping" || action === "status") {
      return createJsonResponse({
        status: "ok",
        version: "3.1.0-dynamic",
        timestamp: new Date().toISOString(),
        spreadsheetName: ss.getName(),
        sheets: ss.getSheets().map(s => s.getName())
      });
    }

    // 2. LIST SHEET AKTIF & DETEKSI STRUKTUR
    if (action === "list_sheets") {
      const sheetsList = ss.getSheets().map(s => {
        const name = s.getName();
        return {
          name: name,
          rows: s.getLastRow(),
          cols: s.getLastColumn(),
          type: name.toLowerCase().includes("error") ? "Error Report" : (name.toLowerCase().includes("test") ? "Test Case" : "Other")
        };
      });

      return createJsonResponse({
        status: "success",
        spreadsheetName: ss.getName(),
        totalSheets: sheetsList.length,
        sheets: sheetsList
      });
    }

    // 3. MEMBACA DAFTAR TEST CASE (Mendukung mode: 'admin', 'user', 'all', atau targetSheet)
    if (action === "get_test_cases") {
      if (mode === "all") {
        const adminSheet = resolveTestCaseSheet(ss, null, "admin");
        const userSheet = resolveTestCaseSheet(ss, null, "user");

        const adminCases = adminSheet ? readTestCasesFromSheet(adminSheet, params, "admin") : [];
        const userCases = userSheet ? readTestCasesFromSheet(userSheet, params, "user") : [];

        return createJsonResponse({
          status: "success",
          mode: "all",
          total: adminCases.length + userCases.length,
          data: {
            admin: adminCases,
            user: userCases,
            all: [...adminCases, ...userCases]
          }
        });
      }

      const targetSheet = resolveTestCaseSheet(ss, params.targetSheet, mode);
      if (!targetSheet) {
        return createJsonResponse({
          status: "error",
          message: `Sheet Test Case untuk mode '${mode || "admin"}' tidak ditemukan. Sheet yang tersedia: ${ss.getSheets().map(s => s.getName()).join(", ")}`
        });
      }

      const testCases = readTestCasesFromSheet(targetSheet, params, mode || (targetSheet.getName().includes("User") ? "user" : "admin"));
      return createJsonResponse({
        status: "success",
        sheet: targetSheet.getName(),
        mode: mode || (targetSheet.getName().includes("User") ? "user" : "admin"),
        total: testCases.length,
        data: testCases
      });
    }

    // 4. MEMBACA DAFTAR ERROR REPORT (READ-ONLY)
    if (action === "get_error_reports") {
      if (mode === "all") {
        const adminErrSheet = resolveErrorReportSheet(ss, null, "admin");
        const userErrSheet = resolveErrorReportSheet(ss, null, "user");

        const adminReports = adminErrSheet ? readErrorReportsFromSheet(adminErrSheet, "admin") : [];
        const userReports = userErrSheet ? readErrorReportsFromSheet(userErrSheet, "user") : [];

        return createJsonResponse({
          status: "success",
          mode: "all",
          access: "READ_ONLY",
          total: adminReports.length + userReports.length,
          data: {
            admin: adminReports,
            user: userReports,
            all: [...adminReports, ...userReports]
          }
        });
      }

      const errSheet = resolveErrorReportSheet(ss, params.targetSheet, mode);
      if (!errSheet) {
        return createJsonResponse({
          status: "error",
          message: `Sheet Error Report untuk mode '${mode || "admin"}' tidak ditemukan.`
        });
      }

      const reports = readErrorReportsFromSheet(errSheet, mode || "admin");
      return createJsonResponse({
        status: "success",
        sheet: errSheet.getName(),
        access: "READ_ONLY",
        mode: mode || "admin",
        total: reports.length,
        data: reports
      });
    }

    // 5. RINGKASAN METRIK TESTING
    if (action === "get_summary") {
      const adminSheet = resolveTestCaseSheet(ss, null, "admin");
      const userSheet = resolveTestCaseSheet(ss, null, "user");

      const adminMetrics = adminSheet ? calculateSheetMetrics(adminSheet) : null;
      const userMetrics = userSheet ? calculateSheetMetrics(userSheet) : null;

      const totalAll = (adminMetrics ? adminMetrics.total : 0) + (userMetrics ? userMetrics.total : 0);
      const passedAll = (adminMetrics ? adminMetrics.passed : 0) + (userMetrics ? userMetrics.passed : 0);
      const failedAll = (adminMetrics ? adminMetrics.failed : 0) + (userMetrics ? userMetrics.failed : 0);
      const blockedAll = (adminMetrics ? adminMetrics.blocked : 0) + (userMetrics ? userMetrics.blocked : 0);
      const pendingAll = (adminMetrics ? adminMetrics.pending : 0) + (userMetrics ? userMetrics.pending : 0);

      return createJsonResponse({
        status: "success",
        metrics: {
          admin: adminMetrics,
          user: userMetrics,
          overall: {
            totalTestCases: totalAll,
            passed: passedAll,
            failed: failedAll,
            blocked: blockedAll,
            pending: pendingAll,
            passRate: totalAll > 0 ? ((passedAll / totalAll) * 100).toFixed(1) + "%" : "0%"
          }
        }
      });
    }

    return createJsonResponse({ status: "error", message: `Action '${action}' tidak dikenali.` });

  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

/**
 * Helper Membaca Test Cases dari Sheet
 */
function readTestCasesFromSheet(sheet, params, domainTag) {
  const lastRow = sheet.getLastRow();
  if (lastRow < SCHEMA_CONFIG.DATA_START_TEST_CASE) return [];

  const colMap = getColumnMapping(sheet, SCHEMA_CONFIG.HEADER_ROW_TEST_CASE);
  const numRows = lastRow - SCHEMA_CONFIG.DATA_START_TEST_CASE + 1;
  const numCols = Math.max(...Object.values(colMap));
  const rawData = sheet.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, 1, numRows, numCols).getValues();

  const testCases = [];
  const filterModul = (params.modul || "").toLowerCase().trim();
  const filterStatus = (params.actualResult || params.status || "").trim();
  const filterTipe = (params.tipeUji || "").toLowerCase().trim();

  for (let i = 0; i < rawData.length; i++) {
    const row = rawData[i];
    const tcId = (row[colMap.testCaseId - 1] || "").toString().trim();
    if (!tcId) continue;

    const modul = (row[colMap.modul - 1] || "").toString().trim();
    const fitur = (row[colMap.fitur - 1] || "").toString().trim();
    const tipeUji = (row[colMap.tipeUji - 1] || "").toString().trim();
    const actualResult = (row[colMap.actualResult - 1] || "").toString().trim();
    const evidence = (row[colMap.evidence - 1] || "").toString().trim();

    // Filter
    if (filterModul && !modul.toLowerCase().includes(filterModul)) continue;
    if (filterTipe && !tipeUji.toLowerCase().includes(filterTipe)) continue;
    if (filterStatus) {
      if (filterStatus.toLowerCase() === "pending" && actualResult !== "") continue;
      if (filterStatus.toLowerCase() !== "pending" && !actualResult.includes(filterStatus)) continue;
    }

    testCases.push({
      domain: domainTag,
      sheet: sheet.getName(),
      row: SCHEMA_CONFIG.DATA_START_TEST_CASE + i,
      testCaseId: tcId,
      modul: modul,
      fitur: fitur,
      tipeUji: tipeUji,
      severity: (row[colMap.severity - 1] || "").toString().trim(),
      tujuanPengujian: (row[colMap.tujuanPengujian - 1] || "").toString().trim(),
      preCondition: (row[colMap.preCondition - 1] || "").toString().trim(),
      testData: (row[colMap.testData - 1] || "").toString().trim(),
      testSteps: (row[colMap.testSteps - 1] || "").toString().trim(),
      expectedResult: (row[colMap.expectedResult - 1] || "").toString().trim(),
      actualResult: actualResult,
      evidence: evidence
    });
  }

  return testCases;
}

/**
 * Helper Membaca Error Reports dari Sheet (READ-ONLY)
 */
function readErrorReportsFromSheet(sheet, domainTag) {
  const lastRow = sheet.getLastRow();
  if (lastRow < SCHEMA_CONFIG.DATA_START_ERROR_REPORT) return [];

  const numRows = lastRow - SCHEMA_CONFIG.DATA_START_ERROR_REPORT + 1;
  const values = sheet.getRange(SCHEMA_CONFIG.DATA_START_ERROR_REPORT, 2, numRows, 13).getValues();
  const reports = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const bugId = (row[0] || "").toString().trim();
    if (!bugId) continue;

    reports.push({
      domain: domainTag,
      sheet: sheet.getName(),
      row: SCHEMA_CONFIG.DATA_START_ERROR_REPORT + i,
      bugId: bugId,
      bugTitle: (row[1] || "").toString().trim(),
      moduleFeature: (row[2] || "").toString().trim(),
      severity: (row[3] || "").toString().trim(),
      priority: (row[4] || "").toString().trim(),
      environment: (row[5] || "").toString().trim(),
      stepsToReproduce: (row[6] || "").toString().trim(),
      expectedResult: (row[7] || "").toString().trim(),
      actualResult: (row[8] || "").toString().trim(),
      evidence: (row[9] || "").toString().trim(),
      status: (row[10] || "").toString().trim(),
      preCondition: (row[11] || "").toString().trim(),
      notes: (row[12] || "").toString().trim()
    });
  }

  return reports;
}

/**
 * Menghitung metrik pass/fail/pending per sheet
 */
function calculateSheetMetrics(sheet) {
  const colMap = getColumnMapping(sheet, SCHEMA_CONFIG.HEADER_ROW_TEST_CASE);
  const lastRow = sheet.getLastRow();
  let total = 0, passed = 0, failed = 0, pending = 0, blocked = 0;

  if (lastRow >= SCHEMA_CONFIG.DATA_START_TEST_CASE) {
    const numRows = lastRow - SCHEMA_CONFIG.DATA_START_TEST_CASE + 1;
    const tcIds = sheet.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, colMap.testCaseId, numRows, 1).getValues();
    const actualResults = sheet.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, colMap.actualResult, numRows, 1).getValues();

    for (let i = 0; i < tcIds.length; i++) {
      if (!tcIds[i][0]) continue;
      total++;
      const act = (actualResults[i][0] || "").toString().trim();
      if (act.includes("[ Sesuai ]")) passed++;
      else if (act.includes("[ Tidak Sesuai ]")) failed++;
      else if (act.toLowerCase().includes("blocked")) blocked++;
      else pending++;
    }
  }

  return {
    sheetName: sheet.getName(),
    total: total,
    passed: passed,
    failed: failed,
    blocked: blocked,
    pending: pending,
    passRate: total > 0 ? ((passed / total) * 100).toFixed(1) + "%" : "0%"
  };
}

/**
 * =========================================================================================
 * 3. POST HANDLER: PENCATATAN, IN-PLACE UPDATE, DAN BATCH SYNC
 * =========================================================================================
 */
function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let payload = {};

    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    const action = payload.action || "record_result";

    // 1. KEBIJAKAN KEAMANAN: Error Report bersifat READ-ONLY
    const reqSheetName = (payload.targetSheet || "").toString();
    if (reqSheetName.toLowerCase().includes("error report") || action.includes("error")) {
      return createJsonResponse({
        status: "forbidden",
        message: "Sheet 'Error Report' bersifat READ-ONLY. Penulisan otomatis dibatasi untuk menjaga integritas audit laporan bug."
      });
    }

    // 2. BATCH UPDATE CEPAT (Sinkronisasi Seluruh Test Suite dalam 1 Panggilan)
    if (action === "batch_update" || action === "sync_suite") {
      const records = payload.records || [];
      if (!Array.isArray(records) || records.length === 0) {
        return createJsonResponse({ status: "error", message: "Parameter 'records' wajib berupa array dan tidak boleh kosong." });
      }

      // Kelompokkan records berdasarkan target sheet
      const groupedBySheet = {};
      for (const rec of records) {
        const mode = (rec.mode || payload.mode || "").toLowerCase().trim();
        const sheet = resolveTestCaseSheet(ss, rec.targetSheet || payload.targetSheet, mode);
        const sName = sheet.getName();
        if (!groupedBySheet[sName]) {
          groupedBySheet[sName] = { sheet: sheet, records: [] };
        }
        groupedBySheet[sName].records.push(rec);
      }

      // Opsional: Bersihkan data lama jika diminta
      if (payload.clearExisting === true || action === "replace_all") {
        for (const [sheetName, group] of Object.entries(groupedBySheet)) {
          const sh = group.sheet;
          const lastR = sh.getLastRow();
          if (lastR >= SCHEMA_CONFIG.DATA_START_TEST_CASE) {
            sh.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, 2, lastR - SCHEMA_CONFIG.DATA_START_TEST_CASE + 1, 12).clearContent();
          }
        }
      }

      const results = {};
      let totalUpdated = 0;
      let totalCreated = 0;

      for (const [sheetName, group] of Object.entries(groupedBySheet)) {
        const stats = processBatchOnSheet(group.sheet, group.records);
        results[sheetName] = stats;
        totalUpdated += stats.updated;
        totalCreated += stats.created;
      }

      return createJsonResponse({
        status: "success",
        operation: "BATCH_SYNC_COMPLETED",
        totalProcessed: records.length,
        totalUpdated: totalUpdated,
        totalCreated: totalCreated,
        details: results
      });
    }

    // 3. PURGE BARIS LAMA (Menghapus baris lama yang sempat tercampur pada row 4-43)
    if (action === "purge_old_rows" || action === "delete_legacy_rows") {
      const mode = (payload.mode || "all").toLowerCase().trim();
      const rowsToDelete = parseInt(payload.rowCount || 40, 10);
      const startRow = parseInt(payload.startRow || 4, 10);
      const sheetsToPurge = [];

      if (mode === "all" || mode === "admin") sheetsToPurge.push(resolveTestCaseSheet(ss, null, "admin"));
      if (mode === "all" || mode === "user") sheetsToPurge.push(resolveTestCaseSheet(ss, null, "user"));

      let purgedCount = 0;
      for (const sh of sheetsToPurge) {
        if (!sh) continue;
        const lastRow = sh.getLastRow();
        if (lastRow >= startRow + rowsToDelete - 1) {
          sh.deleteRows(startRow, rowsToDelete);
          purgedCount++;
        }
      }

      return createJsonResponse({
        status: "success",
        operation: "PURGE_OLD_ROWS_COMPLETED",
        sheetsPurged: purgedCount,
        message: `Berhasil menghapus ${rowsToDelete} baris lama (Row ${startRow} s/d ${startRow + rowsToDelete - 1}) pada ${purgedCount} sheet.`
      });
    }

    // 3. CLEAN EVIDENCE UTILITY (Membersihkan kolom Evidence jika baris berstatus PASS)
    if (action === "clean_evidence") {
      const mode = (payload.mode || "all").toLowerCase().trim();
      const sheetsToClean = [];

      if (mode === "all" || mode === "admin") sheetsToClean.push(resolveTestCaseSheet(ss, null, "admin"));
      if (mode === "all" || mode === "user") sheetsToClean.push(resolveTestCaseSheet(ss, null, "user"));

      let totalCleaned = 0;
      for (const sh of sheetsToClean) {
        if (!sh) continue;
        const colMap = getColumnMapping(sh, SCHEMA_CONFIG.HEADER_ROW_TEST_CASE);
        const lastRow = sh.getLastRow();
        if (lastRow < SCHEMA_CONFIG.DATA_START_TEST_CASE) continue;

        const numRows = lastRow - SCHEMA_CONFIG.DATA_START_TEST_CASE + 1;
        const actualRange = sh.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, colMap.actualResult, numRows, 1);
        const evidenceRange = sh.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, colMap.evidence, numRows, 1);
        const actualVals = actualRange.getValues();
        const evidenceVals = evidenceRange.getValues();

        let modified = false;
        for (let i = 0; i < actualVals.length; i++) {
          if (actualVals[i][0] === "[ Sesuai ]" && evidenceVals[i][0] !== "") {
            evidenceVals[i][0] = "";
            totalCleaned++;
            modified = true;
          }
        }
        if (modified) {
          evidenceRange.setValues(evidenceVals);
        }
      }

      return createJsonResponse({
        status: "success",
        operation: "EVIDENCE_CLEANED",
        totalCellsCleaned: totalCleaned,
        message: `Berhasil mengosongkan ${totalCleaned} sel Evidence pada baris status [ Sesuai ] sesuai Standard v3.1.`
      });
    }

    // 4. RECORD HASIL TUNGGAL (In-Place Update atau Append Baru)
    if (action === "record_result" || action === "update_result") {
      const mode = (payload.mode || "").toLowerCase().trim();
      const sheet = resolveTestCaseSheet(ss, payload.targetSheet, mode);

      if (!sheet) {
        return createJsonResponse({
          status: "error",
          message: `Sheet Test Case untuk mode '${mode || "admin"}' tidak ditemukan pada spreadsheet.`
        });
      }

      const stats = processBatchOnSheet(sheet, [payload]);
      const isUpdated = stats.updated > 0;

      return createJsonResponse({
        status: "success",
        operation: isUpdated ? "UPDATED" : "CREATED",
        sheetTarget: sheet.getName(),
        testCaseId: payload.testCaseId,
        actualResult: payload.actualResult === "[ Sesuai ]" ? "[ Sesuai ]" : (payload.actualResult || "[ Tidak Sesuai ]"),
        evidence: payload.actualResult === "[ Sesuai ]" ? "Empty (Standard v3.1 Pass)" : "Recorded",
        message: `Test Case ${payload.testCaseId || ''} berhasil di-${isUpdated ? 'update' : 'tambahkan'} pada tab "${sheet.getName()}".`
      });
    }

    return createJsonResponse({ status: "error", message: `Action '${action}' tidak valid.` });

  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

/**
 * Engine Inti Pemrosesan Batch & Single Record ke Sheet Tertentu
 * Bekerja langsung di memori sebelum melakukan setValues() untuk performa maksimal
 */
function processBatchOnSheet(sheet, records) {
  const colMap = getColumnMapping(sheet, SCHEMA_CONFIG.HEADER_ROW_TEST_CASE);
  const lastRow = sheet.getLastRow();
  const numRowsExisting = lastRow >= SCHEMA_CONFIG.DATA_START_TEST_CASE
    ? lastRow - SCHEMA_CONFIG.DATA_START_TEST_CASE + 1
    : 0;

  // Baca daftar Test Case ID yang sudah ada untuk in-place update
  const existingMap = new Map();
  if (numRowsExisting > 0) {
    const idColValues = sheet.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, colMap.testCaseId, numRowsExisting, 1).getValues();
    for (let i = 0; i < idColValues.length; i++) {
      const id = (idColValues[i][0] || "").toString().trim().toUpperCase();
      if (id) {
        existingMap.set(id, SCHEMA_CONFIG.DATA_START_TEST_CASE + i);
      }
    }
  }

  let updatedCount = 0;
  const rowsToAppend = [];

  for (const rec of records) {
    const tcId = (rec.testCaseId || "").toString().trim();
    const statusRaw = (rec.status || "").toString().toUpperCase();

    // Standardisasi Actual Result v3.1
    const isPass = (statusRaw === "PASS" || statusRaw === "[ SESUAI ]" || rec.actualResult === "[ Sesuai ]");
    const isFail = (statusRaw === "FAIL" || statusRaw === "[ TIDAK SESUAI ]" || rec.actualResult === "[ Tidak Sesuai ]");
    const isBlocked = (statusRaw === "BLOCKED" || rec.actualResult === "Blocked");

    const actualResultFormatted = isPass
      ? "[ Sesuai ]"
      : (isFail ? "[ Tidak Sesuai ]" : (isBlocked ? "Blocked" : (rec.actualResult || "N/A")));

    // Standardisasi Evidence v3.1: EVIDENCE ON ERROR ONLY
    let evidenceFormatted = "";
    if (actualResultFormatted === "[ Tidak Sesuai ]") {
      evidenceFormatted = rec.evidence || rec.errorMessage || rec.notes || "Error assertion failed";
    } else if (actualResultFormatted === "Blocked" && rec.evidence) {
      evidenceFormatted = rec.evidence;
    } else {
      evidenceFormatted = ""; // MUTLAK KOSONG JIKA PASS
    }

    // Normalisasi Tipe Uji
    let tipeUjiFormatted = rec.tipeUji || "Happy-Path";
    const matchedType = STANDARD_TEST_TYPES.find(t => t.toLowerCase() === tipeUjiFormatted.toLowerCase());
    if (matchedType) tipeUjiFormatted = matchedType;

    // Periksa apakah Test Case ID ini sudah ada di sheet
    const targetRow = existingMap.get(tcId.toUpperCase());

    if (targetRow) {
      // IN-PLACE UPDATE BARIS YANG SUDAH ADA
      sheet.getRange(targetRow, colMap.actualResult).setValue(actualResultFormatted);
      sheet.getRange(targetRow, colMap.evidence).setValue(evidenceFormatted);

      if (rec.modul) sheet.getRange(targetRow, colMap.modul).setValue(rec.modul);
      if (rec.fitur) sheet.getRange(targetRow, colMap.fitur).setValue(rec.fitur);
      if (rec.tipeUji) sheet.getRange(targetRow, colMap.tipeUji).setValue(tipeUjiFormatted);
      if (rec.severity) sheet.getRange(targetRow, colMap.severity).setValue(rec.severity);
      if (rec.tujuanPengujian) sheet.getRange(targetRow, colMap.tujuanPengujian).setValue(rec.tujuanPengujian);
      if (rec.preCondition) sheet.getRange(targetRow, colMap.preCondition).setValue(rec.preCondition);
      if (rec.testData) sheet.getRange(targetRow, colMap.testData).setValue(rec.testData);
      if (rec.testSteps) sheet.getRange(targetRow, colMap.testSteps).setValue(rec.testSteps);
      if (rec.expectedResult) sheet.getRange(targetRow, colMap.expectedResult).setValue(rec.expectedResult);

      updatedCount++;
    } else {
      // SIAPKAN BARIS BARU UNTUK DI-APPEND
      const rowArr = new Array(12).fill("");
      rowArr[0] = tcId || `TC-AUTO-${Date.now().toString().slice(-4)}`; // Col B
      rowArr[1] = rec.modul || "Modul Pengujian";                      // Col C
      rowArr[2] = rec.fitur || "Fitur Pengujian";                      // Col D
      rowArr[3] = tipeUjiFormatted;                                    // Col E
      rowArr[4] = rec.severity || "Critical";                          // Col F
      rowArr[5] = rec.tujuanPengujian || rec.scenario || "-";          // Col G
      rowArr[6] = rec.preCondition || "Kredensial valid";              // Col H
      rowArr[7] = rec.testData || "-";                                 // Col I
      rowArr[8] = rec.testSteps || "1. Akses sistem\n2. Verifikasi";   // Col J
      rowArr[9] = rec.expectedResult || "Sesuai spesifikasi";          // Col K
      rowArr[10] = actualResultFormatted;                              // Col L
      rowArr[11] = evidenceFormatted;                                  // Col M

      rowsToAppend.push(rowArr);
      // Daftarkan ke map agar tidak terduplikasi jika ada item ID sama dalam satu batch
      existingMap.set(rowArr[0].toUpperCase(), (lastRow < SCHEMA_CONFIG.DATA_START_TEST_CASE ? SCHEMA_CONFIG.DATA_START_TEST_CASE : lastRow + 1) + rowsToAppend.length - 1);
    }
  }

  // Tulis seluruh baris baru sekaligus dengan setValues (High Performance)
  let createdCount = 0;
  if (rowsToAppend.length > 0) {
    const startAppendRow = Math.max(lastRow + 1, SCHEMA_CONFIG.DATA_START_TEST_CASE);
    sheet.getRange(startAppendRow, 2, rowsToAppend.length, 12).setValues(rowsToAppend);
    createdCount = rowsToAppend.length;
  }

  return { updated: updatedCount, created: createdCount };
}

/**
 * =========================================================================================
 * 4. GOOGLE SPREADSHEET UI MENU & MACROS
 * =========================================================================================
 */

/**
 * Otomatis menambahkan menu interaktif di Google Spreadsheet saat dibuka
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu("🛠️ QA Automation")
    .addItem("📊 Hitung Ringkasan Metrik (Pass Rate)", "menuShowSummary")
    .addItem("🧹 Bersihkan Evidence Baris PASS (v3.1)", "menuCleanEvidence")
    .addItem("🗑️ Bersihkan 40 Baris Lama yang Tercampur (Row 4-43)", "menuPurgeOldMixedData")
    .addSeparator()
    .addItem("📋 Format Ulang Validasi Dropdown Tipe Uji", "menuApplyDataValidations")
    .addToUi();
}

/**
 * Menu: Menampilkan popup ringkasan metrik pengujian
 */
function menuShowSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const adminSheet = resolveTestCaseSheet(ss, null, "admin");
  const userSheet = resolveTestCaseSheet(ss, null, "user");

  const a = adminSheet ? calculateSheetMetrics(adminSheet) : { total: 0, passed: 0, failed: 0, passRate: "0%" };
  const u = userSheet ? calculateSheetMetrics(userSheet) : { total: 0, passed: 0, failed: 0, passRate: "0%" };

  const total = a.total + u.total;
  const passed = a.passed + u.passed;
  const rate = total > 0 ? ((passed / total) * 100).toFixed(1) + "%" : "0%";

  const msg = [
    `📊 RINGKASAN BASELINE TESTING v3.1`,
    `----------------------------------------`,
    `🏛️ Admin LMS (${a.sheetName}):`,
    `   • Total: ${a.total} | Passed: ${a.passed} | Failed: ${a.failed} (${a.passRate})`,
    ``,
    `🎓 Portal Siswa (${u.sheetName}):`,
    `   • Total: ${u.total} | Passed: ${u.passed} | Failed: ${u.failed} (${u.passRate})`,
    `----------------------------------------`,
    `✨ TOTAL KESELURUHAN: ${total} Test Cases`,
    `📈 OVERALL PASS RATE: ${rate}`,
    `🔒 Evidence Policy: Kosong pada status [ Sesuai ]`
  ].join("\n");

  SpreadsheetApp.getUi().alert("Ringkasan QA Automation", msg, SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Menu: Membersihkan sel Evidence pada semua baris yang berstatus PASS
 */
function menuCleanEvidence() {
  const res = doPost({ parameter: { action: "clean_evidence", mode: "all" } });
  const resultObj = JSON.parse(res.getContent());
  SpreadsheetApp.getUi().alert("Pembersihan Evidence Selesai", resultObj.message, SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Menu: Membersihkan 40 baris lama yang sempat tercampur pada awal pengujian (Row 4 s/d 43)
 */
function menuPurgeOldMixedData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const confirm = ui.alert(
    "Konfirmasi Pembersihan Baris Lama",
    "Apakah Anda yakin ingin menghapus 40 baris lama yang sempat tercampur (Row 4 s/d 43) pada sheet Admin dan User agar data baru rapi di posisi atas?",
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  const adminSheet = resolveTestCaseSheet(ss, null, "admin");
  const userSheet = resolveTestCaseSheet(ss, null, "user");

  let cleaned = 0;
  [adminSheet, userSheet].forEach(sheet => {
    if (sheet && sheet.getLastRow() >= 44) {
      sheet.deleteRows(4, 40);
      cleaned++;
    }
  });

  ui.alert("Selesai", `Berhasil menghapus 40 baris lama pada ${cleaned} sheet. Data baseline baru sekarang berada di baris ke-4.`, ui.ButtonSet.OK);
}

/**
 * Menu: Menerapkan Dropdown Validasi Tipe Uji (20 opsi) & Actual Result pada kolom E & L
 */
function menuApplyDataValidations() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = [resolveTestCaseSheet(ss, null, "admin"), resolveTestCaseSheet(ss, null, "user")];

  const typeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STANDARD_TEST_TYPES, true)
    .setAllowInvalid(false)
    .build();

  const resultRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["[ Sesuai ]", "[ Tidak Sesuai ]", "Blocked", "N/A"], true)
    .setAllowInvalid(false)
    .build();

  for (const s of sheets) {
    if (!s) continue;
    // Terapkan ke 100 baris pertama (Kolom E: Tipe Uji, Kolom L: Actual Result)
    s.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, 5, 100, 1).setDataValidation(typeRule);
    s.getRange(SCHEMA_CONFIG.DATA_START_TEST_CASE, 12, 100, 1).setDataValidation(resultRule);
  }

  SpreadsheetApp.getUi().alert("Sukses", "Data validation untuk 20 Tipe Uji & Actual Result berhasil diterapkan ke seluruh sheet Test Case!", SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Helper JSON Response
 */
function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
