const express = require('express');
const app = express();
const path = require('path');
const util = require('util');
const { spawn } = require('child_process');

// Set the view engine to EJS
app.set('view engine', 'ejs');

// Specify the views directory
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

app.use(express.json());
var cors = require('cors');
app.use(cors());

var db = require('./lib/db');

var session = require('express-session');
var MySqlStore = require('express-mysql-session')(session);
var option = {
    host: 'localhost', // DB서버 IP주소
    port: 3306, // DB서버 Port주소
    user: 'dbid233', // DB접속 아이디
    password: 'dbpass233', // DB암호
    database: 'db23317', //사용할 DB명
};


//데이터베이스와 학습모델 연결

// 예측 결과를 Destinations 테이블에 저장

  // 요청 처리
app.post('/predict', async (req, res) => {
    try {
      const data = await getDataFromDatabase();
      const prediction = await runPythonScript(data);
      await savePredictionToDatabase(prediction);
      res.json({ prediction });
    } catch (error) {
      console.error(error);
      res.status(500).send('Internal Server Error');
    }
  });

////////////////////////////////////////////

// 루트 URL에 대한 GET 요청 처리
app.get('/model', (req, res) => {
    db.query('SELECT SIDO,GUNGU,TRAVEL_MISSION_PRIORITY, GENDER, AGE_GRP,INCOME,TRAVEL_STYL_1,TRAVEL_STYL_2,TRAVEL_STYL_3,TRAVEL_STYL_4,TRAVEL_STYL_5,TRAVEL_STYL_6,TRAVEL_STYL_7,TRAVEL_STYL_8,TRAVEL_MOTIVE_1,TRAVEL_NUM,TRAVEL_COMPANIONS_NUM FROM profile',(error, results)=>{
        var context = {
            results : results
        }
        res.render('index3',context);
        console.log(context);
    })

});
function getDataFromDatabase(){
    return new Promise((resolve,reject)=>{
        db.query('SELECT SIDO,GUNGU,TRAVEL_MISSION_PRIORITY, GENDER, AGE_GRP,INCOME,TRAVEL_STYL_1,TRAVEL_STYL_2,TRAVEL_STYL_3,TRAVEL_STYL_4,TRAVEL_STYL_5,TRAVEL_STYL_6,TRAVEL_STYL_7,TRAVEL_STYL_8,TRAVEL_MOTIVE_1,TRAVEL_NUM,TRAVEL_COMPANIONS_NUM FROM profile',(error, results, fields) => {
            if (error){
                reject(error);
            }else{
                resolve(JSON.stringify(results));
            }
        });
    })
}
function savePredictionToDatabase(prediction) {
    return new Promise((resolve, reject) => {
      const query = 'INSERT INTO Destinations (name) VALUES (?)';
      db.query(query, [prediction], (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  }
// 사용자 입력을 처리하는 POST 라우트
app.post('/model/predict', (req, res) => {
  const data = req.body;
  const pythonProcess = spawn('python', ['./model/predict.py', JSON.stringify(data)]);

  let scriptOutput = "";
  pythonProcess.stdout.on('data', (data) => {
    const decodedData = data.toString('utf-8');
    //console.log("Debug after receiving from Python:", decodedData);
    scriptOutput += decodedData;//콘솔로그 출력
  });

  pythonProcess.stderr.on('data', (data) => {
      console.error(`stderr: ${data}`);
      if (!res.headersSent) {
          res.status(500).send(`Python script error: ${data}`);
      }
  });

  pythonProcess.on('close', (code) => {
      if (code === 0 && !res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.send(scriptOutput);
      }
  });
});
//////////////////////////////////////////

var sessionStore = new MySqlStore(option);
app.use(session({
      secret : 'keyboard cat',
      resave : false,
      saveUninitialized : true,
      store : sessionStore
}));

// body parser
var bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({extended: true}));

const queryAsync = util.promisify(db.query).bind(db);

function authIsOwner(req,res) {
    if(req.session.is_logined){
        return true;
    }
    else {
        return false
    }
}

app.listen(60032, function(){
    console.log('listen on 60032')
})

app.get('/', function (req,res) {
    var isOwner = authIsOwner(req,res);
    if (isOwner){
        if(req.session.class === '01'){
            var context = {
                who : req.session.name,
                loginid : req.session.loginid,
                logined : 'YES'
            };
            res.render('manager', context);
        }else if(req.session.class ==='02'){
            var context = {
                who : req.session.name,
                loginid : req.session.loginid,
                logined : 'YES'
            };
            res.render('index1', context);
        }
    }else{
        var context = {
            who : req.session.name,
            loginid : req.session.loginid,
            logined : 'NO'
        };
        res.render('index1', context);
    }
});

app.get('/login', function(req,res){
    res.render('login1');
})

app.post('/login_process', function(req,res){
    var post = req.body;

    db.query('select count(*) as num from user where loginid = ? and password = ?',[post.id,post.pwd], (error, results)=>{
        if(results[0].num === 1){
            db.query('select name, class, loginid from user where loginid = ? and password = ?',[post.id, post.pwd], (error, result)=>{
                req.session.is_logined = true;
                req.session.name = result[0].name
                req.session.class = result[0].class
                req.session.loginid = result[0].loginid
                res.redirect('/');
            })
        }
        else {
            req.session.is_logined = false;
            req.session.name = '손님';
            req.session.class = '99';
            req.session.loginid = '';
            res.redirect('/');
        }
    })

})

app.get('/logout_process',(req,res)=>{
    req.session.destroy((err)=>{
        res.redirect('/');
    }) 
});

app.get('/signpage', function(req,res){
    res.render('signup');
})

app.post('/signpage_process', function(req,res){
    var post = req.body;
    
    db.query('insert into user (loginid, password, name, class) values(?, ?, ?, ?)',
    [post.loginid, post.pwd, post.name, '02'], (err,result)=>{
        if (err) {
            console.error(err);
            // 업데이트 실패 처리
            res.status(500).send("입력에 실패했습니다.");
        } else {
            // 업데이트 성공 시 리다이렉트
            res.redirect('/login1');
        }
    })
})

app.get('/mypage', function(req,res){
    res.render('mypage1');
})

app.post('/mypage', function(req,res){
    // 클라이언트에서 전송한 데이터
  const formData = req.body;
  var loginid = req.session.loginid;

  console.log(formData,loginid);

  // 여행 성향 1부터 8까지의 값
  const travelStyleValues = [];
  for (let i = 1; i <= 8; i++) {
    travelStyleValues.push(formData['TRAVEL_STYL_' + i]);
  }

  // 여행 목적 값
  const travelMotiveValue = formData['travelMotive'];

  // 여행 우선순위 목적 값
  const travelPriorityMotiveValue = formData['travelPriorityMotive'];

  // 여행 성향, 목적, 우선순위 등을 데이터베이스에 저장하는 코드
  const sql = `
    INSERT INTO profile (loginid, sido, gungu,TRAVEL_MISSION_PRIORITY, gender, AGE_GRP, income, travel_styl_1, travel_styl_2, travel_styl_3, travel_styl_4, travel_styl_5, travel_styl_6, travel_styl_7, travel_styl_8, TRAVEL_MOTIVE_1, travel_num, travel_companions_num)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const values = [
    loginid,
    formData.SIDO,
    formData.GUNGU,
    travelPriorityMotiveValue,
    formData.GENDER,
    formData.AGE,
    formData.INCOME,
    ...travelStyleValues,
    travelMotiveValue,
    formData.TRAVEL_NUM,
    formData.TRAVEL_COMPANIONS_NUM, 
  ];

  db.query(sql, values, function(error, results, fields) {
    if (error) {
        console.error(error);
        // 업데이트 실패 처리
        res.status(500).send("입력에 실패했습니다.");
    } else {
        // 업데이트 성공 시 리다이렉트
        res.redirect('/');
    }
  });

})


app.get('/review', function(req, res) {
    // Fetch data from the database using JOIN operation
    const query = `
        SELECT 
            SD.schedule_id,
            D.name AS destination_name,
            TS.name AS schedule_name,
            TS.loginid
        FROM ScheduleDestinations SD
        JOIN Destinations D ON SD.destination_id = D.destination_id
        JOIN TravelSchedules TS ON SD.schedule_id = TS.schedule_id
        WHERE TS.loginid = ? order by SD.order_index
    `;

    db.query(query, [req.session.loginid], function(err, scheduleData) {
        if (err) {
            // Handle error
            console.error(err);
            res.status(500).send('Internal Server Error');
            return;
        }

        // Organize data for rendering
        var organizedData = organizeDataForRendering(scheduleData);
        console.log(organizedData);

        // Render the review1.ejs file and pass organizedData as a variable
        res.render('review', { organizedData: organizedData }); // 수정된 부분

    });
});

function organizeDataForRendering(scheduleData) {
    // Create an object to store organized data
    var organizedData = {
        loginid: scheduleData.length > 0 ? scheduleData[0].loginid : null,
        schedules: []
    };

    // Organize the data
    scheduleData.forEach(function(schedule) {
        // Check if the schedule already exists in the organizedData
        var existingSchedule = organizedData.schedules.find(s => s.schedule_id === schedule.schedule_id);

        if (!existingSchedule) {
            // If the schedule does not exist, create a new one
            existingSchedule = {
                schedule_id: schedule.schedule_id,
                schedule_name: schedule.schedule_name,
                destinations: []
            };
            organizedData.schedules.push(existingSchedule);
        }

        // Add the destination to the existing schedule
        existingSchedule.destinations.push({
            destination_name: schedule.destination_name
        });
    });

    return organizedData;
}


app.get('/schedule', function (req, res) {
    // Fetch marker data from the database
    db.query('SELECT * FROM Destinations', function (err, markerData) {
        if (err) {
            // Handle error
            console.error(err);
            res.status(500).send('Internal Server Error');
            return;
        }
        var context = {
            markerData : markerData,
            loginid : req.session.loginid
        };

        // Render the schedule.ejs file and pass markerData as a variable
        res.render('schedule', context);
    });
});  
app.post('/schedule', function (req, res) {
    // Assuming you have a MySQL connection pool named 'pool'
    const { loginid, destination_id } = req.body;
  
    // Check if loginid and destination_id are arrays
    if (Array.isArray(loginid) && Array.isArray(destination_id)) {
      // Get the current count of records in the UserDestinations table
      db.query('SELECT COUNT(*) as count FROM UserDestinations', (countError, countResults) => {
        if (countError) {
          console.error(countError);
          res.status(500).send('Internal Server Error');
          return;
        }
  
        const currentCount = countResults[0].count;
  
        // Iterate over the arrays and perform the insert operation
        loginid.forEach((loginId, index) => {
          const destId = destination_id[index];
          const insertOrder = currentCount + index + 1; // Set insert_order based on current count and index
  
          db.query('INSERT INTO UserDestinations (loginid, destination_id, insert_order) VALUES (?, ?, ?)', [loginId, destId, insertOrder], (error, results) => {
            if (error) {
              console.error(error);
            } else {
              console.log(`Inserted: loginid=${loginId}, destination_id=${destId}, insert_order=${insertOrder}`);
            }
          });
        });
  
        res.redirect('/review');
      });
    } else {
      res.status(400).send('Invalid data format');
    }
  });

app.get('/theme', function(req,res){
    res.render('theme');
})

app.get('/community/:sdId', function(req,res){
    var sdId = req.params.sdId;

    if (!sdId) {
        // If sdId is not provided, handle it accordingly
        res.status(400).send('Bad Request');
        return;
    }

    // Fetch destinations for the given sdId from the database
    const query = `
        SELECT 
            SD.schedule_id,
            TS.name AS schedule_name,
            D.name AS destination_name,
            D.latitude,
            D.longitude
        FROM ScheduleDestinations SD
        JOIN Destinations D ON SD.destination_id = D.destination_id
        JOIN TravelSchedules TS ON SD.schedule_id = TS.schedule_id
        WHERE SD.schedule_id = ? order by SD.order_index
    `;

    db.query(query, [sdId], function(err, markerData) {
        if (err) {
            // Handle error
            console.error(err);
            res.status(500).send('Internal Server Error');
            return;
        }

        // Render the community1.ejs file and pass destinationData as a variable
        res.render('community', { markerData: markerData, loginid: req.session.loginid });
    });
})

app.get('/write', function(req, res) {
    db.query(
        `SELECT * FROM UserDestinations
        LEFT JOIN Destinations ON UserDestinations.destination_id = Destinations.destination_id
        WHERE UserDestinations.loginid = ? ORDER BY insert_order`,
        [req.session.loginid],
        (err, results) => {
            var context = {
                results: results,
                loginid: req.session.loginid
            };
            console.log(context);
            res.render('write1', context);
        }
    );
});

app.post('/write_process', async function(req, res) {
    try {
        var post = req.body;

        // Insert into TravelSchedules table
        const travelResults = await queryAsync(
            'INSERT INTO TravelSchedules (loginid, name, content) VALUES (?, ?, ?)',
            [post.loginid, post.title, post.content]
        );

        // Get the inserted schedule_id
        var scheduleId = travelResults.insertId;

        // Get destination_ids from the form
        var destinationIds = req.body.destination_id;

        // Use map to create an array of arrays with scheduleId, destinationId, and increasing order_index
        var values = destinationIds.map((destId, index) => [scheduleId, destId, index + 1]);

        // Insert into ScheduleDestinations table
        await queryAsync(
            'INSERT INTO ScheduleDestinations (schedule_id, destination_id, order_index) VALUES ?',
            [values]
        );

        // Successfully inserted into both tables
        res.redirect('/review'); // Redirect to the desired page
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});