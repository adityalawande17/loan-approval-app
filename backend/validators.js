const VALID_LANGUAGES = ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'English'];
const VALID_STATUSES  = ['pending', 'approved', 'rejected'];

function validateApplication(body) {
  const errors = [];
  const { name, mobile, amount, purpose, language } = body;

  if (!name || typeof name !== 'string' || name.trim().length < 2)
    errors.push('name must be at least 2 characters');

  if (!mobile || !/^\d{10}$/.test(mobile))
    errors.push('mobile must be exactly 10 digits');

  const amt = parseFloat(amount);
  if (!amount || isNaN(amt) || amt <= 0)
    errors.push('amount must be a positive number');

  if (!purpose || typeof purpose !== 'string' || purpose.trim().length < 3)
    errors.push('purpose must be at least 3 characters');

  if (!language || !VALID_LANGUAGES.includes(language))
    errors.push(`language must be one of: ${VALID_LANGUAGES.join(', ')}`);

  return errors;
}

function validateStatus(status) {
  if (!status || !VALID_STATUSES.includes(status))
    return `status must be one of: ${VALID_STATUSES.join(', ')}`;
  return null;
}

module.exports = { validateApplication, validateStatus, VALID_STATUSES };
