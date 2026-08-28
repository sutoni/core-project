function doGet() {
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle(CONFIG.APP_NAME)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getAppData() {
  const employee = getCurrentEmployee();
  if (!employee) return { authorized: false, email: Session.getActiveUser().getEmail() };
  return {
    authorized: true,
    isAdmin: isAdmin_(),
    employee,
    programs: rows_('PROGRAM'),
    batches: getAvailableBatches(),
    learning: getMyLearning(employee.Employee_ID),
    dashboard: getDashboardData()
  };
}

function setupDatabase() {
  const spreadsheet = SpreadsheetApp.create('BisCuit Learning Database');
  PropertiesService.getScriptProperties().setProperty(CONFIG.SPREADSHEET_ID_PROPERTY, spreadsheet.getId());
  Object.entries(CONFIG.SHEETS).forEach(([name, headers]) => {
    const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
    sheet.clear();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#172554').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  });
  const first = spreadsheet.getSheets()[0];
  if (!CONFIG.SHEETS[first.getName()]) spreadsheet.deleteSheet(first);
  seedDemoData_();
  return spreadsheet.getUrl();
}

function seedDemoData_() {
  append_('PROGRAM', {Program_ID:'PRG-001',Program_Name:'BisCuit Digital Academy',Topic:'AI for Everyday Productivity',Description:'Workshop praktis untuk bekerja lebih cepat, aman, dan kreatif dengan AI.'});
  const now = new Date(), workshop = new Date(now.getTime() + 10 * 86400000);
  append_('BATCH', {Batch_ID:'BTH-001',Program_ID:'PRG-001',Batch_Name:'Batch 01',Registration_Start:now,Registration_End:new Date(now.getTime()+7*86400000),Workshop_Date:workshop,Workshop_Time:'09:00 - 12:00',Location:'Google Meet',Quota:30,Status:'Open',Trainer:'Digital Learning Team',Delivery_Mode:'Online',Material_URL:'https://drive.google.com'});
}
