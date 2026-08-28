function getAvailableBatches() {
  const now = new Date();
  const registrations = rows_('REGISTRATION');
  return rows_('BATCH').filter(batch => {
    const count = registrations.filter(r => r.Batch_ID === batch.Batch_ID).length;
    return batch.Status === 'Open' && now >= new Date(batch.Registration_Start) && now <= new Date(batch.Registration_End) && count < Number(batch.Quota);
  });
}

function registerForBatch(batchId) {
  const employee = requireEmployee_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Sistem sibuk, silakan coba lagi.');
  return registerLocked_(employee, batchId, lock);
}

function registerLocked_(employee, batchId, lock) {
  try {
    const batch = getAvailableBatches().find(b => b.Batch_ID === batchId);
    if (!batch) throw new Error('Batch tidak tersedia atau kuota telah penuh.');
    if (rows_('REGISTRATION').some(r => r.Employee_ID === employee.Employee_ID && r.Batch_ID === batchId)) throw new Error('Anda sudah terdaftar pada batch ini.');
    append_('REGISTRATION', {Registration_ID: Utilities.getUuid(),Employee_ID:employee.Employee_ID,Email:employee.Email,Batch_ID:batchId,Registration_Date:new Date(),Registration_Status:'Confirmed'});
    append_('LEARNING_PROGRESS', {Employee_ID:employee.Employee_ID,Batch_ID:batchId,PreTest_Status:'Not Started',SelfLearning_Status:'Not Started',Workshop_Status:'Not Started',Attendance_Status:'Not Started',Assignment_Status:'Not Started',Evaluation_Status:'Not Started',Overall_Status:'In Progress',Progress_Percentage:14});
    sendRegistrationConfirmation_(employee, batch);
    return {ok:true, message:'Registrasi berhasil. Konfirmasi telah dikirim ke email Anda.'};
  } finally { lock.releaseLock(); }
}
