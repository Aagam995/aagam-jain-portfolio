/* The playable case: every word, number and rule. Fictional company, people and data. */
const CASE={
steps:['Brief','Budget','Evidence','Claims','What if','Recommend','Outcome','Debrief'],
days:5,
hunches:[['train','Suppliers need training on the form'],['form','Something about the form has changed'],['new','A new group of suppliers is struggling'],['log','The helpdesk has started logging tickets differently']],
conf:[[1,'Guess'],[2,'Unsure'],[3,'Fairly sure'],[4,'Sure'],[5,'Certain']],
lean:[[1,'Yes'],[2,'Probably'],[3,'Can’t tell'],[4,'Probably not'],[5,'No']],
/* lean = the designer's answer after this source (null: it changes nothing). claim = the claim it tests */
src:{
 tickets:{t:'Ticket log',d:'Ten weeks of helpdesk tickets, by question',c:1,lean:4,claim:'whole',why:'The rise is almost all question 4. The other questions stay at about ten a week.'},
 form:{t:'The form itself',d:'The screen suppliers see, before and after the last update',c:1,lean:5,claim:'same',why:'The label on question 4 changed in week 6, the week the tickets jumped.'},
 voice:{t:'A supplier voicemail',d:'One message left for the helpdesk',c:1,lean:4,claim:'skill',why:'Marta has done this for four years and is stuck on one box.'},
 talk:{t:'Five supplier calls',d:'Short interviews about question 4',c:2,lean:5,claim:'skill',why:'Four of five know their site code. They didn’t recognise the new name for it.'},
 done:{t:'Last year’s course results',d:'Completion and quiz scores',c:1,lean:4,claim:'skill',why:'94% finished a course that already teaches this, and scored well.'},
 sat:{t:'Platform satisfaction scores',d:'The annual survey',c:1,lean:null,claim:'none',why:'A yearly average can’t explain a jump that happened in one week.'},
 bench:{t:'What other platforms do',d:'Course lengths at three competitors',c:2,lean:null,claim:'none',why:'It shows how long other courses are, not whether you need one.'}},
claims:{whole:'“Tickets have doubled across the whole form.”',skill:'“Suppliers don’t know how to fill it in.”',same:'“The form itself hasn’t really changed.”',none:'Tests none of these'},
/* week: [question 4, all other questions] */
weeks:[[2,10],[1,11],[2,9],[2,10],[1,11],[9,10],[14,11],[13,9],[15,10],[14,10]],
calls:[['Packaging, 6 years','I know my site code. I didn’t know that’s what they were asking for.'],['Textiles, 4 years','It said invalid, so I guessed again.'],['Food, 3 years','We put in our own warehouse reference.'],['Logistics, 5 years','I rang, and they just said it’s my site code.'],['Chemicals, joined last month','I don’t know either of those terms.']],
fields:[['q1','1. Legal company name','Orchard Packaging Ltd'],['q2','2. Site address','14 Mill Lane, Hereford'],['q3','3. Main activity','Printed cartons'],['q4','',''],['q5','5. Workers on site','86']],
fix:[['course','The 45-minute course, for everyone'],['video','A five-minute video about question 4'],['label','Change the label back, nothing else'],['both','Change the label, plus a one-page guide']],
who:[['all','all 600 suppliers'],['q4','anyone who reaches question 4'],['new','suppliers who joined this year']],
how:[['q4t','question 4 tickets per week'],['comp','course completion'],['sat','supplier satisfaction']],
when:[['4w','in four weeks'],['12m','in a year'],['no','at some point']],
push:[['hold','Hold your position','“Four weeks of question 4 tickets will tell us. If they don’t fall, I’ll build the course.”'],['later','Offer a trade','“Let’s fix the label first, and I’ll outline a course now so nothing is lost if we need it.”'],['give','Build the course','“You’re right, let’s give the board what they were promised.”']],
pushc:[['give','Yes, build it','“I’m sure. I’ll start today.”'],['back','Not certain enough','“No. Let me change the label first and see what four weeks of tickets say.”']],
/* four weeks later: [question 4 tickets, all others] */
result:{course:[12,10],video:[9,10],label:[5,10],both:[2,10]},
story:{
 course:['Suppliers finish the course, open the form, and meet the same label. A few now remember that a site code exists. Most still ring.','450 hours of supplier time, for two fewer tickets a week on question 4.'],
 video:['The suppliers who watch it stop calling. The ones who don’t, still do. The video explains a label that could simply have been right.','It helps, but you now have a video to maintain because of one word.'],
 label:['Experienced suppliers recognise the old name at once and stop calling. Suppliers who joined this year still don’t know what a site code is.','Most of the problem is gone, for almost no supplier time.'],
 both:['Experienced suppliers recognise the old name. New ones open the one-page guide linked beside the box.','Question 4 is back to where it was before the update.']},
gaze:[['The red message','Start where the learner stops. “Invalid entry” says something is wrong but not what.','.er'],['The answer they typed','“ORCH-0042” is a sensible reference. It’s the wrong one, so this is a misunderstanding, not carelessness.','.fl.q4 .in2'],['The label','“Site reference” could mean three different things. Compare it with last year: “Site code (on your certificate)”.','.fl.q4 b'],['The help text','There is none. Before the update, the hint was inside the label itself.','.fl.q4'],['Everything else','The other four answers are filled in and valid. This person can use the form.','.fl.q2 .in2']],
voice:{"dur": 22.71, "cues": [[0.3, 2.66, "Hi, it's Marta, from Orchard Packaging."], [2.98, 6.77, "I've filled in this form every year for four years, so I do know how it works."], [7.09, 9.81, "But the box I used to put my site code in has gone."], [10.13, 12.2, "There's one called site reference now."], [12.52, 15.93, "I typed in our own reference number, and it says invalid entry."], [16.25, 19.15, "Is that the same thing with a new name, or something else?"], [19.47, 22.39, "Could somebody call me back, please? Thanks."]], "peaks": [0.0, 0.96, 0.63, 0.8, 0.61, 0.77, 0.5, 0.48, 0.13, 0.52, 0.98, 0.57, 0.59, 0.56, 0.43, 0.53, 0.48, 0.69, 0.75, 0.43, 0.39, 0.12, 0.43, 1.0, 0.49, 0.51, 0.57, 0.52, 0.58, 0.46, 0.56, 0.0, 0.81, 0.88, 0.64, 0.58, 0.58, 0.52, 0.24, 0.38, 0.69, 0.57, 0.87, 0.33, 0.52, 0.57, 0.78, 0.64, 0.6, 0.45, 0.14, 0.64, 0.7, 0.85, 0.56, 0.66, 0.63, 0.29, 0.42, 0.56, 0.15, 0.34, 0.97, 0.79, 0.67, 0.59, 0.54, 0.21, 0.08, 0.95, 0.46, 0.0]}
};
