// Plain-English layer: written from each entry's own benefit/terms.
// Assumes Ethan has never heard of the brand. No new benefits invented.
export interface PlainInfo {
  tag: string;
  one: string; // "You get X. You do Y." ~12 words
  what: string; // 1-2 plain sentences: what is this thing/brand
  steps: string[];
  catchText: string;
  codeLabel?: string; // shown when there is no copyable code
}

export const PLAIN: Record<string, PlainInfo> = {
  "Epic Games Holiday Mystery Games": {
    tag: "Game",
    one: "You get a free game. You do: claim it before 8am PT.",
    what: "Epic Games is a PC game store, like Steam. For the holidays it gives away one mystery game every day, free to keep.",
    steps: ["Open the claim page", "Sign in or make a free Epic account", "Claim today's game before the next drop at 8am PT", "Come back tomorrow for the next one"],
    catchText: "Each game is only free for 24 hours. Miss the window and it's gone.",
  },
  Deepgram: {
    tag: "AI tool",
    one: "You get $200 speech-to-text credit. You do: sign up, no card.",
    what: "Deepgram turns audio into text automatically — the tech behind captions and transcripts. The credit pays for using it.",
    steps: ["Open the source page and find Deepgram", "Sign up for an account", "The $200 credit lands in your account"],
    catchText: "No card needed and no expiry reported. It's credit for their service, not cash.",
  },
  "You.com API": {
    tag: "AI tool",
    one: "You get $100 search-tool credit. You do: sign up and verify.",
    what: "You.com offers search and AI answers that other apps can plug into. The credit pays for using that service.",
    steps: ["Open the source page and find You.com", "Sign up — $10 arrives first", "Verify your account to unlock the other $90"],
    catchText: "Credits expire 60 days after you get them. No card needed.",
  },
  AssemblyAI: {
    tag: "AI tool",
    one: "You get $50 speech-to-text credit. You do: sign up, no card.",
    what: "AssemblyAI turns recordings into text, like automatic captions for videos and meetings. The credit pays for using it.",
    steps: ["Open the source page and find AssemblyAI", "Sign up for an account", "The $50 credit lands in your account"],
    catchText: "One-time credit, no card needed. It's service credit, not cash.",
  },
  Runable: {
    tag: "AI tool",
    one: "You get daily AI-tool credits. You do: sign up, no card.",
    what: "Runable is an AI tool that runs on credits — each task you ask it to do spends some. This gives you a daily allowance.",
    steps: ["Open the source page and find Runable", "Sign up for an account", "Use up to 1,500 credits a day"],
    catchText: "Capped at 15,000 credits a month and unused credits don't roll over. No card needed.",
  },
  Gamma: {
    tag: "AI tool",
    one: "You get credits for AI slides. You do: sign up, no card.",
    what: "Gamma makes slide decks and documents for you from a short prompt. Credits are what you spend to generate them.",
    steps: ["Open the source page and find Gamma", "Sign up for an account", "Spend the 400 credits on decks or docs"],
    catchText: "One-time only — the credits never refill. No card needed.",
  },
  Manus: {
    tag: "AI tool",
    one: "You get credits for an AI helper. You do: sign up.",
    what: "Manus is an AI assistant that does multi-step tasks for you, like research or building things. Tasks spend credits.",
    steps: ["Open the source page and find Manus", "Sign up for an account", "You start with 1,000 credits, plus a reported 300 a day"],
    catchText: "The daily 300 is reported, not guaranteed. No card needed.",
  },
  "Fish Audio": {
    tag: "AI tool",
    one: "You get AI voice credits. You do: sign up; amount unclear.",
    what: "Fish Audio generates spoken voices from text — useful for narration. Credits pay for generating audio.",
    steps: ["Open the source page and find Fish Audio", "Sign up for an account", "Check how many credits you actually got"],
    catchText: "Sources disagree on the amount: 10,000 at signup vs 8,000 a month. Verify before counting on it. No card needed.",
  },
  Meshy: {
    tag: "AI tool",
    one: "You get monthly 3D-model credits. You do: sign up, no card.",
    what: "Meshy creates 3D models from text or images. Credits pay for generating each model.",
    steps: ["Open the source page and find Meshy", "Sign up for an account", "Use 100 credits each month"],
    catchText: "Unused credits don't roll over to next month. No card needed.",
  },
  OpusClip: {
    tag: "AI tool",
    one: "You get credits to cut short videos. You do: sign up.",
    what: "OpusClip chops long videos into short clips for TikTok, Shorts, and Reels automatically. Credits pay for processing videos.",
    steps: ["Open the source page and find OpusClip", "Sign up for an account", "Upload a long video and spend credits on clips"],
    catchText: "Free exports carry a watermark and expire after 3 days — download fast. No card needed.",
  },
  "NikKTech Christmas 2026 Mega Giveaway": {
    tag: "Money chance",
    one: "You get a chance at tech prizes. You do: like, follow, reply.",
    what: "NikKTech is a tech review site running a Christmas prize draw with 31 prizes worth over €5,000 in total.",
    steps: ["Open the giveaway page", "Like and follow on Facebook, X, or Instagram", "Reply as the post asks to enter"],
    catchText: "Chance only — most entrants win nothing. No purchase needed.",
  },
  "GameSir 12 Days Giveaway": {
    tag: "Money chance",
    one: "You get a chance at a controller. You do: check official page first.",
    what: "GameSir makes game controllers. This is a reported daily controller giveaway running Dec 11–22.",
    steps: ["Find GameSir's official page first", "Confirm the giveaway is real and current", "Enter only through the official channel"],
    catchText: "Not verified yet — this is a lead, not a confirmed offer. Chance only.",
  },
  "GiveSpree (Lucy Guo)": {
    tag: "Money chance",
    one: "You get a chance someone funds your wish. You do: post a video ask.",
    what: "GiveSpree lets you post a wish up to $1,000. If a donor picks it, they pay the full amount.",
    steps: ["Open the GiveSpree FAQ and read the terms", "Record a short video explaining your ask", "Add Venmo, Zelle, or PayPal to receive money if picked"],
    catchText: "Chance only, US and 18+ with a verified US mobile. PayPal takes a fee. Don't submit anything without approving the exact text first.",
  },
  "Microsoft + LinkedIn Career Essentials in Generative AI": {
    tag: "Course",
    one: "You get a free AI certificate. You do: finish the 4-hour course.",
    what: "A beginner AI course from Microsoft and LinkedIn. Finishing it earns a certificate you can put on your LinkedIn profile.",
    steps: ["Open LinkedIn's free learning page", "Start the Generative AI course", "Finish the lessons and pass the final exam"],
    catchText: "About 4 hours of work. Free through 2027, so no rush.",
  },
  "IBM SkillsBuild AI Fundamentals": {
    tag: "Course",
    one: "You get a free AI badge. You do: finish lessons and quizzes.",
    what: "IBM's free learning site. This track teaches AI basics and gives you a digital badge when you finish.",
    steps: ["Make a free SkillsBuild account", "Finish the AI Fundamentals learning plan", "Pass the quizzes to get the badge via Credly"],
    catchText: "It's a badge, not a formal certificate. Still fine for a résumé line.",
  },
  "Anthropic AI Fluency": {
    tag: "Course",
    one: "You get a free AI course certificate. You do: finish course and quiz.",
    what: "Anthropic makes the Claude AI. This free course teaches how to work with AI well, with a completion certificate.",
    steps: ["Open the course page", "Work through the lessons", "Pass the quiz to get the certificate"],
    catchText: "A completion certificate, not a formal certification.",
  },
  "OpenAI Academy": {
    tag: "Course",
    one: "You get free course badges. You do: pass each short test.",
    what: "OpenAI's free learning hub for using ChatGPT and AI tools. Each course ends with a badge.",
    steps: ["Sign in with a ChatGPT account", "Pick a course and finish it", "Score 80% or more on the assessment for the badge"],
    catchText: "Badges, not a certification. Free with a ChatGPT account.",
  },
  "HubSpot Academy": {
    tag: "Course",
    one: "You get free marketing certificates. You do: finish a course.",
    what: "HubSpot sells marketing and sales software. Its academy gives free courses and certifications in marketing, sales, and service.",
    steps: ["Make a free HubSpot account", "Pick a certification course", "Finish it and pass the exam"],
    catchText: "Certifications expire after 1–2 years. The account itself is free.",
  },
  "Google Skillshop": {
    tag: "Course",
    one: "You get free ads certificates. You do: pass the free exams.",
    what: "Google's training site for its ad products. Passing earns official Google Ads and Analytics certifications.",
    steps: ["Open Skillshop and pick Ads or Analytics", "Study the free material", "Pass the exam to get certified"],
    catchText: "Valid 1 year, then you retake to renew. Exams are free.",
  },
  "Google AI Essentials (Coursera)": {
    tag: "Course",
    one: "You get an AI certificate course. You do: pay $49 a month.",
    what: "Google's beginner AI course hosted on Coursera, an online course platform.",
    steps: ["Open it on Coursera", "Pay the monthly subscription", "Finish the course for the certificate"],
    catchText: "This one is NOT free — $49/month. It's listed so it doesn't get mistaken for a free offer.",
  },
  "Save Mart / Lucky 12 Days of Giveaways": {
    tag: "Food",
    one: "You get a free grocery item daily. You do: clip in app, go in store.",
    what: "Save Mart and Lucky are California/Nevada grocery stores. For 12 days they give rewards members one free full-size item a day.",
    steps: ["Join the rewards program in the app", "Clip today's free item", "Pick it up in store the same day"],
    catchText: "That-day only, 1 per member, in-store only. A small CA bottle deposit (CRV) may apply on some items.",
  },
  PlayStation: {
    tag: "Game",
    one: "You get a free profile avatar. You do: redeem the code.",
    what: "PlayStation is Sony's game console. This code unlocks a Spider-Man avatar picture for your PSN profile.",
    steps: ["Copy the code below", "Redeem it in the PlayStation Store", "Set the avatar on your profile"],
    catchText: "US PlayStation accounts only. No PS Plus subscription needed.",
  },
  "Save Mart": {
    tag: "Food",
    one: "You get free delivery fee. You do: spend $35+ online.",
    what: "Save Mart is a California/Nevada grocery store. This code removes the delivery fee on an online grocery order.",
    steps: ["Order groceries online from Save Mart", "Reach $35 or more", "Enter the code at checkout"],
    catchText: "You still pay for the groceries — only the delivery fee is free. Online only.",
  },
  Firecrawl: {
    tag: "AI tool",
    one: "You get 10,000 website-text credits. You do: verify student, enter code.",
    what: "Firecrawl pulls clean text off websites for AI tools to read. Credits pay for each page it processes.",
    steps: ["Sign up with your Berkeley email", "Go to Settings → Billing → Coupons", "Enter the code and pass the student ID check"],
    catchText: "Students only, one redemption, academic email plus ID check. No card needed.",
  },
  "OpenAI Codex for Students": {
    tag: "AI tool",
    one: "You get $100 AI coding credits. You do: verify you're a student.",
    what: "Codex is OpenAI's AI coding helper. This gives verified students $100 of credit to use it.",
    steps: ["Open the student offer page", "Verify student status through SheerID", "The credits land in your account"],
    catchText: "US/Canada university students only. Credits expire 12 months after they're granted.",
  },
  "Kiro for Students": {
    tag: "AI tool",
    one: "You get monthly AI coding credits. You do: verify student status.",
    what: "Kiro is an AI coding tool. Students get 1,000 credits a month free for a year.",
    steps: ["Open the student offer page", "Check if Berkeley is on the university list", "Verify through SheerID if it is"],
    catchText: "Only listed universities qualify and Berkeley is not confirmed yet. 18+.",
  },
  "Azure for Students": {
    tag: "Software",
    one: "You get $100 cloud credit. You do: sign up with school email.",
    what: "Azure is Microsoft's cloud platform — rented servers and services. Students get $100 of credit for a year.",
    steps: ["Open the student offer page", "Sign up with your school email", "Spend the $100 credit over 12 months"],
    catchText: "No credit card needed. Renewable each year you're a student.",
  },
  "Google AI Pro student year": {
    tag: "AI tool",
    one: "You get a year of paid AI plan. You do: verify, add card, cancel later.",
    what: "Google AI Pro is Google's paid AI subscription. US college students can get the first year free.",
    steps: ["Verify student status through SheerID", "Add a payment method", "Redeem before Dec 31, 2026", "Set a cancel reminder before the year ends"],
    catchText: "Card required and it auto-renews at $19.99/month unless you cancel. Never treat this as simply free.",
  },
  "Sweat Kingdom": {
    tag: "Money chance",
    one: "You get a chance at a sauna. You do: register, follow, comment.",
    what: "Sweat Kingdom sells saunas. Its 12 Days draw has a $10,195 sauna grand prize plus daily gift cards.",
    steps: ["Open the giveaway page", "Register your email", "Follow them and like/comment the pinned post"],
    catchText: "Chance only, US 18+. Enter manually yourself — automated entries can be disqualified.",
  },
  Eneba: {
    tag: "Money chance",
    one: "You get a chance at consoles. You do: enter free, no purchase.",
    what: "Eneba sells game keys and gift cards. Its mega giveaway has PS5s, Switch 2s, Steam Decks, and €100 cards.",
    steps: ["Open the official rules page", "Make a free Eneba account", "Enter through the free Gleam/email route"],
    catchText: "Chance only, 18+, US excluding NY/FL. Enter manually — don't automate it.",
  },
  Cariloha: {
    tag: "Money chance",
    one: "You get a chance at bedding. You do: enter the free form.",
    what: "Cariloha sells bamboo bedding and clothing. This draw is for a bedding suite worth up to $4,000.",
    steps: ["Open the giveaway page", "Enter via the free form, or like/follow/tag on Instagram", "Wait for the draw"],
    catchText: "Chance only, US excluding RI, 18+. Enter manually — AI/automated entries are disqualified.",
  },
  "OWHC Young Travelling Scholarship": {
    tag: "Money chance",
    one: "You get a chance at €1,500 travel grant. You do: plan trip, apply next round.",
    what: "A scholarship for young travellers visiting historic cities in Europe and North America. It reimburses €1,500 of travel costs.",
    steps: ["Read the requirements on their site", "Plan 2+ weeks across 3+ cities in 2+ countries", "Apply in the next round (watch spring 2027)", "Post blog/social content during the trip"],
    catchText: "The 2026 deadline already passed. It's reimbursement — you front the costs first, then get paid back. Ages 18–28.",
  },
  "SwifDoo PDF": {
    tag: "Software",
    one: "You get free PDF app plus extras. You do: claim by Dec 28.",
    what: "SwifDoo is a Windows app for editing PDFs. Its Christmas calendar gives 6 months of Pro plus 21 partner apps, mostly lifetime.",
    steps: ["Open the Christmas campaign page", "Make a free account", "Claim the gifts before Dec 28, 2026"],
    catchText: "Windows only. PDF Pro drops back to free after 6 months; partner apps are mostly lifetime. No card.",
  },
  SteelSub: {
    tag: "Software",
    one: "You get lifetime AI subtitles app. You do: check out at $0, no card.",
    what: "SteelSub auto-generates subtitles for videos with AI — handy for Shorts. This is a free lifetime license, normally $39.",
    steps: ["Open the giveaway page and follow its link", "Check the price shows 100% off / $0", "Check out with just your email, no card"],
    catchText: "Only the first 2,000 keys, Windows only. Verify the $0 banner before checking out — keys may run out.",
  },
  Prolific: {
    tag: "Money chance",
    one: "You get paid research studies. You do: sign up, take studies.",
    what: "Prolific connects you to university research studies that pay participants. Studies pay at least $8/hour.",
    steps: ["Sign up and verify your identity", "Take studies that match your profile", "Cash out to PayPal once you reach $6"],
    catchText: "Real time cost — it's slow money for dead time, not income. A waitlist is possible. No deposit ever.",
  },
  GiMeSpace: {
    tag: "Software",
    one: "You get a lifetime Windows app. You do: claim free key by Dec 23.",
    what: "Desktop Extender makes your Windows desktop feel bigger by scrolling sideways as you move the mouse. This is a free lifetime license.",
    steps: ["Open the giveaway page", "Reveal the free license key (share-to-reveal)", "Activate it in the app"],
    catchText: "Windows only, personal (non-commercial) use. Claim by Dec 23, 2026. No card.",
  },
  "Taco Bell": {
    tag: "Food",
    one: "You get free Nacho Fries. You do: join rewards in app today.",
    what: "Taco Bell's Nacho Fries are seasoned fries with cheese sauce. New rewards members get a free order as a welcome reward.",
    steps: ["Download the Taco Bell app", "Join Rewards as a new member", "Pick Nacho Fries as your welcome reward today"],
    catchText: "New members only and it expires today, Dec 21. Don't wait.",
  },
  "Instacart Survey Sweepstakes": {
    tag: "Money chance",
    one: "You get a chance at $300. You do: enter the survey drawing free.",
    what: "Instacart is a grocery delivery app. Its December survey sweepstakes draws five $300 Visa gift cards.",
    steps: ["Open the sweepstakes help page", "Enter via invite or the alternate survey route", "One entry per person"],
    catchText: "Chance only, no purchase needed. Enter manually yourself — automated entries are void. US/Canada excluding Quebec.",
  },
  "Birthday freebies (Denny's/IHOP/Dutch Bros/Sephora)": {
    tag: "Food",
    one: "You get free birthday food. You do: sign up before your birthday month.",
    what: "Several chains give free items on your birthday: Denny's Grand Slam, IHOP pancakes, a Dutch Bros drink, a Sephora gift in store.",
    steps: ["Sign up for each rewards program 7–30 days before your birthday month", "Watch your email/app during your birthday", "Redeem in store"],
    catchText: "Timing is everything — sign up too late and you miss it. Sephora's gift is free in store only; online needs a $25 order.",
  },
  "Earn apps (Microsoft Rewards/Google Opinion/Survey Junkie/instaGC)": {
    tag: "Money chance",
    one: "You get small gift cards. You do: surveys and searches in spare time.",
    what: "Apps that pay tiny amounts for surveys, searches, and opinions — Microsoft Rewards, Google Opinion Rewards, Survey Junkie, instaGC.",
    steps: ["Pick one and sign up", "Do surveys/searches in dead time", "Cash out: Survey Junkie at $5, instaGC cards from $1"],
    catchText: "Low pay per hour and lots of screen-outs. Dead-time money only. Never pay a deposit to earn.",
  },
  "Sample panels (PINCHme etc)": {
    tag: "Sample",
    one: "You get free samples by mail. You do: sign up, review what arrives.",
    what: "Sample panels like PINCHme, Daily Goodie Box, SampleSource, Influenster, Home Tester Club, and BzzAgent mail free product samples to members.",
    steps: ["Sign up with your mailing address", "Claim samples when they drop", "Try them and leave the review they ask for"],
    catchText: "Not guaranteed — you're picked for some samples, not all. Expect marketing emails. No shipping charges.",
  },
};


// Discounts section plain info, keyed by exact benefit so same-brand
// entries (Nike, McDonald's, Jersey Mike's) never mix. Still pay, just less.
export const DISCOUNT_PLAIN: Record<string, PlainInfo> = {
  "Extra 25% off select styles with code FINISH": {
    tag: "Clothes",
    one: "You get 25% off select Nike styles. You do: enter FINISH by Dec 26.",
    what: "Nike's end-of-year sale on selected shoes and clothes. The code takes another 25% off the listed price.",
    steps: ["Open Nike.com or the Nike app", "Pick items marked as part of the sale", "Enter FINISH at checkout before Dec 26, 9pm PT"],
    catchText: "Select styles only and one code per order, so it cannot stack with the student code. You still pay the rest.",
  },
  "10% off most items for verified US students": {
    tag: "Clothes",
    one: "You get 10% off most Nike items. You do: verify student, use your code.",
    what: "Nike gives verified students their own single-use 10% code for Nike.com and the app.",
    steps: ["Open the source page and verify through SheerID", "Get your single-use code", "Sign in as a Nike Member and enter it at checkout within 2 weeks"],
    catchText: "Online only, first $500, some items excluded. A fresh code is available every 7 days, so verify when you are ready to buy.",
    codeLabel: "Your own code after verifying",
  },
  "30% off full-price items + free shipping via UNiDAYS": {
    tag: "Clothes",
    one: "You get 30% off full-price adidas. You do: verify student on UNiDAYS.",
    what: "adidas gives verified college students 30% off full-price shoes and clothes through UNiDAYS, a student verification service.",
    steps: ["Make a free UNiDAYS account and verify student status", "Reveal your adidas code", "Apply it at adidas checkout"],
    catchText: "Full-price items only and popular styles like Samba and Campus are excluded. The rate can change in short windows, so check UNiDAYS first.",
    codeLabel: "Your own code after verifying",
  },
  "15% off welcome voucher for joining adiClub (free)": {
    tag: "Clothes",
    one: "You get 15% off at adidas. You do: join adiClub free.",
    what: "adiClub is adidas' free membership. New members get a 15% welcome voucher plus free shipping.",
    steps: ["Join adiClub free on adidas.com or the app", "Find the voucher in your account", "Apply it at checkout before it expires"],
    catchText: "Exclusions apply. If you verify as a student, the 30% student discount is better.",
    codeLabel: "Voucher in your account",
  },
  "10% off for verified students with an ASOS account": {
    tag: "Clothes",
    one: "You get 10% off at ASOS. You do: verify student, use your code.",
    what: "ASOS is an online clothes store. Verified students get 10% off full-priced items with a code locked to their account.",
    steps: ["Make an ASOS account", "Verify student status through SheerID", "Use the code sent to you at checkout"],
    catchText: "Full-priced items only, no guest checkout. Sites claiming a standing 20-25% student rate are wrong; that only happens in short unannounced windows.",
    codeLabel: "Your own code after verifying",
  },
  "$10 off a $75+ order for new app/account members (reported)": {
    tag: "Clothes",
    one: "You get $10 off $75+ at Uniqlo. You do: sign up, check your account.",
    what: "Uniqlo sells plain basics like tees, hoodies, and heat-tech layers. New members reportedly get a $10 coupon for orders of $75 or more.",
    steps: ["Create a Uniqlo account or download the app", "Check your account for the coupon", "Apply it on a $75+ order; one coupon per order"],
    catchText: "Reported only and no confirmed expiry. Uniqlo has no confirmed standing US student discount, so do not count on 10% in store.",
    codeLabel: "Coupon in your account",
  },
  "Free medium fries once a week with a $1+ purchase": {
    tag: "Fast food",
    one: "You get free medium fries weekly. You do: spend $1+ in the app.",
    what: "McDonald's app deal: buy anything for $1 or more and medium fries come free, once a week.",
    steps: ["Open the McDonald's app and opt in to Rewards", "Activate the fries deal in the Deals tab", "Order $1+ of food or drink, pickup only"],
    catchText: "Once a week, participating stores, no delivery. You still pay for the $1+ item.",
    codeLabel: "In app · no code",
  },
  "Free Chicken Shack, ShackBurger, or 6pc chicken bites with a $10+ order on Sundays": {
    tag: "Fast food",
    one: "You get a free burger or chicken. You do: spend $10+ on Sunday.",
    what: "Shake Shack's Sunday deal: a $10+ order earns a free Chicken Shack, ShackBurger, or 6-piece chicken bites.",
    steps: ["Wait for Sunday", "Order $10+ of food or drink at a kiosk, in the app, or on shakeshack.com", "Add the free item and enter SHACKSUNDAY in all caps"],
    catchText: "Sundays only through Dec 27, one free item per order, no drive-thru or third-party delivery.",
  },
  "Second footlong 50% off during happy hours (reported)": {
    tag: "Fast food",
    one: "You get second footlong half price. You do: order two in happy hours.",
    what: "Subway's happy-hours deal for Sub Club members: buy one footlong sub, get a second for half price.",
    steps: ["Sign in to Sub Club in the Subway app or online", "Order Mon-Fri after 4pm or any time Sat-Sun", "Add two footlongs and enter BOGO50 if prompted", "Check the second shows half price before paying"],
    catchText: "Reported only through Dec 29. Some premium subs excluded, add-ons full price. Good for splitting with someone.",
  },
  "$2 off any regular sub in the app (reported)": {
    tag: "Fast food",
    one: "You get $2 off a regular sub. You do: enter the code in app.",
    what: "Jersey Mike's makes deli subs. This reported app code takes $2 off a regular-size sub.",
    steps: ["Sign in to MyMike's in the Jersey Mike's app", "Add a regular sub", "Apply 2OFFREG4U or pick it in My Offers", "Check the $2 came off before paying"],
    catchText: "Reported only; availability varies by account and store. If it fails, it was not live for you.",
  },
  "$1 off any regular sub in the app (reported)": {
    tag: "Fast food",
    one: "You get $1 off a regular sub. You do: enter the code in app.",
    what: "Jersey Mike's makes deli subs. This reported app code takes $1 off a regular-size sub.",
    steps: ["Sign in to MyMike's in the Jersey Mike's app", "Add a regular sub", "Apply 1OFFREG4U", "Check the $1 came off before paying"],
    catchText: "Reported only and expiry reports conflict. Try the $2 code first.",
  },
  "25% off your first Panda Rewards order, up to $10": {
    tag: "Fast food",
    one: "You get 25% off first Panda order. You do: join Rewards free.",
    what: "Panda Express is fast-food Chinese food. New Panda Rewards members get 25% off their first order, up to $10 off.",
    steps: ["Join Panda Rewards free in the app", "Place your first order in the app or on pandaexpress.com", "The welcome gift applies at checkout"],
    catchText: "First order only, capped at $10, so a $40 order uses it fully. Some accounts see a free small entree instead.",
    codeLabel: "In app · no code",
  },
  "$6 Meal Deal: Bacon, Egg & Cheese sandwich, hash browns, medium coffee": {
    tag: "Coffee",
    one: "You get sandwich, hash browns, coffee. You do: pay $6 at Dunkin'.",
    what: "Dunkin's breakfast bundle: a Bacon, Egg & Cheese sandwich, hash browns, and a medium hot or iced coffee for $6.",
    steps: ["Order the $6 Meal Deal in the app or at the counter", "Pick medium hot or iced coffee", "Pay $6 plus tax"],
    catchText: "Participating stores, no substitutions. Dunkin' says it continues into 2027.",
    codeLabel: "In store/app · no code",
  },
  "Large coffee + bakery item for $3 with 7Rewards": {
    tag: "Coffee",
    one: "You get large coffee and pastry. You do: pay $3, scan 7Rewards.",
    what: "7-Eleven's deal: a large coffee and a fresh bakery item together for $3 for rewards members.",
    steps: ["Join 7Rewards free", "Grab a large coffee and a bakery item", "Scan your rewards at checkout and pay $3 plus tax"],
    catchText: "Participating stores through Jan 5, 2027. Cheap caffeine run between classes.",
    codeLabel: "In store · scan 7Rewards",
  },
  "$5 off your first McDonald's Uber Eats order of $20+": {
    tag: "Delivery",
    one: "You get $5 off McDonald's delivery. You do: first Uber Eats order $20+.",
    what: "McDonald's first-order delivery code for Uber Eats: $5 off an order of $20 or more.",
    steps: ["Open Uber Eats and pick McDonald's", "Build a $20+ order", "Enter mcds2026 before paying"],
    catchText: "First McDonald's Uber Eats order only, through Dec 31. Delivery prices and fees can eat the saving, so compare with pickup.",
  },
  "$5 off your first McDonald's DoorDash order over $15": {
    tag: "Delivery",
    one: "You get $5 off McDonald's delivery. You do: first DoorDash order over $15.",
    what: "McDonald's first-order delivery code for new DoorDash customers: $5 off an order over $15.",
    steps: ["Open DoorDash as a new customer and pick McDonald's", "Build an order over $15", "Enter TRYMCD before paying"],
    catchText: "New DoorDash customers only, through Dec 31. Delivery prices and fees can eat the saving.",
  },
  "$10 off your first McDonald's Grubhub order of $15+": {
    tag: "Delivery",
    one: "You get $10 off McDonald's delivery. You do: first Grubhub order $15+.",
    what: "McDonald's first-order delivery code for Grubhub: $10 off an order of $15 or more. The biggest of the three delivery codes.",
    steps: ["Open Grubhub as a first-time user and pick McDonald's", "Build a $15+ order", "Enter MCDS26 before paying"],
    catchText: "First-time Grubhub users only, through Dec 31. Fees and tip still apply.",
  },
  "15% off your first DoorDash order, up to $10 (reported, hit-or-miss)": {
    tag: "Delivery",
    one: "You get 15% off first DoorDash order. You do: try the code, check total.",
    what: "A reported new-customer DoorDash code: 15% off a first order of $15+, up to $10 off.",
    steps: ["Make a new DoorDash account", "Build a $15+ first order", "Enter USEG15OFF4Q26 and check the discount line shows"],
    catchText: "Reported and hit-or-miss: account-specific, works for some new accounts and not others. If the discount does not show, do not order expecting it.",
  },
  "$0 delivery fee on your first DoorDash order (new customers)": {
    tag: "Delivery",
    one: "You get $0 delivery fee once. You do: place your first DoorDash order.",
    what: "DoorDash waives the delivery fee on a new customer's first order from local restaurants, grocery, and convenience stores.",
    steps: ["Make a new DoorDash account", "Place your first order", "Check the delivery fee shows $0 before paying"],
    catchText: "Service fees and taxes still apply. One time only.",
    codeLabel: "In app · no code",
  },
  "$0 delivery fee when your app order includes a Cantina item (reported)": {
    tag: "Delivery",
    one: "You get $0 Taco Bell delivery fee. You do: add a Cantina item in app.",
    what: "Taco Bell reportedly waives the delivery fee for Rewards members when the app delivery order includes a Cantina Menu item.",
    steps: ["Sign in to Taco Bell Rewards in the app", "Start a delivery order and add a Cantina item", "Check the delivery fee is waived before paying"],
    catchText: "Reported only, once per day, other fees and tip still apply. End date reports conflict; trust the date in your app.",
    codeLabel: "In app · no code",
  },
  "Free delivery (up to $5.50) on app/online orders of $15+": {
    tag: "Delivery",
    one: "You get free DQ delivery. You do: order $15+ in the DQ app.",
    what: "Dairy Queen covers up to $5.50 of the delivery fee on app and online orders of $15 or more, every day.",
    steps: ["Sign in to DQ Rewards", "Order delivery in the DQ app or on dairyqueen.com", "Reach $15 and check the fee drops before paying"],
    catchText: "Through Jan 3, 2027, participating locations, other fees may apply.",
    codeLabel: "In app · no code",
  },
  "$0 delivery fee on app/website orders of $7+": {
    tag: "Delivery",
    one: "You get $0 Sonic delivery fee. You do: order $7+ in app or online.",
    what: "Sonic waives the delivery fee on app and website orders of $7 or more, automatically.",
    steps: ["Sign in on the Sonic app or sonicdrivein.com", "Choose delivery and add $7+ of food", "Check the delivery fee shows $0 before paying"],
    catchText: "Through Jan 3, 2027. A service fee and taxes still apply, so check the final total.",
    codeLabel: "In app · no code",
  },
  "No-fee delivery, only with a $35 minimum purchase": {
    tag: "Delivery",
    one: "You get free grocery delivery. You do: spend $35+ online, use code.",
    what: "Save Mart is a California/Nevada grocery store. This code removes the delivery fee on an online order of $35 or more.",
    steps: ["Order groceries online from Save Mart", "Reach $35 or more", "Enter SAVEMARTDELIVERY at checkout"],
    catchText: "You still pay for the groceries. Online only.",
  },
};


const TAG_BY_CATEGORY: Record<string, string> = {
  Games: "Game",
  "AI tools": "AI tool",
  Food: "Food",
  Giveaway: "Money chance",
  Certificate: "Course",
  Samples: "Sample",
  Software: "Software",
  Earn: "Money chance",
  Birthday: "Food",
  Scholarship: "Money chance",
  Wish: "Money chance",
  Travel: "Money chance",
  Shopping: "Discount",
  "Food delivery": "Delivery",
  "Fast food": "Fast food",
  "Drinks & coffee": "Coffee",
  "Clothes & shoes": "Clothes",
  Other: "Offer",
  Subscriptions: "Software",
  Campus: "Course",
};

interface FallbackSource {
  brand: string;
  benefit: string;
  category: string;
  entryType: string;
  code: string;
  cardRequired: boolean;
  zeroFinal: boolean;
  minSpend: string;
  region: string;
  terms: string;
  status: string;
  section?: string;
  savings?: string;
}

/** Plain info for any entry, including future hunt findings. */
export function plainInfo(c: FallbackSource): PlainInfo {
  const byBenefit = DISCOUNT_PLAIN[c.benefit];
  if (byBenefit) return byBenefit;
  if (c.section !== "discounts") {
    const known = PLAIN[c.brand];
    if (known) return known;
  }
  const tag = TAG_BY_CATEGORY[c.category] ?? "Offer";
  const benefit = c.benefit.replace(/\s+/g, " ").trim().replace(/\.$/, "");
  const shortBenefit = benefit.length > 52 ? `${benefit.slice(0, 49).trimEnd()}…` : benefit;
  const action = c.section === "discounts"
    ? c.code
      ? "use the code when you order"
      : "order in the app; no code"
    : c.cardRequired
    ? "verify, add card, cancel later"
    : c.code
      ? "copy the code and use it"
      : c.entryType === "giveaway_chance"
        ? "enter free; chance only"
        : c.entryType === "certificate"
          ? "finish the course"
          : c.entryType === "credits"
            ? "sign up, no card"
            : "claim it on the source page";
  const catchBits: string[] = [];
  if (c.cardRequired) catchBits.push("Card required and it may auto-renew — set a cancel reminder.");
  else if (!c.zeroFinal) catchBits.push("You still pay something — this is not fully free.");
  if (c.minSpend) catchBits.push(`Minimum spend ${c.minSpend}.`);
  if (c.region && c.region !== "Worldwide") catchBits.push(`Region: ${c.region}.`);
  if (c.entryType === "giveaway_chance" || c.entryType === "wish_request")
    catchBits.push("Chance only — most people get nothing.");
  if (c.status === "unverified") catchBits.push("Not verified yet — check the source before relying on it.");
  if (c.terms) catchBits.push(c.terms);
  return {
    tag,
    one: `You get ${shortBenefit.charAt(0).toLowerCase()}${shortBenefit.slice(1)}. You do: ${action}.`,
    what: `${c.brand} — ${benefit}.`,
    steps: c.code
      ? ["Open the source page", "Copy the code below", "Paste it where the offer asks for it"]
      : ["Open the claim page", "Follow the sign-up or entry steps there", "Claim before the expiry date"],
    catchText: catchBits.join(" ") || "Check the terms on the source page before claiming.",
  };
}
