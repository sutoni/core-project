function checkIn(batchId) {
  const employee = requireEmployee_();
  const batch = rows_('BATCH').find(b => b.Batch_ID === batchId);
  if (!batch) throw new Error('Batch tidak ditemukan.');
  if (rows_('ATTENDANCE').some(a => a.Employee_ID === employee.Employee_ID && a.Batch_ID === batchId)) throw new Error('Anda sudah melakukan check-in.');
  append_('ATTENDANCE',{Employee_ID:employee.Employee_ID,Batch_ID:batchId,Attendance_Date:new Date(),CheckIn_Time:new Date(),Status:'Present'});
  updateRow_('LEARNING_PROGRESS',{Employee_ID:employee.Employee_ID,Batch_ID:batchId},{Attendance_Status:'Present',Workshop_Status:'Completed'});
  recalculateProgress_(employee.Employee_ID,batchId);
  return {ok:true,message:'Check-in berhasil dicatat.'};
}
