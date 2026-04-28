const http = require('http');
const fs = require('fs');
const querystring = require('querystring');

http.createServer(function(req,res){

    if(req.method === 'GET' && req.url === '/'){
        fs.readFile('protectaccess.html', function(err,data){
            if(err){
                res.writeHead(500, {'Content-Type':'text/plain'})
                res.end("Error loading file")
                return;
            }
            res.writeHead(200,{'Content-Type':'text/html'});
            res.write(data);
            res.end()
        });
    }

    else if(req.method === 'GET' && req.url === '/style.css'){
        fs.readFile('style.css', function(err,data){
            if(err){
                res.writeHead(500, {'Content-Type':'text/plain'});
                res.end("Error loading file")
                return;
            }
            res.writeHead(200,{'Content-Type':'text/css'})
            res.write(data)
            res.end();
        });
    }

    else if(req.method === 'POST' && req.url === '/protectaccess'){
        let body=""

        req.on('data', function(chunk){
            body+=chunk
        })

        req.on('end', function(){
            let data=querystring.parse(body)
            let name=data.name;
            let password=data.pw;
            let idNum=data.IDnumber;

            let validName=true;
            let validPassword=true;
            let validID=true;
            let hasNumbers=/\d/.test(password);
            let hasLetters=/[a-zA-Z]/.test(password);

            res.writeHead(200,{'Content-Type':'text/html'});
            if(name.trim()===""){
                validName=false
                res.write("<p style='color:red'>Name must not be empty!!</p>")
            }

            if (/^\d+$/.test(name)) {
                validName = false;
                res.write("<p style='color:red'>Name cannot contain only number!!</p>")
            }

            if(password.length < 10){
                validPassword=false
                res.write("<p style='color:red'>Password must be 10 characters long!!</p>")
            }

            if(hasNumbers === false || hasLetters === false){
                validPassword=false
                res.write("<p style='color:red'>Password must have letters and numbers!</p>");
            }

            let cleanNum = "";
            if (idNum) {
                cleanNum = idNum.replace(/-/g,"")
            }

            let idPattern = /^\d{3}-?\d{3}-?\d{3}-?\d{3}$/;
            if (!idPattern.test(idNum)){
                validID= false
            }

            if(idNum.includes(".")){
                validID=false
                res.write("<p style='color:red'>ID number must not contain dots!!</p>")
            }

            if(cleanNum.length !== 12){
                validID=false;
                res.write("<p style='color:red'>ID number must be 12 digits long!!!</p>")
            }

            if(isNaN(cleanNum)){
                validID=false
                res.write("<p style='color:red'>ID number must have numbers only!</p>")
            }

            let results=false;

            if(validID && validName && validPassword){
                results=true;
            }

            let hiddenPass="";
            for(let i=0;i < password.length;i++){
                hiddenPass+="*";
            }
            fs.appendFile('accessresults.txt', name + "," + hiddenPass + "," + cleanNum + "\n", function(err){
                if(err){
                    console.log("Error writing file");
                }
            })
            if(results===true){
                res.write("<h1 style='color:green'>Successful</h1>");
            }else{
                res.write("<h1 style='color:red'>Access Denied or Invalid Data</h1>");
            }

            res.write("<p>" + name + ", " + hiddenPass + ", " + cleanNum + "</p>");
            res.end();
        })
    }

}).listen(5000, function(){
    console.log('Server running on http://localhost:5000')
});