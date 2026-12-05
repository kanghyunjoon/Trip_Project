// 201935216 김동현

var mysql = require('mysql');

var db = mysql.createConnection({
    host: 'localhost', // DB서버 IP주소
    port: 3306, // DB서버 Port주소
    user: 'dbid233', // DB접속 아이디
    password: 'dbpass233', // DB암호
    database: 'db23317', //사용할 DB명
});
db.connect();
module.exports = db;    
