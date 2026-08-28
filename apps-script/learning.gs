function getMyLearning(employeeId) {
  const batches = rows_('BATCH'), programs = rows_('PROGRAM');
  return rows_('LEARNING_PROGRESS').filter(p => p.Employee_ID === employeeId).map(p => {
    const batch = batches.find(b => b.Batch_ID === p.Batch_ID) || {};
    return {...p, batch, program: programs.find(x => x.Program_ID === batch.Program_ID) || {}};
  });
}

function updateLearningActivity(batchId, activity, payload) {
  const employee = requireEmployee_();
  const allowed = {pretest:['PreTest_Status','PreTest_Start_Date','PreTest_Completion_Date','PreTest_Score'],selflearning:['SelfLearning_Status'],assignment:['Assignment_Status','Assignment_Submission_Date','PostTest_Score']};
  if (!allowed[activity]) throw new Error('Aktivitas tidak valid.');
  const safe = Object.fromEntries(Object.entries(payload).filter(([key]) => allowed[activity].includes(key)));
  updateRow_('LEARNING_PROGRESS',{Employee_ID:employee.Employee_ID,Batch_ID:batchId},safe);
  recalculateProgress_(employee.Employee_ID, batchId);
  return getMyLearning(employee.Employee_ID);
}

function recalculateProgress_(employeeId, batchId) {
  const progress = rows_('LEARNING_PROGRESS').find(p => p.Employee_ID === employeeId && p.Batch_ID === batchId);
  const complete = [true,progress.PreTest_Status==='Completed',progress.SelfLearning_Status==='Completed',progress.Workshop_Status==='Completed',progress.Attendance_Status==='Present',progress.Assignment_Status==='Completed',progress.Evaluation_Status==='Completed'];
  const percentage = Math.round(complete.filter(Boolean).length / complete.length * 100);
  updateRow_('LEARNING_PROGRESS',{Employee_ID:employeeId,Batch_ID:batchId},{Progress_Percentage:percentage,Overall_Status:percentage===100?'Completed':'In Progress'});
}

function submitEvaluation(batchId, form) {
  const employee = requireEmployee_();
  append_('EVALUATION',{Employee_ID:employee.Employee_ID,Batch_ID:batchId,Overall_Rating:form.overall,Trainer_Rating:form.trainer,Material_Rating:form.material,Workshop_Rating:form.workshop,Most_Useful_Learning:form.useful,Feedback:form.feedback,Suggestion:form.suggestion});
  updateRow_('LEARNING_PROGRESS',{Employee_ID:employee.Employee_ID,Batch_ID:batchId},{Evaluation_Status:'Completed'});
  recalculateProgress_(employee.Employee_ID,batchId);
  return {ok:true};
}
