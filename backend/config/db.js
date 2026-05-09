const mysql = require('mysql2');

console.log('🔌 Attempting database connection...');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'lab_db',
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error('\n❌ CONNECTION FAILED');
        console.error('Error Code:', err.code);
        console.error('Error Message:', err.message);
        
        if (err.code === 'ECONNREFUSED') {
            console.log('\n💡 FIX: XAMPP MySQL is not running. Start it from XAMPP Control Panel.');
        }
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.log('\n💡 FIX: Database "lab_db" does not exist. Create it in phpMyAdmin.');
        }
        if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n💡 FIX: Wrong username/password. XAMPP default is root/(empty).');
        }
        return;
    }
    console.log('✅ Database Connected Successfully');
});

module.exports = db;