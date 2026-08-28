function sendRegistrationConfirmation_(employee, batch) {
  const subject = 'BisCuit Registration Confirmed';
  const program = rows_('PROGRAM').find(item => item.Program_ID === batch.Program_ID) || {};
  const steps = ['Registration','Pre Test','Self Learning Material','Workshop','Attendance','Assignment / Post Test','Evaluation & Feedback','Completed'];
  const html = `<div style="font-family:Arial;color:#172554"><h2>${subject}</h2><p>Halo <b>${employee.Employee_Name}</b>, pendaftaran Anda telah dikonfirmasi.</p><table><tr><td>Topic</td><td><b>${program.Topic || program.Program_Name || '-'}</b></td></tr><tr><td>Batch</td><td>${batch.Batch_Name}</td></tr><tr><td>Workshop</td><td>${dateText_(batch.Workshop_Date)}</td></tr></table><h3>Learning journey</h3><p>${steps.join(' &rarr; ')}</p><p>Mohon selesaikan seluruh learning journey.</p></div>`;
  MailApp.sendEmail({to:employee.Email,subject,htmlBody:html,body:html.replace(/<[^>]+>/g,' ')});
}

function sendReminder_(employee, batch, type, pending) {
  const pre = type === 'PRE_WORKSHOP';
  const subject = pre ? 'BisCuit Learning Reminder' : 'BisCuit Post Workshop Reminder';
  const html = `<div style="font-family:Arial;color:#172554"><h2>${subject}</h2><p>Halo ${employee.Employee_Name},</p><p>${pre?'Persiapan workshop':'Learning journey'} Anda belum selesai:</p><ul>${pending.map(x=>`<li>${x}</li>`).join('')}</ul><p>Workshop: <b>${dateText_(batch.Workshop_Date)}</b></p><p>Silakan menyelesaikannya melalui portal BisCuit.</p></div>`;
  MailApp.sendEmail({to:employee.Email,subject,htmlBody:html,body:html.replace(/<[^>]+>/g,' ')});
}
