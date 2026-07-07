// ===============================================
// CRICKET SCOREBOARD WITH SCORECARD
// ===============================================


// ----------------------
// Match Variables
// ----------------------

const matchId =
document.getElementById("matchId").value;


let totalRuns =
typeof savedRuns !== "undefined" ? savedRuns : 0;


let wickets =
typeof savedWickets !== "undefined" ? savedWickets : 0;


let balls =
typeof savedBalls !== "undefined" ? savedBalls : 0;



let history = [];

let actions = [];




// ----------------------
// Player Statistics
// ----------------------


let strikerRuns = 0;
let strikerBalls = 0;
let strikerFours = 0;
let strikerSixes = 0;



let nonStrikerRuns = 0;
let nonStrikerBalls = 0;
let nonStrikerFours = 0;
let nonStrikerSixes = 0;



let bowlerRuns = 0;
let bowlerBalls = 0;
let bowlerWickets = 0;





// ===============================================
// UPDATE SCORE
// ===============================================


function updateScore(){


document.getElementById("score").innerHTML =
totalRuns+" / "+wickets;



let over=Math.floor(balls/6);

let ball=balls%6;



document.getElementById("overs").innerHTML =
"Overs : "+over+"."+ball;



let rr=0;


if(balls>0)
{

rr=(totalRuns/(balls/6)).toFixed(2);

}



document.getElementById("runRate").innerHTML =
"Run Rate : "+rr;



updateHistory();

updateScorecard();



}





// ===============================================
// SCORECARD DISPLAY
// ===============================================


function updateScorecard(){


let striker =
document.getElementById("striker").value || "-";


let nonStriker =
document.getElementById("nonStriker").value || "-";


let bowler =
document.getElementById("bowler").value || "-";



if(document.getElementById("strikerName"))
{


document.getElementById("strikerName").innerHTML=striker;


document.getElementById("strikerRuns").innerHTML=strikerRuns;

document.getElementById("strikerBalls").innerHTML=strikerBalls;

document.getElementById("strikerFours").innerHTML=strikerFours;

document.getElementById("strikerSixes").innerHTML=strikerSixes;



let sr=0;


if(strikerBalls>0)
{

sr=((strikerRuns/strikerBalls)*100).toFixed(2);

}


document.getElementById("strikerSR").innerHTML=sr;




document.getElementById("nonStrikerName").innerHTML=nonStriker;


document.getElementById("nonStrikerRuns").innerHTML=nonStrikerRuns;


document.getElementById("nonStrikerBalls").innerHTML=nonStrikerBalls;



document.getElementById("bowlerName").innerHTML=bowler;


document.getElementById("bowlerRuns").innerHTML=bowlerRuns;


document.getElementById("bowlerWickets").innerHTML=bowlerWickets;



document.getElementById("bowlerOvers").innerHTML =

Math.floor(bowlerBalls/6)+"."+bowlerBalls%6;



let eco=0;


if(bowlerBalls>0)
{

eco=(bowlerRuns/(bowlerBalls/6)).toFixed(2);

}


document.getElementById("bowlerEco").innerHTML=eco;


}


savePlayerStats();


}





// ===============================================
// ADD RUNS
// ===============================================


function addRuns(run){


totalRuns+=run;


strikerRuns+=run;

strikerBalls++;


bowlerRuns+=run;

bowlerBalls++;


balls++;



if(run==4)

strikerFours++;



if(run==6)

strikerSixes++;



history.push(run);


actions.push({

type:"run",

value:run

});



saveBall(run,run,0);



if(run==1 || run==3)

rotateStrike();



if(balls%6==0)

rotateStrike();



updateScore();


}





// ===============================================
// WICKET
// ===============================================


function wicket(){


wickets++;


bowlerWickets++;


strikerBalls++;


bowlerBalls++;


balls++;



history.push("W");


actions.push({

type:"wicket"

});



saveBall("W",0,1);



updateScore();


}





// ===============================================
// EXTRAS
// ===============================================


function wide(){


totalRuns++;

bowlerRuns++;


history.push("Wd");


saveBall("Wd",1,0);


updateScore();

}




function noBall(){


totalRuns++;

bowlerRuns++;


history.push("Nb");


saveBall("Nb",1,0);


updateScore();

}





// ===============================================
// STRIKE CHANGE
// ===============================================


function rotateStrike(){


let s=document.getElementById("striker").value;


let ns=document.getElementById("nonStriker").value;



document.getElementById("striker").value=ns;


document.getElementById("nonStriker").value=s;


}







// ===============================================
// SAVE BALL
// ===============================================

// ===============================================
// SAVE BALL WITH CORRECT OVER.BALL
// ===============================================

function saveBall(event, runs, wicket){


    let currentOver = Math.floor(balls / 6) + 1;

    let currentBall = (balls % 6) + 1;



    fetch("/save_ball",{

        method:"POST",

        headers:{

            "Content-Type":"application/json"

        },


        body:JSON.stringify({

            match_id:matchId,

            over_no:currentOver,

            ball_no:currentBall,

            event:event,

            runs:runs,

            wicket:wicket

        })


    });


}


// ===============================================
// SAVE SCORECARD
// ===============================================


function savePlayerStats(){


fetch("/save_player_stats",{

method:"POST",

headers:{

"Content-Type":"application/json"

},


body:JSON.stringify({


match_id:matchId,


striker:
document.getElementById("striker").value,


striker_runs:strikerRuns,

striker_balls:strikerBalls,

striker_fours:strikerFours,

striker_sixes:strikerSixes,



non_striker:
document.getElementById("nonStriker").value,


non_striker_runs:nonStrikerRuns,

non_striker_balls:nonStrikerBalls,

non_striker_fours:nonStrikerFours,

non_striker_sixes:nonStrikerSixes,



bowler:
document.getElementById("bowler").value,


bowler_runs:bowlerRuns,

bowler_balls:bowlerBalls,

bowler_wickets:bowlerWickets



})


});


}







// ===============================================
// BALL HISTORY WITH OVER.BALL FORMAT
// ===============================================

function updateHistory(){

    let table = "";

    let over = 1;
    let ball = 1;


    for(let i = 0; i < history.length; i++){


        table += `
        <tr>
            <td>${over}.${ball}</td>
            <td>${history[i]}</td>
        </tr>
        `;


        // Wide and No Ball do not count as legal balls

        if(history[i] != "Wd" && history[i] != "Nb"){


            ball++;


            // After 6 legal balls next over starts

            if(ball == 7){

                over++;

                ball = 1;

                table += `
                <tr style="background:#2563eb;color:white;">
                    <th colspan="2">
                        Over ${over}
                    </th>
                </tr>
                `;

            }

        }

    }


    document.getElementById("history").innerHTML = table;

}





// ===============================================
// SAVE MATCH
// ===============================================


function saveMatch(){


fetch("/save_match",{

method:"POST",

headers:{

"Content-Type":"application/json"

},


body:JSON.stringify({

match_id:matchId,

runs:totalRuns,

wickets:wickets,

balls:balls


})


})


.then(res=>res.json())


.then(data=>alert(data.message));


}






// ===============================================
// LOAD
// ===============================================


window.onload=function(){


updateScore();


};