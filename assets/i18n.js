/* Kharcha interface in Hindi, Tamil and Telugu.
   Translates the interface text in place. User data (merchant names, notes, amounts) is never in the dictionary,
   so it stays exactly as it is. Rows are: English | हिन्दी | தமிழ் | తెలుగు */
(()=>{
const ROWS=`Overview|ओवरव्यू|மேலோட்டம்|అవలోకనం
Transactions|लेन-देन|பரிவர்த்தனைகள்|లావాదేవీలు
Budgets|बजट|பட்ஜெட்|బడ్జెట్‌లు
Bills|बिल|பில்கள்|బిల్లులు
Savings|बचत|சேமிப்பு|పొదుపు
Tax|टैक्स|வரி|పన్ను
Insights|जानकारी|நுண்ணறிவு|విశ్లేషణ
Settings|सेटिंग्स|அமைப்புகள்|సెట్టింగ్‌లు
Clients|क्लाइंट|வாடிக்கையாளர்கள்|క్లయింట్లు
New|नया|புதியது|కొత్తది
Add|जोड़ें|சேர்|జోడించు
Import statement|स्टेटमेंट इम्पोर्ट करें|அறிக்கையை இறக்கு|స్టేట్‌మెంట్ దిగుమతి
Import|इम्पोर्ट|இறக்கு|దిగుమతి
Encrypted|एन्क्रिप्टेड|மறைகுறியாக்கப்பட்டது|ఎన్‌క్రిప్ట్ చేయబడింది
Add one transaction|एक लेन-देन जोड़ें|ஒரு பரிவர்த்தனை சேர்|ఒక లావాదేవీ జోడించు
Cash spends or anything not in a statement|नकद खर्च या जो स्टेटमेंट में नहीं है|ரொக்கச் செலவு அல்லது அறிக்கையில் இல்லாதவை|నగదు ఖర్చులు లేదా స్టేట్‌మెంట్‌లో లేనివి
Paste copied rows|कॉपी की गई पंक्तियाँ पेस्ट करें|நகலெடுத்த வரிசைகளை ஒட்டு|కాపీ చేసిన వరుసలు అతికించు
Copy a table from net banking and paste it|नेट बैंकिंग से टेबल कॉपी करके पेस्ट करें|நெட் பேங்கிங்கில் அட்டவணையை நகலெடுத்து ஒட்டவும்|నెట్ బ్యాంకింగ్ నుండి పట్టిక కాపీ చేసి అతికించండి
Load sample data|सैंपल डेटा देखें|மாதிரித் தரவை ஏற்று|నమూనా డేటా చూడండి
See how Kharcha works with example spends|उदाहरण खर्चों से देखें कि खर्चा कैसे काम करता है|எடுத்துக்காட்டுச் செலவுகளுடன் கர்ச்சா எப்படி வேலை செய்கிறது என்று பாருங்கள்|ఉదాహరణ ఖర్చులతో ఖర్చా ఎలా పనిచేస్తుందో చూడండి
This month|इस महीने|இந்த மாதம்|ఈ నెల
Last month|पिछले महीने|கடந்த மாதம்|గత నెల
Last 30 days|पिछले 30 दिन|கடந்த 30 நாட்கள்|గత 30 రోజులు
Last 90 days|पिछले 90 दिन|கடந்த 90 நாட்கள்|గత 90 రోజులు
This year|इस साल|இந்த ஆண்டு|ఈ సంవత్సరం
Last 12 months|पिछले 12 महीने|கடந்த 12 மாதங்கள்|గత 12 నెలలు
All time|शुरू से अब तक|எல்லா காலமும்|మొత్తం కాలం
Custom dates|अपनी तारीखें|தனிப்பயன் தேதிகள்|మీ తేదీలు
All categories|सभी श्रेणियाँ|எல்லா வகைகளும்|అన్ని వర్గాలు
Categories|श्रेणियाँ|வகைகள்|వర్గాలు
Amount & more|राशि और अधिक|தொகை மற்றும் பல|మొత్తం & మరిన్ని
Clear filters|फ़िल्टर हटाएँ|வடிகட்டிகளை அழி|ఫిల్టర్లు తీసివేయి
Search, or type “food over 500 last month” and press Enter|खोजें, या लिखें “food over 500 last month” और Enter दबाएँ|தேடுங்கள், அல்லது “food over 500 last month” என டைப் செய்து Enter அழுத்துங்கள்|వెతకండి, లేదా “food over 500 last month” అని టైప్ చేసి Enter నొక్కండి
Drop your bank statement here|अपना बैंक स्टेटमेंट यहाँ डालें|உங்கள் வங்கி அறிக்கையை இங்கே விடுங்கள்|మీ బ్యాంక్ స్టేట్‌మెంట్ ఇక్కడ వేయండి
Or click the button. Kharcha reads it in your browser, sorts every spend into categories and shows you where your money went.|या बटन दबाएँ। खर्चा इसे आपके ब्राउज़र में पढ़ता है, हर खर्च को श्रेणी में बाँटता है और दिखाता है कि पैसा कहाँ गया।|அல்லது பொத்தானை அழுத்துங்கள். கர்ச்சா அதை உங்கள் உலாவியிலேயே படித்து, ஒவ்வொரு செலவையும் வகைப்படுத்தி, பணம் எங்கே போனது என்று காட்டும்.|లేదా బటన్ నొక్కండి. ఖర్చా దాన్ని మీ బ్రౌజర్‌లోనే చదివి, ప్రతి ఖర్చును వర్గాలుగా విభజించి, డబ్బు ఎక్కడికి వెళ్లిందో చూపిస్తుంది.
Choose a statement file|स्टेटमेंट फ़ाइल चुनें|அறிக்கை கோப்பைத் தேர்ந்தெடு|స్టేట్‌మెంట్ ఫైల్ ఎంచుకోండి
Try it with sample data|सैंपल डेटा से आज़माएँ|மாதிரித் தரவுடன் முயற்சி செய்|నమూనా డేటాతో ప్రయత్నించండి
paste copied rows|कॉपी की गई पंक्तियाँ पेस्ट करें|நகலெடுத்த வரிசைகளை ஒட்டவும்|కాపీ చేసిన వరుసలు అతికించండి
Download a statement|स्टेटमेंट डाउनलोड करें|அறிக்கையைப் பதிவிறக்குங்கள்|స్టేట్‌మెంట్ డౌన్‌లోడ్ చేయండి
From your bank's app or net banking. Last 3 months is ideal.|अपने बैंक ऐप या नेट बैंकिंग से। पिछले 3 महीने सबसे अच्छे हैं।|உங்கள் வங்கி ஆப் அல்லது நெட் பேங்கிங்கிலிருந்து. கடந்த 3 மாதங்கள் சிறந்தது.|మీ బ్యాంక్ యాప్ లేదా నెట్ బ్యాంకింగ్ నుండి. గత 3 నెలలు ఉత్తమం.
Drop it in|यहाँ डालें|இங்கே விடுங்கள்|ఇక్కడ వేయండి
Every spend is sorted automatically. Nothing to type.|हर खर्च अपने आप छँट जाता है। कुछ टाइप नहीं करना।|ஒவ்வொரு செலவும் தானாக வகைப்படும். எதுவும் டைப் செய்ய வேண்டாம்.|ప్రతి ఖర్చు దానంతటదే వర్గీకరించబడుతుంది. ఏమీ టైప్ చేయక్కర్లేదు.
Fix anything off|कुछ गलत हो तो ठीक करें|தவறானதைச் சரிசெய்யுங்கள்|తప్పుంటే సరిచేయండి
Where it went|पैसा कहाँ गया|பணம் எங்கே போனது|డబ్బు ఎక్కడికి వెళ్లింది
Monthly cash flow|महीने का कैश फ़्लो|மாதாந்திர பணப்புழக்கம்|నెలవారీ నగదు ప్రవాహం
Daily spending|रोज़ का खर्च|தினசரி செலவு|రోజువారీ ఖర్చు
Spending calendar|खर्च कैलेंडर|செலவு நாட்காட்டி|ఖర్చుల క్యాలెండర్
Top merchants|सबसे ज़्यादा खर्च कहाँ|முக்கிய வணிகர்கள்|ఎక్కువ ఖర్చు చేసిన చోట్లు
By day of week|हफ़्ते के दिन के हिसाब से|வாரத்தின் நாள் வாரியாக|వారంలో రోజు వారీగా
Latest transactions|हाल के लेन-देन|சமீபத்திய பரிவர்த்தனைகள்|తాజా లావాదేవీలు
See all|सब देखें|அனைத்தும் பார்|అన్నీ చూడండి
Income|आय|வருமானம்|ఆదాయం
Net saved|कुल बचत|நிகர சேமிப்பு|నికర పొదుపు
Savings rate|बचत दर|சேமிப்பு விகிதம்|పొదుపు రేటు
Daily average|रोज़ का औसत|தினசரி சராசரி|రోజువారీ సగటు
Invested & moved|निवेश और ट्रांसफ़र|முதலீடு & மாற்றியது|పెట్టుబడి & బదిలీ
Largest spend|सबसे बड़ा खर्च|மிகப்பெரிய செலவு|అతిపెద్ద ఖర్చు
Spent|खर्च|செலவு|ఖర్చు
Found for you|आपके लिए ढूँढा|உங்களுக்காகக் கண்டது|మీ కోసం కనుగొన్నది
in the last 12 months|पिछले 12 महीनों में|கடந்த 12 மாதங்களில்|గత 12 నెలల్లో
Next bill|अगला बिल|அடுத்த பில்|తదుపరి బిల్లు
Due soon|जल्द देय|விரைவில் செலுத்த வேண்டியது|త్వరలో చెల్లించాలి
Bill to check|जाँचने वाला बिल|சரிபார்க்க வேண்டிய பில்|చూడాల్సిన బిల్లు
Monthly report|मासिक रिपोर्ट|மாதாந்திர அறிக்கை|నెలవారీ నివేదిక
See the month at a glance|पूरा महीना एक नज़र में|மாதத்தை ஒரே பார்வையில்|నెల మొత్తం ఒక్క చూపులో
Tax season|टैक्स का मौसम|வரிக் காலம்|పన్ను సీజన్
Transactions need a category.|लेन-देन को श्रेणी चाहिए।|பரிவர்த்தனைகளுக்கு வகை தேவை.|లావాదేవీలకు వర్గం కావాలి.
Review them|देखें|பாருங்கள்|చూడండి
Date|तारीख|தேதி|తేదీ
Description|विवरण|விளக்கம்|వివరణ
Category|श्रेणी|வகை|వర్గం
Account|खाता|கணக்கு|ఖాతా
Amount|राशि|தொகை|మొత్తం
Edit|बदलें|திருத்து|మార్చు
Delete|हटाएँ|நீக்கு|తొలగించు
Copy as CSV|CSV में कॉपी करें|CSV ஆக நகலெடு|CSV గా కాపీ చేయి
Set category|श्रेणी लगाएँ|வகை அமை|వర్గం పెట్టు
Add tag|टैग जोड़ें|குறிச்சொல் சேர்|ట్యాగ్ జోడించు
Clear selection|चयन हटाएँ|தேர்வை அழி|ఎంపిక తీసివేయి
Monthly budgets|मासिक बजट|மாதாந்திர பட்ஜெட்|నెలవారీ బడ్జెట్‌లు
Suggest budgets from my history|मेरे पुराने खर्च से बजट सुझाएँ|என் பழைய செலவிலிருந்து பட்ஜெட் பரிந்துரை|నా పాత ఖర్చుల నుండి బడ్జెట్ సూచించు
Budget|बजट|பட்ஜெட்|బడ్జెట్
Projected by month end|महीने के अंत तक अनुमान|மாத இறுதிக்குள் கணிப்பு|నెలాఖరుకు అంచనా
Days left|बचे दिन|மீதமுள்ள நாட்கள்|మిగిలిన రోజులు
Limit|सीमा|வரம்பு|పరిమితి
No limit set|कोई सीमा नहीं|வரம்பு இல்லை|పరిమితి లేదు
Bills & EMIs|बिल और EMI|பில்கள் & EMI|బిల్లులు & EMIలు
+ Add a bill|+ बिल जोड़ें|+ பில் சேர்|+ బిల్లు జోడించు
Add all to my calendar|सब मेरे कैलेंडर में जोड़ें|அனைத்தையும் என் நாட்காட்டியில் சேர்|అన్నీ నా క్యాలెండర్‌లో చేర్చు
Upcoming payments|आने वाले भुगतान|வரவிருக்கும் கட்டணங்கள்|రాబోయే చెల్లింపులు
Mark paid|भुगतान हो गया|செலுத்தியதாகக் குறி|చెల్లించినట్లు గుర్తించు
Remind me|याद दिलाएँ|நினைவூட்டு|గుర్తు చేయి
Not a bill|यह बिल नहीं है|இது பில் அல்ல|ఇది బిల్లు కాదు
Due in the next 7 days|अगले 7 दिनों में देय|அடுத்த 7 நாட்களில்|రాబోయే 7 రోజుల్లో
Due in the next 30 days|अगले 30 दिनों में देय|அடுத்த 30 நாட்களில்|రాబోయే 30 రోజుల్లో
Repeat payments tracked|ट्रैक किए गए दोहराए भुगतान|கண்காணிக்கப்படும் தொடர் கட்டணங்கள்|ట్రాక్ చేస్తున్న పునరావృత చెల్లింపులు
All on track|सब ठीक है|எல்லாம் சரியாக உள்ளது|అన్నీ సరిగ్గా ఉన్నాయి
Check these|इन्हें जाँचें|இவற்றைச் சரிபாருங்கள்|వీటిని చూడండి
Due in the next 3 days|अगले 3 दिनों में देय|அடுத்த 3 நாட்களில்|రాబోయే 3 రోజుల్లో
Later this week|इस हफ़्ते बाद में|இந்த வாரம் பின்னர்|ఈ వారం తర్వాత
Coming up|आगे आने वाले|வரவிருப்பவை|రాబోయేవి
Subscriptions & auto-debits|सब्सक्रिप्शन और ऑटो-डेबिट|சந்தாக்கள் & தானியங்கி பற்றுகள்|సబ్‌స్క్రిప్షన్‌లు & ఆటో-డెబిట్‌లు
Bank charges|बैंक शुल्क|வங்கிக் கட்டணங்கள்|బ్యాంక్ ఛార్జీలు
Refunds|रिफ़ंड|பணத்திருப்பங்கள்|రీఫండ్‌లు
Possible double charges|शायद दो बार कटा पैसा|இரண்டு முறை வசூலிக்கப்பட்டிருக்கலாம்|రెండుసార్లు కట్ అయి ఉండొచ్చు
I cancelled it|मैंने बंद कर दिया|நான் ரத்து செய்தேன்|నేను రద్దు చేశాను
Still using|अभी इस्तेमाल कर रहा हूँ|இன்னும் பயன்படுத்துகிறேன்|ఇంకా వాడుతున్నాను
Got it back|पैसा वापस मिला|திரும்பப் பெற்றேன்|తిరిగి వచ్చింది
Stop tracking|ट्रैक करना बंद करें|கண்காணிப்பதை நிறுத்து|ట్రాక్ చేయడం ఆపు
+ Track a refund|+ रिफ़ंड ट्रैक करें|+ பணத்திருப்பத்தைக் கண்காணி|+ రీఫండ్ ట్రాక్ చేయి
Got money back|पैसा वापस मिला|பணம் திரும்ப வந்தது|డబ్బు తిరిగి వచ్చింది
Not a mistake|गलती नहीं है|தவறு அல்ல|తప్పు కాదు
Subscriptions|सब्सक्रिप्शन|சந்தாக்கள்|సబ్‌స్క్రిప్షన్‌లు
Refunds waiting|बाकी रिफ़ंड|காத்திருக்கும் பணத்திருப்பம்|రావాల్సిన రీఫండ్‌లు
Tax pack|टैक्स पैक|வரித் தொகுப்பு|పన్ను ప్యాక్
Copy for my CA|मेरे CA के लिए कॉपी करें|என் CA-க்காக நகலெடு|నా CA కోసం కాపీ చేయి
Save as PDF|PDF सेव करें|PDF ஆகச் சேமி|PDF గా సేవ్ చేయి
Which tax regime do you file under?|आप किस टैक्स रिजीम में फ़ाइल करते हैं?|நீங்கள் எந்த வரி முறையில் தாக்கல் செய்கிறீர்கள்?|మీరు ఏ పన్ను విధానంలో ఫైల్ చేస్తారు?
Old regime|पुरानी रिजीम|பழைய முறை|పాత విధానం
New regime|नई रिजीम|புதிய முறை|కొత్త విధానం
Not sure|पता नहीं|உறுதியாக தெரியவில்லை|తెలియదు
+ Add an amount|+ राशि जोड़ें|+ தொகை சேர்|+ మొత్తం జోడించు
Nothing found yet|अभी कुछ नहीं मिला|இன்னும் எதுவும் இல்லை|ఇంకా ఏమీ దొరకలేదు
Send to my CA|मेरे CA को भेजें|என் CA-க்கு அனுப்பு|నా CA కి పంపు
Send summary|सारांश भेजें|சுருக்கத்தை அனுப்பு|సారాంశం పంపు
Old vs new regime|पुरानी बनाम नई रिजीम|பழைய vs புதிய முறை|పాత vs కొత్త విధానం
New|नई|புதிய|కొత్త
Subscriptions & repeat bills|सब्सक्रिप्शन और दोहराए बिल|சந்தாக்கள் & தொடர் பில்கள்|సబ్‌స్క్రిప్షన్‌లు & పునరావృత బిల్లులు
Unusual spends|असामान्य खर्च|வழக்கத்திற்கு மாறான செலவுகள்|అసాధారణ ఖర్చులు
Small-spend leak|छोटे खर्चों का रिसाव|சிறு செலவுக் கசிவு|చిన్న ఖర్చుల లీక్
What if I cut back?|अगर मैं कम खर्च करूँ तो?|நான் குறைத்தால் என்ன?|నేను తగ్గిస్తే ఏమవుతుంది?
Weekends vs weekdays|वीकेंड बनाम आम दिन|வார இறுதி vs வார நாட்கள்|వారాంతం vs వారపు రోజులు
Worth it or regret?|सही था या पछतावा?|மதிப்புள்ளதா அல்லது வருத்தமா?|విలువైనదా లేక పశ్చాత్తాపమా?
Friends owe you|दोस्तों पर उधार|நண்பர்கள் தர வேண்டியது|స్నేహితులు ఇవ్వాల్సింది
Worth it|सही था|மதிப்புள்ளது|విలువైనది
Regret|पछतावा|வருத்தம்|పశ్చాత్తాపం
Food & dining|खाना-पीना|உணவு & உணவகம்|ఆహారం & భోజనం
Groceries|किराना|மளிகை|కిరాణా
Transport|यातायात|போக்குவரத்து|రవాణా
Fuel|ईंधन|எரிபொருள்|ఇంధనం
Shopping|शॉपिंग|ஷாப்பிங்|షాపింగ్
Bills & utilities|बिल और यूटिलिटी|பில்கள் & பயன்பாடுகள்|బిల్లులు & యుటిలిటీలు
Rent & housing|किराया और घर|வாடகை & வீடு|అద్దె & ఇల్లు
Entertainment|मनोरंजन|பொழுதுபோக்கு|వినోదం
Health & fitness|सेहत और फ़िटनेस|உடல்நலம் & உடற்பயிற்சி|ఆరోగ్యం & ఫిట్‌నెస్
Education|शिक्षा|கல்வி|విద్య
Travel|यात्रा|பயணம்|ప్రయాణం
EMI & loans|EMI और लोन|EMI & கடன்கள்|EMI & రుణాలు
Cash withdrawal|नकद निकासी|ரொக்கம் எடுத்தல்|నగదు ఉపసంహరణ
Fees & charges|फ़ीस और शुल्क|கட்டணங்கள்|ఫీజులు & ఛార్జీలు
Sent to people|लोगों को भेजा|நபர்களுக்கு அனுப்பியது|వ్యక్తులకు పంపింది
Uncategorized|बिना श्रेणी|வகைப்படுத்தப்படாதது|వర్గం లేనివి
Investments|निवेश|முதலீடுகள்|పెట్టుబడులు
Transfers & card payments|ट्रांसफ़र और कार्ड भुगतान|பரிமாற்றங்கள் & கார்டு கட்டணங்கள்|బదిలీలు & కార్డ్ చెల్లింపులు
Salary|वेतन|சம்பளம்|జీతం
Refunds & cashback|रिफ़ंड और कैशबैक|பணத்திருப்பம் & கேஷ்பேக்|రీఫండ్‌లు & క్యాష్‌బ్యాక్
Interest & dividends|ब्याज और डिविडेंड|வட்டி & ஈவுத்தொகை|వడ్డీ & డివిడెండ్‌లు
Other income|अन्य आय|பிற வருமானம்|ఇతర ఆదాయం
Your account|आपका खाता|உங்கள் கணக்கு|మీ ఖాతా
Plan|प्लान|திட்டம்|ప్లాన్
Family|फ़ैमिली|குடும்பம்|కుటుంబం
Invite friends|दोस्तों को बुलाएँ|நண்பர்களை அழை|స్నేహితులను ఆహ్వానించు
Language|भाषा|மொழி|భాష
Kharcha in your language.|खर्चा आपकी भाषा में।|உங்கள் மொழியில் கர்ச்சா.|మీ భాషలో ఖర్చా.
Install the app|ऐप इंस्टॉल करें|ஆப்பை நிறுவு|యాప్ ఇన్‌స్టాల్ చేయండి
Install|इंस्टॉल करें|நிறுவு|ఇన్‌స్టాల్
Installed|इंस्टॉल है|நிறுவப்பட்டது|ఇన్‌స్టాల్ అయింది
Sign out|साइन आउट|வெளியேறு|సైన్ అవుట్
Delete account|खाता हटाएँ|கணக்கை நீக்கு|ఖాతా తొలగించు
New recovery code|नया रिकवरी कोड|புதிய மீட்புக் குறியீடு|కొత్త రికవరీ కోడ్
End-to-end encrypted|एंड-टू-एंड एन्क्रिप्टेड|முழுமையாக மறைகுறியாக்கப்பட்டது|ఎండ్-టు-ఎండ్ ఎన్‌క్రిప్ట్ చేయబడింది
Just me|सिर्फ़ मैं|நான் மட்டும்|నేను మాత్రమే
Monthly|मासिक|மாதாந்திரம்|నెలవారీ
Yearly|सालाना|ஆண்டுதோறும்|వార్షికం
Lifetime|लाइफ़टाइम|வாழ்நாள்|జీవితకాలం
Choose monthly|मासिक चुनें|மாதாந்திரம் தேர்ந்தெடு|నెలవారీ ఎంచుకోండి
Choose yearly|सालाना चुनें|ஆண்டுதோறும் தேர்ந்தெடு|వార్షికం ఎంచుకోండి
Get lifetime|लाइफ़टाइम लें|வாழ்நாள் பெறு|జీవితకాలం పొందండి
Choose your plan|अपना प्लान चुनें|உங்கள் திட்டத்தைத் தேர்ந்தெடுங்கள்|మీ ప్లాన్ ఎంచుకోండి
Add more time or switch plan|और समय जोड़ें या प्लान बदलें|கூடுதல் காலம் சேர் அல்லது திட்டத்தை மாற்று|మరింత సమయం జోడించండి లేదా ప్లాన్ మార్చండి
No auto-renewal|अपने आप रिन्यू नहीं होता|தானாகப் புதுப்பிக்கப்படாது|ఆటో-రెన్యూవల్ లేదు
Tax Pro included|टैक्स प्रो शामिल|வரி Pro அடங்கும்|టాక్స్ ప్రో కలిపి
Send invite|न्योता भेजें|அழைப்பை அனுப்பு|ఆహ్వానం పంపు
Copy|कॉपी|நகலெடு|కాపీ
Share on WhatsApp|WhatsApp पर भेजें|WhatsApp-இல் பகிர்|WhatsApp లో పంచుకోండి
More ways to share|शेयर करने के और तरीके|பகிர மேலும் வழிகள்|పంచుకోవడానికి మరిన్ని మార్గాలు
Your invite link|आपका न्योता लिंक|உங்கள் அழைப்பு இணைப்பு|మీ ఆహ్వాన లింక్
Give 14 days, get a free month|14 दिन दें, एक महीना मुफ़्त पाएँ|14 நாட்கள் கொடுங்கள், ஒரு மாதம் இலவசம் பெறுங்கள்|14 రోజులు ఇవ్వండి, ఒక నెల ఉచితం పొందండి
joined|जुड़े|சேர்ந்தனர்|చేరారు
free months earned|मुफ़्त महीने कमाए|பெற்ற இலவச மாதங்கள்|సంపాదించిన ఉచిత నెలలు
One plan for the whole family|पूरे परिवार के लिए एक प्लान|முழுக் குடும்பத்துக்கும் ஒரே திட்டம்|మొత్తం కుటుంబానికి ఒకే ప్లాన్
See Family plans|फ़ैमिली प्लान देखें|குடும்பத் திட்டங்களைப் பார்|ఫ్యామిలీ ప్లాన్‌లు చూడండి
Join family|परिवार में शामिल हों|குடும்பத்தில் சேர்|కుటుంబంలో చేరండి
No thanks|नहीं, धन्यवाद|வேண்டாம், நன்றி|వద్దు, ధన్యవాదాలు
Kharcha Score|खर्चा स्कोर|கர்ச்சா மதிப்பெண்|ఖర్చా స్కోర్
Excellent|बहुत बढ़िया|மிகச் சிறப்பு|అద్భుతం
Good|अच्छा|நன்று|బాగుంది
Okay|ठीक-ठाक|பரவாயில்லை|పర్వాలేదు
Needs care|ध्यान दें|கவனம் தேவை|శ్రద్ధ అవసరం
Out of 100|100 में से|100-இல்|100 లో
Share my score|मेरा स्कोर शेयर करें|என் மதிப்பெண்ணைப் பகிர்|నా స్కోర్ పంచుకో
Savings rate|बचत दर|சேமிப்பு விகிதம்|పొదుపు రేటు
Spending in check|खर्च काबू में|கட்டுப்பாட்டில் செலவு|అదుపులో ఖర్చు
No bank charges|कोई बैंक शुल्क नहीं|வங்கிக் கட்டணம் இல்லை|బ్యాంక్ ఛార్జీలు లేవు
Bills on time|बिल समय पर|சரியான நேரத்தில் பில்கள்|సమయానికి బిల్లులు
Subscriptions reviewed|सब्सक्रिप्शन देखे गए|சந்தாக்கள் பார்க்கப்பட்டன|సబ్‌స్క్రిప్షన్‌లు చూశారు
No-spend days|बिना खर्च के दिन|செலவில்லா நாட்கள்|ఖర్చు లేని రోజులు
Close|बंद करें|மூடு|మూసివేయి
Cancel|रद्द करें|ரத்து செய்|రద్దు చేయి
Save|सेव करें|சேமி|సేవ్ చేయి
Undo|पहले जैसा करें|செயல்தவிர்|రద్దు చేయి
Start your free trial|मुफ़्त ट्रायल शुरू करें|இலவச சோதனையைத் தொடங்குங்கள்|ఉచిత ట్రయల్ ప్రారంభించండి
7 days free. No card needed.|7 दिन मुफ़्त। कार्ड की ज़रूरत नहीं।|7 நாட்கள் இலவசம். கார்டு தேவையில்லை.|7 రోజులు ఉచితం. కార్డ్ అవసరం లేదు.
Create account|खाता बनाएँ|கணக்கை உருவாக்கு|ఖాతా సృష్టించు
Welcome back|फिर से स्वागत है|மீண்டும் வருக|మళ్ళీ స్వాగతం
Sign in to your Kharcha account.|अपने खर्चा खाते में साइन इन करें।|உங்கள் கர்ச்சா கணக்கில் உள்நுழையுங்கள்.|మీ ఖర్చా ఖాతాలోకి సైన్ ఇన్ చేయండి.
Sign in|साइन इन|உள்நுழை|సైన్ ఇన్
I already have an account|मेरा खाता पहले से है|எனக்கு ஏற்கனவே கணக்கு உள்ளது|నాకు ఇప్పటికే ఖాతా ఉంది
Create an account|खाता बनाएँ|கணக்கை உருவாக்கு|ఖాతా సృష్టించండి
Forgot password?|पासवर्ड भूल गए?|கடவுச்சொல் மறந்ததா?|పాస్‌వర్డ్ మర్చిపోయారా?
Your name|आपका नाम|உங்கள் பெயர்|మీ పేరు
Email|ईमेल|மின்னஞ்சல்|ఈమెయిల్
Password|पासवर्ड|கடவுச்சொல்|పాస్‌వర్డ్
Your free trial has ended|आपका मुफ़्त ट्रायल ख़त्म हो गया|உங்கள் இலவசச் சோதனை முடிந்தது|మీ ఉచిత ట్రయల్ ముగిసింది
See plans|प्लान देखें|திட்டங்களைப் பார்|ప్లాన్‌లు చూడండి
Bills & EMIs|बिल और EMI|பில்கள் & EMI|బిల్లులు & EMIలు
Health insurance|स्वास्थ्य बीमा|உடல்நலக் காப்பீடு|ఆరోగ్య బీమా
Investments & life insurance|निवेश और जीवन बीमा|முதலீடுகள் & ஆயுள் காப்பீடு|పెట్టుబడులు & జీవిత బీమా
Rent paid|दिया गया किराया|செலுத்திய வாடகை|చెల్లించిన అద్దె
Donations|दान|நன்கொடைகள்|విరాళాలు
NPS contributions|NPS योगदान|NPS பங்களிப்புகள்|NPS చందాలు
Home loan EMIs|होम लोन EMI|வீட்டுக் கடன் EMI|గృహ రుణ EMIలు
Education loan EMIs|एजुकेशन लोन EMI|கல்விக் கடன் EMI|విద్యా రుణ EMIలు
Your number one|आपका नंबर एक|உங்கள் முதலிடம்|మీ నంబర్ వన్
Share|शेयर करें|பகிர்|పంచుకో
Save image|इमेज सेव करें|படத்தைச் சேமி|చిత్రం సేవ్ చేయి
Done|हो गया|முடிந்தது|పూర్తయింది
Hide amounts|राशि छुपाएँ|தொகைகளை மறை|మొత్తాలు దాచు
Your clients' tax summaries, without the WhatsApp chaos|क्लाइंट के टैक्स सारांश, बिना WhatsApp की भागदौड़ के|வாட்ஸ்அப் குழப்பம் இல்லாமல் வாடிக்கையாளர்களின் வரிச் சுருக்கங்கள்|WhatsApp గందరగోళం లేకుండా క్లయింట్ల పన్ను సారాంశాలు
Client summaries|क्लाइंट सारांश|வாடிக்கையாளர் சுருக்கங்கள்|క్లయింట్ సారాంశాలు
Your CA code|आपका CA कोड|உங்கள் CA குறியீடு|మీ CA కోడ్
Copy code|कोड कॉपी करें|குறியீட்டை நகலெடு|కోడ్ కాపీ చేయి
Ask clients on WhatsApp|क्लाइंट से WhatsApp पर कहें|வாட்ஸ்அப்பில் வாடிக்கையாளர்களிடம் கேள்|WhatsApp లో క్లయింట్లను అడగండి
Refresh|रीफ़्रेश|புதுப்பி|రిఫ్రెష్
Open|खोलें|திற|తెరువు
Unlock Tax Pro|टैक्स प्रो अनलॉक करें|வரி Pro-வைத் திற|టాక్స్ ప్రో అన్‌లాక్ చేయి
Included in yearly plans|सालाना प्लान में शामिल|ஆண்டுத் திட்டங்களில் அடங்கும்|వార్షిక ప్లాన్‌లలో కలిపి ఉంది
Which regime saves you more?|कौन-सी रिजीम ज़्यादा बचाती है?|எந்த முறை அதிகம் சேமிக்கும்?|ఏ విధానం ఎక్కువ ఆదా చేస్తుంది?
Salary for the year|साल भर का वेतन|ஆண்டு சம்பளம்|సంవత్సర జీతం
Other income|अन्य आय|பிற வருமானம்|ఇతర ఆదాయం
HRA exemption|HRA छूट|HRA விலக்கு|HRA మినహాయింపు
Home loan interest|होम लोन ब्याज|வீட்டுக் கடன் வட்டி|గృహ రుణ వడ్డీ
Other deductions|अन्य कटौतियाँ|பிற கழிவுகள்|ఇతర మినహాయింపులు
See the working|हिसाब देखें|கணக்கீட்டைப் பார்|లెక్క చూడండి
Enter your salary to compare.|तुलना के लिए अपना वेतन लिखें।|ஒப்பிட உங்கள் சம்பளத்தை உள்ளிடுங்கள்.|పోల్చడానికి మీ జీతం నమోదు చేయండి.
Kharcha found for you · last 12 months|खर्चा ने आपके लिए ढूँढा · पिछले 12 महीने|கர்ச்சா உங்களுக்காகக் கண்டது · கடந்த 12 மாதங்கள்|ఖర్చా మీ కోసం కనుగొంది · గత 12 నెలలు
Upcoming|आने वाले|வரவிருப்பவை|రాబోయేవి
Spending in check|खर्च काबू में|கட்டுப்பாட்டில் செலவு|అదుపులో ఖర్చు
Your year in money, in a minute|पैसों में आपका साल, एक मिनट में|ஒரு நிமிடத்தில் உங்கள் ஆண்டின் பணக் கதை|ఒక్క నిమిషంలో మీ డబ్బు సంవత్సరం
Your month at a glance, ready to save as PDF|आपका महीना एक नज़र में, PDF के लिए तैयार|உங்கள் மாதம் ஒரே பார்வையில், PDF ஆகச் சேமிக்கத் தயார்|మీ నెల ఒక్క చూపులో, PDF గా సేవ్ చేయడానికి సిద్ధం`;
const MORE=`Every repeat payment coming up, found from your statements. Get a reminder on your phone before each due date and never pay a late fee.|आपके स्टेटमेंट से मिले सभी आने वाले दोहराए भुगतान। हर देय तारीख से पहले फ़ोन पर याद दिलाया जाएगा, लेट फ़ीस कभी नहीं।|உங்கள் அறிக்கைகளிலிருந்து கண்டறிந்த வரவிருக்கும் தொடர் கட்டணங்கள். ஒவ்வொரு கடைசி தேதிக்கும் முன் உங்கள் போனில் நினைவூட்டல் — தாமதக் கட்டணமே இல்லை.|మీ స్టేట్‌మెంట్‌ల నుండి కనుగొన్న రాబోయే పునరావృత చెల్లింపులు. ప్రతి గడువుకు ముందు మీ ఫోన్‌లో గుర్తు చేస్తాం — లేట్ ఫీజు ఎప్పుడూ ఉండదు.
Kharcha checks your statements for forgotten subscriptions, bank charges, refunds that never came back and double charges.|खर्चा आपके स्टेटमेंट में भूले हुए सब्सक्रिप्शन, बैंक शुल्क, वापस न आए रिफ़ंड और दो बार कटे पैसे ढूँढता है।|மறந்த சந்தாக்கள், வங்கிக் கட்டணங்கள், திரும்ப வராத பணம், இருமுறை வசூல் ஆகியவற்றை கர்ச்சா உங்கள் அறிக்கைகளில் தேடுகிறது.|మర్చిపోయిన సబ్‌స్క్రిప్షన్‌లు, బ్యాంక్ ఛార్జీలు, తిరిగి రాని రీఫండ్‌లు, రెండుసార్లు కట్ అయిన డబ్బు కోసం ఖర్చా మీ స్టేట్‌మెంట్‌లను వెతుకుతుంది.
Payments that can lower your income tax, picked out of your statements and ready to hand to your CA.|आपका इनकम टैक्स कम कर सकने वाले भुगतान, स्टेटमेंट से चुनकर आपके CA के लिए तैयार।|உங்கள் வருமான வரியைக் குறைக்கக்கூடிய கட்டணங்கள், அறிக்கைகளிலிருந்து எடுத்து உங்கள் CA-க்குத் தயார்.|మీ ఆదాయపు పన్ను తగ్గించగల చెల్లింపులు, స్టేట్‌మెంట్‌ల నుండి ఎంచి మీ CA కోసం సిద్ధం.
You're looking at sample data.|आप सैंपल डेटा देख रहे हैं।|நீங்கள் மாதிரித் தரவைப் பார்க்கிறீர்கள்.|మీరు నమూనా డేటా చూస్తున్నారు.
Import your own bank or card statement to replace it — it syncs to your account.|इसकी जगह अपना बैंक या कार्ड स्टेटमेंट इम्पोर्ट करें — यह आपके खाते में सिंक होगा।|இதற்குப் பதிலாக உங்கள் வங்கி அல்லது கார்டு அறிக்கையை இறக்குங்கள் — அது உங்கள் கணக்கில் ஒத்திசைக்கப்படும்.|దీని బదులు మీ బ్యాంక్ లేదా కార్డ్ స్టేట్‌మెంట్ దిగుమతి చేయండి — అది మీ ఖాతాలో సింక్ అవుతుంది.
Start empty|खाली शुरू करें|வெறுமையாகத் தொடங்கு|ఖాళీగా ప్రారంభించు
Set budgets to see a limit on this scale|इस पट्टी पर सीमा देखने के लिए बजट बनाएँ|இந்த அளவில் வரம்பைப் பார்க்க பட்ஜெட் அமையுங்கள்|ఈ స్కేల్‌పై పరిమితి చూడటానికి బడ్జెట్ పెట్టండి
Coloured dots are upcoming payments. Grey dots were paid.|रंगीन बिंदु आने वाले भुगतान हैं। सलेटी बिंदु चुकाए जा चुके हैं।|வண்ணப் புள்ளிகள் வரவிருக்கும் கட்டணங்கள். சாம்பல் புள்ளிகள் செலுத்தப்பட்டவை.|రంగు చుక్కలు రాబోయే చెల్లింపులు. బూడిద చుక్కలు చెల్లించినవి.
Monthly report|मासिक रिपोर्ट|மாதாந்திர அறிக்கை|నెలవారీ నివేదిక
Family member|फ़ैमिली सदस्य|குடும்ப உறுப்பினர்|కుటుంబ సభ్యుడు
Pro for life|लाइफ़टाइम प्रो|வாழ்நாள் Pro|జీవితకాల ప్రో
Pro · monthly|प्रो · मासिक|Pro · மாதாந்திரம்|ప్రో · నెలవారీ
Pro · yearly|प्रो · सालाना|Pro · ஆண்டுதோறும்|ప్రో · వార్షికం
Family · monthly|फ़ैमिली · मासिक|குடும்பம் · மாதாந்திரம்|ఫ్యామిలీ · నెలవారీ
Family · yearly|फ़ैमिली · सालाना|குடும்பம் · ஆண்டுதோறும்|ఫ్యామిలీ · వార్షికం
Trial ended|ट्रायल ख़त्म|சோதனை முடிந்தது|ట్రయల్ ముగిసింది
Ending soon|जल्द ख़त्म|விரைவில் முடிகிறது|త్వరలో ముగుస్తుంది
How Family works|फ़ैमिली प्लान कैसे काम करता है|குடும்பத் திட்டம் எப்படி வேலை செய்கிறது|ఫ్యామిలీ ప్లాన్ ఎలా పనిచేస్తుంది
Every future feature|आगे के सभी फ़ीचर|எதிர்கால அம்சங்கள் அனைத்தும்|భవిష్యత్తు ఫీచర్లన్నీ
Everything in Pro|प्रो की हर सुविधा|Pro-வில் உள்ள அனைத்தும்|ప్రో లోని అన్నీ
Launch deal|लॉन्च ऑफ़र|அறிமுகச் சலுகை|లాంచ్ ఆఫర్
Are you a chartered accountant?|क्या आप चार्टर्ड अकाउंटेंट हैं?|நீங்கள் பட்டயக் கணக்காளரா?|మీరు చార్టర్డ్ అకౌంటెంట్‌ఆ?
Free seat|ख़ाली जगह|காலியான இடம்|ఖాళీ స్థానం
Invite someone below|नीचे किसी को बुलाएँ|கீழே ஒருவரை அழையுங்கள்|కింద ఎవరినైనా ఆహ్వానించండి
Plan owner|प्लान के मालिक|திட்ட உரிமையாளர்|ప్లాన్ యజమాని
You|आप|நீங்கள்|మీరు
Quickest win|सबसे आसान सुधार|மிக விரைவான முன்னேற்றம்|వేగమైన మెరుగుదల
Last 6 months|पिछले 6 महीने|கடந்த 6 மாதங்கள்|గత 6 నెలలు
Good habits, with room to grow.|अच्छी आदतें, सुधार की गुंजाइश के साथ।|நல்ல பழக்கங்கள், இன்னும் வளர இடம் உள்ளது.|మంచి అలవాట్లు, ఇంకా మెరుగుపడే అవకాశం ఉంది.
Your money habits are excellent.|आपकी पैसों की आदतें बेहतरीन हैं।|உங்கள் பணப் பழக்கங்கள் மிகச் சிறப்பு.|మీ డబ్బు అలవాట్లు అద్భుతం.
Some easy wins here.|यहाँ कुछ आसान सुधार हैं।|இங்கே சில எளிய முன்னேற்றங்கள் உள்ளன.|ఇక్కడ కొన్ని సులభమైన మెరుగుదలలు ఉన్నాయి.`;
const PAT={
  hi:[[/^Due in (\d+) days?$/,'$1 दिन में देय'],[/^due in (\d+) days?$/,'$1 दिन में देय'],[/^in (\d+) days$/,'$1 दिनों में'],[/^(\d+) payments?$/,'$1 भुगतान'],[/^(\d+) transactions$/,'$1 लेन-देन'],[/^Spent in the last (\d+) days$/,'पिछले $1 दिनों में खर्च'],[/^Spent this month$/,'इस महीने खर्च'],[/^Spent last month$/,'पिछले महीने खर्च'],[/^Spent this year$/,'इस साल खर्च'],[/^Tax year (\d{4}-\d\d)$/,'टैक्स वर्ष $1'],[/^Trial · (\d+) days? left$/,'ट्रायल · $1 दिन बाकी'],[/^(\d+) to review$/,'$1 देखने बाकी'],[/^Kharcha Score · (\w+)$/,'खर्चा स्कोर · $1'],[/^Your (\d{4}) Wrapped$/,'आपका $1 रैप्ड'],[/^(\w+) report$/,'$1 रिपोर्ट']],
  ta:[[/^Due in (\d+) days?$/,'$1 நாட்களில் செலுத்த வேண்டும்'],[/^due in (\d+) days?$/,'$1 நாட்களில்'],[/^in (\d+) days$/,'$1 நாட்களில்'],[/^(\d+) payments?$/,'$1 கட்டணங்கள்'],[/^(\d+) transactions$/,'$1 பரிவர்த்தனைகள்'],[/^Spent in the last (\d+) days$/,'கடந்த $1 நாட்களில் செலவு'],[/^Spent this month$/,'இந்த மாதச் செலவு'],[/^Spent last month$/,'கடந்த மாதச் செலவு'],[/^Spent this year$/,'இந்த ஆண்டுச் செலவு'],[/^Tax year (\d{4}-\d\d)$/,'வரி ஆண்டு $1'],[/^Trial · (\d+) days? left$/,'சோதனை · $1 நாட்கள் மீதம்'],[/^(\d+) to review$/,'$1 பார்க்க வேண்டும்'],[/^Kharcha Score · (\w+)$/,'கர்ச்சா மதிப்பெண் · $1'],[/^Your (\d{4}) Wrapped$/,'உங்கள் $1 சுருக்கம்'],[/^(\w+) report$/,'$1 அறிக்கை']],
  te:[[/^Due in (\d+) days?$/,'$1 రోజుల్లో చెల్లించాలి'],[/^due in (\d+) days?$/,'$1 రోజుల్లో'],[/^in (\d+) days$/,'$1 రోజుల్లో'],[/^(\d+) payments?$/,'$1 చెల్లింపులు'],[/^(\d+) transactions$/,'$1 లావాదేవీలు'],[/^Spent in the last (\d+) days$/,'గత $1 రోజుల్లో ఖర్చు'],[/^Spent this month$/,'ఈ నెల ఖర్చు'],[/^Spent last month$/,'గత నెల ఖర్చు'],[/^Spent this year$/,'ఈ సంవత్సరం ఖర్చు'],[/^Tax year (\d{4}-\d\d)$/,'పన్ను సంవత్సరం $1'],[/^Trial · (\d+) days? left$/,'ట్రయల్ · $1 రోజులు మిగిలాయి'],[/^(\d+) to review$/,'$1 చూడాలి'],[/^Kharcha Score · (\w+)$/,'ఖర్చా స్కోర్ · $1'],[/^Your (\d{4}) Wrapped$/,'మీ $1 ర్యాప్డ్'],[/^(\w+) report$/,'$1 నివేదిక']]};
const IDX={hi:1,ta:2,te:3},FONT={hi:'Noto+Sans+Devanagari',ta:'Noto+Sans+Tamil',te:'Noto+Sans+Telugu'};
const DICT={hi:new Map(),ta:new Map(),te:new Map()};
for(const line of (ROWS+'\n'+MORE).split('\n')){const c=line.split('|');if(c.length!==4)continue;for(const l in IDX)DICT[l].set(c[0].trim(),c[IDX[l]].trim())}
const KH=window.KHI18N||(window.KHI18N={});
KH.extra=(rows)=>{for(const line of rows.split('\n')){const c=line.split('|');if(c.length!==4)continue;for(const l in IDX)DICT[l].set(c[0].trim(),c[IDX[l]].trim())}if(KH.lang!=='en')KH.apply(document.body)};
KH.LANGS=[['en','English'],['hi','हिन्दी'],['ta','தமிழ்'],['te','తెలుగు']];
let lang='en';try{lang=localStorage.getItem('kh.lang')||'en'}catch(e){}if(!IDX[lang])lang='en';KH.lang=lang;
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','CODE','INPUT']);
function tr(s){const k=s.trim();if(!k||k.length>260)return null;const d=DICT[KH.lang];let v=d.get(k);if(v==null){for(const[re,to]of PAT[KH.lang]){if(re.test(k)){v=k.replace(re,to);break}}}return v==null?null:s.replace(k,v)}
function walk(root){
  if(KH.lang==='en'||!root)return;
  if(root.nodeType===3){const p=root.parentNode;if(p&&!SKIP.has(p.nodeName)&&!p.closest?.('[data-notr]')){const v=tr(root.nodeValue);if(v!=null&&v!==root.nodeValue)root.nodeValue=v}return}
  if(root.nodeType!==1||SKIP.has(root.nodeName)&&root.nodeName!=='INPUT')return;
  if(root.closest?.('[data-notr]'))return;
  const els=[root,...root.querySelectorAll('[placeholder],[title],[aria-label]')];
  for(const el of els)for(const a of['placeholder','title','aria-label']){const v=el.getAttribute?.(a);if(v){const t=tr(v);if(t!=null&&t!==v)el.setAttribute(a,t)}}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const list=[];while(n=w.nextNode())list.push(n);
  for(const t of list){const p=t.parentNode;if(!p||SKIP.has(p.nodeName)||p.closest('[data-notr]'))continue;const v=tr(t.nodeValue);if(v!=null&&v!==t.nodeValue)t.nodeValue=v}
}
KH.apply=walk;
let mo=null;
function start(){
  document.documentElement.lang=KH.lang==='en'?'en':KH.lang;document.documentElement.dataset.lang=KH.lang;
  if(KH.lang==='en')return;
  const fam={hi:'Noto Sans Devanagari',ta:'Noto Sans Tamil',te:'Noto Sans Telugu'}[KH.lang];
  if(!document.getElementById('khfontcss')){const st=document.createElement('style');st.id='khfontcss';st.textContent=`html[data-lang] body,html[data-lang] button,html[data-lang] input,html[data-lang] select,html[data-lang] textarea{font-family:Geist,"${fam}",system-ui,sans-serif}html[data-lang] :is(h1,h2,h3,h4){font-family:"Bricolage Grotesque",Geist,"${fam}",system-ui,sans-serif;letter-spacing:0;line-height:1.25}html[data-lang] :is(.pc .amt,.ad .p,.mk .n,.swb b,.scripts){font-family:"Bricolage Grotesque",Geist,"${fam}",sans-serif}html[data-lang] .hero h1{line-height:1.15}`;document.head.appendChild(st)}
  if(!document.getElementById('khfont')){const l=document.createElement('link');l.id='khfont';l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${FONT[KH.lang]}:wght@400;500;600;700&display=swap`;document.head.appendChild(l)}
  walk(document.body);
  mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else for(const n of m.addedNodes)walk(n)}});
  mo.observe(document.body,{childList:true,subtree:true,characterData:true});
}
KH.set=l=>{if(!IDX[l]&&l!=='en')return;try{localStorage.setItem('kh.lang',l)}catch(e){}location.reload()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
