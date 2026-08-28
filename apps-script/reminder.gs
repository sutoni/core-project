function installDailyReminderTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'runDailyReminders').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('runDailyReminders').timeBased().everyDays(1).atHour(CONFIG.REMINDER_HOUR).create();
}

function runDailyReminders() {
  const employees = rows_('EMPLOYEE'), batches = rows_('BATCH'), logs = rows_('REMINDER_LOG');
  rows_('LEARNING_PROGRESS').forEach(progress => {
    const employee = employees.find(e => e.Employee_ID === progress.Employee_ID);
    const batch = batches.find(b => b.Batch_ID === progress.Batch_ID);
    if (!employee || !batch || progress.Overall_Status === 'Completed') return;
    const before = new Date() < new Date(batch.Workshop_Date);
    const pending = before
      ? [['PreTest_Status','Pre Test'],['SelfLearning_Status','Self Learning']].filter(x => progress[x[0]] !== 'Completed').map(x=>x[1])
      : [['Assignment_Status','Assignment / Post Test'],['Evaluation_Status','Evaluation']].filter(x => progress[x[0]] !== 'Completed').map(x=>x[1]);
    const type = before ? 'PRE_WORKSHOP' : 'POST_WORKSHOP';
    const today = Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');
    if (!pending.length || logs.some(l => l.Employee_ID===progress.Employee_ID && l.Batch_ID===progress.Batch_ID && l.Reminder_Type===type && Utilities.formatDate(new Date(l.Sent_Date),Session.getScriptTimeZone(),'yyyy-MM-dd')===today)) return;
    try { sendReminder_(employee,batch,type,pending); append_('REMINDER_LOG',{Employee_ID:employee.Employee_ID,Batch_ID:batch.Batch_ID,Reminder_Type:type,Sent_Date:new Date(),Status:'Sent'}); }
    catch (error) { append_('REMINDER_LOG',{Employee_ID:employee.Employee_ID,Batch_ID:batch.Batch_ID,Reminder_Type:type,Sent_Date:new Date(),Status:'Failed: '+error.message}); }
  });
}
