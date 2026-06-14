const CLIENTS=[
{id:'M-1001',name:'Ahmad Mansour',initials:'AM',status:'Active',plan:'Premium Monthly',joined:'Jan 15, 2026',lastCheckin:'Today, 6:42 PM',weight:'82 kg',bodyFat:'18%',visits:18,completion:81,workout:'Push Pull Legs',nutrition:'Protein Gain Plan',coach:'Omar'},
{id:'M-1002',name:'Lina Haddad',initials:'LH',status:'Active',plan:'Premium Monthly',joined:'Feb 3, 2026',lastCheckin:'Today, 5:10 PM',weight:'58 kg',bodyFat:'22%',visits:24,completion:92,workout:'Full Body Strength',nutrition:'Lean Muscle Plan',coach:'Omar'},
{id:'M-1003',name:'Zaid Khouri',initials:'ZK',status:'Active',plan:'Annual',joined:'Nov 20, 2025',lastCheckin:'Yesterday',weight:'95 kg',bodyFat:'15%',visits:22,completion:88,workout:'Upper/Lower Split',nutrition:'Protein Gain Plan',coach:'Sara'},
{id:'M-1004',name:'Sara Naser',initials:'SN',status:'Active',plan:'Premium Monthly',joined:'Mar 8, 2026',lastCheckin:'Today, 4:30 PM',weight:'62 kg',bodyFat:'20%',visits:17,completion:75,workout:'Weight Loss Circuit',nutrition:'Weight Loss Plan',coach:'Omar'},
{id:'M-1005',name:'Kareem Basha',initials:'KB',status:'Pending Setup',plan:'Monthly',joined:'May 10, 2026',lastCheckin:'Never',weight:'—',bodyFat:'—',visits:0,completion:0,workout:'Not Assigned',nutrition:'Not Assigned',coach:'—'},
{id:'M-1006',name:'Nour Abed',initials:'NA',status:'Inactive',plan:'Monthly (Expired)',joined:'Oct 5, 2025',lastCheckin:'Apr 12, 2026',weight:'70 kg',bodyFat:'25%',visits:8,completion:40,workout:'Full Body Strength',nutrition:'Maintenance Plan',coach:'Sara'},
{id:'M-1007',name:'Rami Taha',initials:'RT',status:'Active',plan:'Annual',joined:'Dec 1, 2025',lastCheckin:'Today, 7:00 AM',weight:'88 kg',bodyFat:'16%',visits:20,completion:85,workout:'Push Pull Legs',nutrition:'Protein Gain Plan',coach:'Omar'},
{id:'M-1008',name:'Dina Farhat',initials:'DF',status:'Expiring Soon',plan:'Monthly',joined:'Apr 18, 2026',lastCheckin:'Yesterday',weight:'55 kg',bodyFat:'24%',visits:12,completion:65,workout:'Weight Loss Circuit',nutrition:'Weight Loss Plan',coach:'Sara'},
{id:'M-1009',name:'Fadi Saleh',initials:'FS',status:'Active',plan:'Premium Monthly',joined:'Jan 28, 2026',lastCheckin:'2 days ago',weight:'78 kg',bodyFat:'19%',visits:15,completion:70,workout:'Full Body Strength',nutrition:'Lean Muscle Plan',coach:'Omar'},
{id:'M-1010',name:'Hala Qasem',initials:'HQ',status:'Pending Setup',plan:'Monthly',joined:'May 14, 2026',lastCheckin:'Never',weight:'—',bodyFat:'—',visits:0,completion:0,workout:'Not Assigned',nutrition:'Not Assigned',coach:'—'}
];

const WORKOUTS=[
{name:'Push Pull Legs',goal:'Hypertrophy',exercises:18,duration:'6 weeks',clients:5,difficulty:'Intermediate',tags:['Hypertrophy','Split']},
{name:'Full Body Strength',goal:'Strength',exercises:12,duration:'8 weeks',clients:3,difficulty:'Beginner',tags:['Strength','Full Body']},
{name:'Weight Loss Circuit',goal:'Weight Loss',exercises:15,duration:'4 weeks',clients:4,difficulty:'Beginner',tags:['Weight Loss','Circuit']},
{name:'Upper/Lower Split',goal:'Strength',exercises:16,duration:'6 weeks',clients:2,difficulty:'Advanced',tags:['Strength','Split']},
{name:'Athletic Performance',goal:'Performance',exercises:14,duration:'8 weeks',clients:1,difficulty:'Advanced',tags:['Performance','Athletic']},
{name:'Beginner Foundation',goal:'General Fitness',exercises:10,duration:'4 weeks',clients:2,difficulty:'Beginner',tags:['Beginner','Full Body']}
];

const EXERCISES=[
{name:'Back Squat',category:'Legs',videoLink:'https://example.com/back-squat',videoFile:'',description:'Brace core, keep chest tall, and drive through mid-foot.'},
{name:'Romanian Deadlift',category:'Back',videoLink:'https://example.com/rdl',videoFile:'',description:'Hinge at hips, keep slight knee bend, and feel hamstring stretch.'},
{name:'Lat Pulldown',category:'Back',videoLink:'https://example.com/lat-pulldown',videoFile:'',description:'Lead with elbows and pause at chest level.'},
{name:'Walking Lunges',category:'Legs',videoLink:'https://example.com/lunges',videoFile:'',description:'Long stride, knee over toe, torso upright.'}
];

const NUTRITION_PLANS=[
{name:'Protein Gain Plan',goal:'Muscle Gain',calories:2800,protein:200,carbs:320,fats:85,clients:4,status:'Active'},
{name:'Lean Muscle Plan',goal:'Lean Mass',calories:2400,protein:180,carbs:260,fats:75,clients:3,status:'Active'},
{name:'Weight Loss Plan',goal:'Fat Loss',calories:1800,protein:160,carbs:150,fats:60,clients:4,status:'Active'},
{name:'Maintenance Plan',goal:'Maintenance',calories:2200,protein:150,carbs:250,fats:70,clients:2,status:'Draft'}
];

const LEADERBOARD={
lifters:{label:'Top Lifters',unit:'kg total',rows:[
{name:'Zaid Khouri',initials:'ZK',squat:160,bench:110,deadlift:190,score:460,change:'+15'},
{name:'Ahmad Mansour',initials:'AM',squat:145,bench:105,deadlift:180,score:430,change:'+10'},
{name:'Rami Taha',initials:'RT',squat:135,bench:95,deadlift:170,score:400,change:'+20'},
{name:'Kareem Basha',initials:'KB',squat:125,bench:90,deadlift:155,score:370,change:'+5'},
{name:'Fadi Saleh',initials:'FS',squat:115,bench:85,deadlift:145,score:345,change:'+8'},
{name:'Lina Haddad',initials:'LH',squat:95,bench:55,deadlift:125,score:275,change:'+12'},
{name:'Sara Naser',initials:'SN',squat:85,bench:50,deadlift:115,score:250,change:'+6'},
{name:'Dina Farhat',initials:'DF',squat:75,bench:45,deadlift:100,score:220,change:'+4'}
]},
attendance:{label:'Top Attendance',unit:'visits',rows:[
{name:'Lina Haddad',initials:'LH',score:24,change:'+3'},
{name:'Zaid Khouri',initials:'ZK',score:22,change:'+2'},
{name:'Rami Taha',initials:'RT',score:20,change:'+4'},
{name:'Ahmad Mansour',initials:'AM',score:18,change:'+1'},
{name:'Sara Naser',initials:'SN',score:17,change:'+2'},
{name:'Fadi Saleh',initials:'FS',score:15,change:'+1'},
{name:'Dina Farhat',initials:'DF',score:12,change:'0'},
{name:'Nour Abed',initials:'NA',score:8,change:'-1'}
]}
};

const CHECKINS=[
{name:'Ahmad Mansour',initials:'AM',time:'6:42 PM'},
{name:'Lina Haddad',initials:'LH',time:'5:10 PM'},
{name:'Sara Naser',initials:'SN',time:'4:30 PM'},
{name:'Rami Taha',initials:'RT',time:'7:00 AM'},
{name:'Dina Farhat',initials:'DF',time:'Yesterday'}
];

const RENEWALS=[
{name:'Dina Farhat',plan:'Monthly',days:3},
{name:'Fadi Saleh',plan:'Premium Monthly',days:8},
{name:'Sara Naser',plan:'Premium Monthly',days:14}
];

const ATTENDANCE_WEEK=[
{day:'Mon',val:78},{day:'Tue',val:92},{day:'Wed',val:65},{day:'Thu',val:88},{day:'Fri',val:95},{day:'Sat',val:45},{day:'Sun',val:30}
];

const COACH_NOTES=[
{date:'May 15',text:'Increased bench press to 4 sets. Good form on deadlifts.'},
{date:'May 12',text:'Focus on controlled reps for shoulder press. Slight imbalance.'},
{date:'May 8',text:'Great progress on squats. Ready to increase weight next week.'}
];

const MEALS_TEMPLATE=[
{name:'Breakfast',calories:520,protein:35,carbs:68,fats:14,ingredients:['60g oats','2 boiled eggs','1 banana','200ml low-fat milk']},
{name:'Lunch',calories:720,protein:55,carbs:82,fats:18,ingredients:['180g grilled chicken','180g cooked rice','Mixed vegetables','1 tbsp olive oil']},
{name:'Dinner',calories:640,protein:45,carbs:55,fats:24,ingredients:['160g salmon fillet','250g potatoes','Green salad','Lemon juice']},
{name:'Snack',calories:220,protein:20,carbs:15,fats:8,ingredients:['200g Greek yogurt','50g berries','10g almonds']}
];
