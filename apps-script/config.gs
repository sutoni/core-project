const CONFIG = Object.freeze({
  SPREADSHEET_ID_PROPERTY: 'BISCUIT_SPREADSHEET_ID',
  APP_NAME: 'BisCuit Learning Registration & Journey',
  ADMIN_EMAILS_PROPERTY: 'BISCUIT_ADMIN_EMAILS',
  REMINDER_HOUR: 8,
  SHEETS: {
    EMPLOYEE: ['Employee_ID','Employee_Name','Email','Company','Department','Position'],
    PROGRAM: ['Program_ID','Program_Name','Topic','Description'],
    BATCH: ['Batch_ID','Program_ID','Batch_Name','Registration_Start','Registration_End','Workshop_Date','Workshop_Time','Location','Quota','Status','Trainer','Delivery_Mode','Material_URL'],
    REGISTRATION: ['Registration_ID','Employee_ID','Email','Batch_ID','Registration_Date','Registration_Status'],
    LEARNING_PROGRESS: ['Employee_ID','Batch_ID','PreTest_Status','PreTest_Start_Date','PreTest_Completion_Date','PreTest_Score','SelfLearning_Status','Workshop_Status','Attendance_Status','Assignment_Status','Assignment_Submission_Date','PostTest_Score','Evaluation_Status','Overall_Status','Progress_Percentage'],
    ATTENDANCE: ['Employee_ID','Batch_ID','Attendance_Date','CheckIn_Time','Status'],
    EVALUATION: ['Employee_ID','Batch_ID','Overall_Rating','Trainer_Rating','Material_Rating','Workshop_Rating','Most_Useful_Learning','Feedback','Suggestion'],
    REMINDER_LOG: ['Employee_ID','Batch_ID','Reminder_Type','Sent_Date','Status']
  }
});

function db_() {
  const id = PropertiesService.getScriptProperties().getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  if (!id) throw new Error('Database belum disiapkan. Jalankan setupDatabase().');
  return SpreadsheetApp.openById(id);
}

function rows_(sheetName) {
  const values = db_().getSheetByName(sheetName).getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values.shift();
  return values.filter(r => r.some(Boolean)).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
}

function append_(sheetName, object) {
  const sheet = db_().getSheetByName(sheetName);
  const headers = CONFIG.SHEETS[sheetName];
  sheet.appendRow(headers.map(h => object[h] === undefined ? '' : object[h]));
}

function updateRow_(sheetName, keys, patch) {
  const sheet = db_().getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const index = data.findIndex((row, i) => i > 0 && Object.keys(keys).every(k => String(row[headers.indexOf(k)]) === String(keys[k])));
  if (index < 0) throw new Error('Data tidak ditemukan.');
  Object.entries(patch).forEach(([key, value]) => sheet.getRange(index + 1, headers.indexOf(key) + 1).setValue(value));
}

function dateText_(value) {
  return value ? Utilities.formatDate(new Date(value), Session.getScriptTimeZone(), 'dd MMM yyyy') : '-';
}
