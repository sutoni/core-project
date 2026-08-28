function getCurrentEmployee() {
  const email = Session.getActiveUser().getEmail().toLowerCase();
  return rows_('EMPLOYEE').find(e => String(e.Email).toLowerCase() === email) || null;
}

function requireEmployee_() {
  const employee = getCurrentEmployee();
  if (!employee) throw new Error('Email Google Workspace Anda tidak terdaftar pada database employee.');
  return employee;
}

function isAdmin_() {
  const admins = (PropertiesService.getScriptProperties().getProperty(CONFIG.ADMIN_EMAILS_PROPERTY) || '').toLowerCase().split(',').map(s => s.trim());
  return admins.includes(Session.getActiveUser().getEmail().toLowerCase());
}
