const cors = require("cors");
const express = require("express");
const bcrypt = require("bcrypt");
const fs = require("fs");

const app = express();
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

const USER_FILE = "users.json";


// Nutzer laden
function loadUsers(){
    return JSON.parse(fs.readFileSync(USER_FILE));
}


// Nutzer speichern
function saveUsers(users){
    fs.writeFileSync(
        USER_FILE,
        JSON.stringify(users, null, 2)
    );
}


// Test
app.get("/", (req,res)=>{
    res.send("CloudPlay Server läuft!");
});


// Registrierung
app.post("/register", async (req,res)=>{

    const {username,password} = req.body;

    let users = loadUsers();


    const exists = users.find(
        user => user.username === username
    );


    if(exists){
        return res.json({
            success:false,
            message:"Benutzer existiert bereits"
        });
    }


    const hashedPassword =
    await bcrypt.hash(password,10);



    const newUser = {

        username:username,

        password:hashedPassword,

        minutes:10,

        plan:"Free Test"

    };


    users.push(newUser);

    saveUsers(users);



    res.json({

        success:true,

        message:"Konto erstellt! 10 Minuten Testzeit erhalten."

    });


});




// Login

app.post("/login", async(req,res)=>{


const {username,password}=req.body;


let users=loadUsers();



const user = users.find(
u=>u.username===username
);



if(!user){

return res.json({

success:false,

message:"Benutzer nicht gefunden"

});

}




const correct =
await bcrypt.compare(
password,
user.password
);



if(!correct){

return res.json({

success:false,

message:"Falsches Passwort"

});

}



res.json({

success:true,

username:user.username,

minutes:user.minutes,

plan:user.plan

});



});





app.listen(3000,()=>{

console.log(
"CloudPlay läuft auf Port 3000"
);

});
