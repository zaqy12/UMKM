/**
 * Membuat hash bcrypt untuk password baru.
 * Pemakaian:  node scripts/hash-password.js "PasswordBaru123"
 */
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.error('Pemakaian: node scripts/hash-password.js "PasswordBaru123"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log(hash);
