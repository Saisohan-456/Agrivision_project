// Complete India States, Districts, and District-HQ Pincodes
// Covers all 28 states + 8 Union Territories

export interface District {
  name: string;
  pincode: string;
}

export interface State {
  name: string;
  code: string;
  districts: District[];
}

export const INDIA_STATES: State[] = [
  {
    name: "Andhra Pradesh", code: "AP", districts: [
      { name: "Anakapalli", pincode: "531001" }, { name: "Ananthapuramu", pincode: "515001" },
      { name: "Bapatla", pincode: "522101" }, { name: "Chittoor", pincode: "517001" },
      { name: "East Godavari", pincode: "533101" }, { name: "Eluru", pincode: "534001" },
      { name: "Guntur", pincode: "522001" }, { name: "Kakinada", pincode: "533001" },
      { name: "Konaseema", pincode: "533210" }, { name: "Krishna", pincode: "521001" },
      { name: "Kurnool", pincode: "518001" }, { name: "Nandyal", pincode: "518501" },
      { name: "Nellore", pincode: "524001" }, { name: "NTR", pincode: "520001" },
      { name: "Palnadu", pincode: "522600" }, { name: "Parvathipuram Manyam", pincode: "535501" },
      { name: "Prakasam", pincode: "523001" }, { name: "Sri Balaji", pincode: "517501" },
      { name: "Sri Satya Sai", pincode: "515671" }, { name: "Srikakulam", pincode: "532001" },
      { name: "Tirupati", pincode: "517501" }, { name: "Visakhapatnam", pincode: "530001" },
      { name: "Vizianagaram", pincode: "535001" }, { name: "West Godavari", pincode: "534201" },
      { name: "YSR Kadapa", pincode: "516001" }
    ]
  },
  {
    name: "Arunachal Pradesh", code: "AR", districts: [
      { name: "Anjaw", pincode: "792101" }, { name: "Changlang", pincode: "792120" },
      { name: "Dibang Valley", pincode: "792101" }, { name: "East Kameng", pincode: "790001" },
      { name: "East Siang", pincode: "791001" }, { name: "Itanagar", pincode: "791111" },
      { name: "Kamle", pincode: "791120" }, { name: "Kra Daadi", pincode: "791120" },
      { name: "Kurung Kumey", pincode: "791111" }, { name: "Lepa Rada", pincode: "791001" },
      { name: "Lohit", pincode: "792001" }, { name: "Longding", pincode: "792120" },
      { name: "Lower Dibang Valley", pincode: "791109" }, { name: "Lower Siang", pincode: "791001" },
      { name: "Lower Subansiri", pincode: "791001" }, { name: "Namsai", pincode: "792103" },
      { name: "Pakke Kessang", pincode: "790001" }, { name: "Papum Pare", pincode: "791111" },
      { name: "Shi Yomi", pincode: "791118" }, { name: "Siang", pincode: "791001" },
      { name: "Tawang", pincode: "790104" }, { name: "Tirap", pincode: "792120" },
      { name: "Upper Dibang Valley", pincode: "792101" }, { name: "Upper Siang", pincode: "791001" },
      { name: "Upper Subansiri", pincode: "791111" }, { name: "West Kameng", pincode: "790001" },
      { name: "West Siang", pincode: "791001" }
    ]
  },
  {
    name: "Assam", code: "AS", districts: [
      { name: "Baksa", pincode: "781372" }, { name: "Barpeta", pincode: "781301" },
      { name: "Biswanath", pincode: "784176" }, { name: "Bongaigaon", pincode: "783380" },
      { name: "Cachar", pincode: "788001" }, { name: "Charaideo", pincode: "785690" },
      { name: "Chirang", pincode: "783380" }, { name: "Darrang", pincode: "784125" },
      { name: "Dhemaji", pincode: "787057" }, { name: "Dhubri", pincode: "783301" },
      { name: "Dibrugarh", pincode: "786001" }, { name: "Dima Hasao", pincode: "788831" },
      { name: "Goalpara", pincode: "783101" }, { name: "Golaghat", pincode: "785621" },
      { name: "Hailakandi", pincode: "788151" }, { name: "Hojai", pincode: "782435" },
      { name: "Jorhat", pincode: "785001" }, { name: "Kamrup", pincode: "781013" },
      { name: "Kamrup Metropolitan", pincode: "781001" }, { name: "Karbi Anglong", pincode: "782480" },
      { name: "Karimganj", pincode: "788710" }, { name: "Kokrajhar", pincode: "783370" },
      { name: "Lakhimpur", pincode: "787001" }, { name: "Majuli", pincode: "785106" },
      { name: "Morigaon", pincode: "782105" }, { name: "Nagaon", pincode: "782001" },
      { name: "Nalbari", pincode: "781335" }, { name: "Sivasagar", pincode: "785640" },
      { name: "Sonitpur", pincode: "784001" }, { name: "South Salmara-Mankachar", pincode: "783127" },
      { name: "Tinsukia", pincode: "786125" }, { name: "Udalguri", pincode: "784509" },
      { name: "West Karbi Anglong", pincode: "782480" }
    ]
  },
  {
    name: "Bihar", code: "BR", districts: [
      { name: "Araria", pincode: "854311" }, { name: "Arwal", pincode: "804401" },
      { name: "Aurangabad", pincode: "824101" }, { name: "Banka", pincode: "813102" },
      { name: "Begusarai", pincode: "851101" }, { name: "Bhagalpur", pincode: "812001" },
      { name: "Bhojpur", pincode: "802301" }, { name: "Buxar", pincode: "802101" },
      { name: "Darbhanga", pincode: "846001" }, { name: "East Champaran", pincode: "845401" },
      { name: "Gaya", pincode: "823001" }, { name: "Gopalganj", pincode: "841401" },
      { name: "Jamui", pincode: "811307" }, { name: "Jehanabad", pincode: "804408" },
      { name: "Kaimur", pincode: "821101" }, { name: "Katihar", pincode: "854105" },
      { name: "Khagaria", pincode: "851204" }, { name: "Kishanganj", pincode: "855107" },
      { name: "Lakhisarai", pincode: "811311" }, { name: "Madhepura", pincode: "852113" },
      { name: "Madhubani", pincode: "847211" }, { name: "Munger", pincode: "811201" },
      { name: "Muzaffarpur", pincode: "842001" }, { name: "Nalanda", pincode: "803101" },
      { name: "Nawada", pincode: "805110" }, { name: "Patna", pincode: "800001" },
      { name: "Purnia", pincode: "854301" }, { name: "Rohtas", pincode: "821301" },
      { name: "Saharsa", pincode: "852201" }, { name: "Samastipur", pincode: "848101" },
      { name: "Saran", pincode: "841301" }, { name: "Sheikhpura", pincode: "811105" },
      { name: "Sheohar", pincode: "843329" }, { name: "Sitamarhi", pincode: "843301" },
      { name: "Siwan", pincode: "841226" }, { name: "Supaul", pincode: "852131" },
      { name: "Vaishali", pincode: "844101" }, { name: "West Champaran", pincode: "845401" }
    ]
  },
  {
    name: "Chhattisgarh", code: "CG", districts: [
      { name: "Balod", pincode: "491226" }, { name: "Baloda Bazar", pincode: "493332" },
      { name: "Balrampur", pincode: "497119" }, { name: "Bastar", pincode: "494001" },
      { name: "Bemetara", pincode: "491335" }, { name: "Bijapur", pincode: "494444" },
      { name: "Bilaspur", pincode: "495001" }, { name: "Dantewada", pincode: "494449" },
      { name: "Dhamtari", pincode: "493773" }, { name: "Durg", pincode: "491001" },
      { name: "Gariaband", pincode: "493889" }, { name: "Gaurela Pendra Marwahi", pincode: "495117" },
      { name: "Jagdalpur", pincode: "494001" }, { name: "Janjgir Champa", pincode: "495668" },
      { name: "Jashpur", pincode: "496331" }, { name: "Kabirdham", pincode: "491995" },
      { name: "Kanker", pincode: "494334" }, { name: "Khairagarh", pincode: "491881" },
      { name: "Kondagaon", pincode: "494226" }, { name: "Korba", pincode: "495677" },
      { name: "Koriya", pincode: "497001" }, { name: "Mahasamund", pincode: "493445" },
      { name: "Manendragarh", pincode: "497442" }, { name: "Mohla Manpur", pincode: "491881" },
      { name: "Mungeli", pincode: "495334" }, { name: "Narayanpur", pincode: "494661" },
      { name: "Raigarh", pincode: "496001" }, { name: "Raipur", pincode: "492001" },
      { name: "Rajnandgaon", pincode: "491441" }, { name: "Sarangarh Bilaigarh", pincode: "496445" },
      { name: "Shakti", pincode: "495001" }, { name: "Sukma", pincode: "494111" },
      { name: "Surajpur", pincode: "497229" }, { name: "Surguja", pincode: "497001" }
    ]
  },
  {
    name: "Goa", code: "GA", districts: [
      { name: "North Goa", pincode: "403001" },
      { name: "South Goa", pincode: "403701" }
    ]
  },
  {
    name: "Gujarat", code: "GJ", districts: [
      { name: "Ahmedabad", pincode: "380001" }, { name: "Amreli", pincode: "365601" },
      { name: "Anand", pincode: "388001" }, { name: "Aravalli", pincode: "383001" },
      { name: "Banaskantha", pincode: "385001" }, { name: "Bharuch", pincode: "392001" },
      { name: "Bhavnagar", pincode: "364001" }, { name: "Botad", pincode: "364710" },
      { name: "Chhota Udaipur", pincode: "391165" }, { name: "Dahod", pincode: "389151" },
      { name: "Dang", pincode: "394710" }, { name: "Devbhumi Dwarka", pincode: "361335" },
      { name: "Gandhinagar", pincode: "382010" }, { name: "Gir Somnath", pincode: "362001" },
      { name: "Jamnagar", pincode: "361001" }, { name: "Junagadh", pincode: "362001" },
      { name: "Kheda", pincode: "387001" }, { name: "Kutch", pincode: "370001" },
      { name: "Mahisagar", pincode: "388255" }, { name: "Mehsana", pincode: "384001" },
      { name: "Morbi", pincode: "363641" }, { name: "Narmada", pincode: "393151" },
      { name: "Navsari", pincode: "396445" }, { name: "Panchmahal", pincode: "389001" },
      { name: "Patan", pincode: "384265" }, { name: "Porbandar", pincode: "360575" },
      { name: "Rajkot", pincode: "360001" }, { name: "Sabarkantha", pincode: "383001" },
      { name: "Surat", pincode: "395001" }, { name: "Surendranagar", pincode: "363001" },
      { name: "Tapi", pincode: "394655" }, { name: "Vadodara", pincode: "390001" },
      { name: "Valsad", pincode: "396001" }
    ]
  },
  {
    name: "Haryana", code: "HR", districts: [
      { name: "Ambala", pincode: "134003" }, { name: "Bhiwani", pincode: "127021" },
      { name: "Charkhi Dadri", pincode: "127306" }, { name: "Faridabad", pincode: "121001" },
      { name: "Fatehabad", pincode: "125050" }, { name: "Gurugram", pincode: "122001" },
      { name: "Hisar", pincode: "125001" }, { name: "Jhajjar", pincode: "124103" },
      { name: "Jind", pincode: "126102" }, { name: "Kaithal", pincode: "136027" },
      { name: "Karnal", pincode: "132001" }, { name: "Kurukshetra", pincode: "136118" },
      { name: "Mahendragarh", pincode: "123029" }, { name: "Nuh", pincode: "122107" },
      { name: "Palwal", pincode: "121102" }, { name: "Panchkula", pincode: "134109" },
      { name: "Panipat", pincode: "132103" }, { name: "Rewari", pincode: "123401" },
      { name: "Rohtak", pincode: "124001" }, { name: "Sirsa", pincode: "125055" },
      { name: "Sonipat", pincode: "131001" }, { name: "Yamunanagar", pincode: "135001" }
    ]
  },
  {
    name: "Himachal Pradesh", code: "HP", districts: [
      { name: "Bilaspur", pincode: "174001" }, { name: "Chamba", pincode: "176310" },
      { name: "Hamirpur", pincode: "177001" }, { name: "Kangra", pincode: "176001" },
      { name: "Kinnaur", pincode: "172001" }, { name: "Kullu", pincode: "175101" },
      { name: "Lahaul Spiti", pincode: "175142" }, { name: "Mandi", pincode: "175001" },
      { name: "Shimla", pincode: "171001" }, { name: "Sirmaur", pincode: "173001" },
      { name: "Solan", pincode: "173212" }, { name: "Una", pincode: "174303" }
    ]
  },
  {
    name: "Jharkhand", code: "JH", districts: [
      { name: "Bokaro", pincode: "827001" }, { name: "Chatra", pincode: "825401" },
      { name: "Deoghar", pincode: "814112" }, { name: "Dhanbad", pincode: "826001" },
      { name: "Dumka", pincode: "814101" }, { name: "East Singhbhum", pincode: "831001" },
      { name: "Garhwa", pincode: "822114" }, { name: "Giridih", pincode: "815301" },
      { name: "Godda", pincode: "814133" }, { name: "Gumla", pincode: "835207" },
      { name: "Hazaribagh", pincode: "825301" }, { name: "Jamtara", pincode: "815351" },
      { name: "Khunti", pincode: "835210" }, { name: "Koderma", pincode: "825410" },
      { name: "Latehar", pincode: "829206" }, { name: "Lohardaga", pincode: "835302" },
      { name: "Pakur", pincode: "816107" }, { name: "Palamu", pincode: "822101" },
      { name: "Ramgarh", pincode: "829122" }, { name: "Ranchi", pincode: "834001" },
      { name: "Sahebganj", pincode: "816109" }, { name: "Saraikela Kharsawan", pincode: "833201" },
      { name: "Simdega", pincode: "835223" }, { name: "West Singhbhum", pincode: "833201" }
    ]
  },
  {
    name: "Karnataka", code: "KA", districts: [
      { name: "Bagalkot", pincode: "587101" }, { name: "Ballari", pincode: "583101" },
      { name: "Belagavi", pincode: "590001" }, { name: "Bengaluru Rural", pincode: "562109" },
      { name: "Bengaluru Urban", pincode: "560001" }, { name: "Bidar", pincode: "585401" },
      { name: "Chamarajanagar", pincode: "571313" }, { name: "Chikkaballapur", pincode: "562101" },
      { name: "Chikkamagaluru", pincode: "577101" }, { name: "Chitradurga", pincode: "577501" },
      { name: "Dakshina Kannada", pincode: "575001" }, { name: "Davanagere", pincode: "577001" },
      { name: "Dharwad", pincode: "580001" }, { name: "Gadag", pincode: "582101" },
      { name: "Hassan", pincode: "573201" }, { name: "Haveri", pincode: "581110" },
      { name: "Kalaburagi", pincode: "585101" }, { name: "Kodagu", pincode: "571201" },
      { name: "Kolar", pincode: "563101" }, { name: "Koppal", pincode: "583231" },
      { name: "Mandya", pincode: "571401" }, { name: "Mysuru", pincode: "570001" },
      { name: "Raichur", pincode: "584101" }, { name: "Ramanagara", pincode: "571511" },
      { name: "Shivamogga", pincode: "577201" }, { name: "Tumakuru", pincode: "572101" },
      { name: "Udupi", pincode: "576101" }, { name: "Uttara Kannada", pincode: "581301" },
      { name: "Vijayapura", pincode: "586101" }, { name: "Yadgir", pincode: "585202" }
    ]
  },
  {
    name: "Kerala", code: "KL", districts: [
      { name: "Alappuzha", pincode: "688001" }, { name: "Ernakulam", pincode: "682001" },
      { name: "Idukki", pincode: "685602" }, { name: "Kannur", pincode: "670001" },
      { name: "Kasaragod", pincode: "671121" }, { name: "Kollam", pincode: "691001" },
      { name: "Kottayam", pincode: "686001" }, { name: "Kozhikode", pincode: "673001" },
      { name: "Malappuram", pincode: "676505" }, { name: "Palakkad", pincode: "678001" },
      { name: "Pathanamthitta", pincode: "689645" }, { name: "Thiruvananthapuram", pincode: "695001" },
      { name: "Thrissur", pincode: "680001" }, { name: "Wayanad", pincode: "673121" }
    ]
  },
  {
    name: "Madhya Pradesh", code: "MP", districts: [
      { name: "Agar Malwa", pincode: "465441" }, { name: "Alirajpur", pincode: "457887" },
      { name: "Anuppur", pincode: "484224" }, { name: "Ashoknagar", pincode: "473331" },
      { name: "Balaghat", pincode: "481001" }, { name: "Barwani", pincode: "451551" },
      { name: "Betul", pincode: "460001" }, { name: "Bhind", pincode: "477001" },
      { name: "Bhopal", pincode: "462001" }, { name: "Burhanpur", pincode: "450331" },
      { name: "Chhatarpur", pincode: "471001" }, { name: "Chhindwara", pincode: "480001" },
      { name: "Damoh", pincode: "470661" }, { name: "Datia", pincode: "475661" },
      { name: "Dewas", pincode: "455001" }, { name: "Dhar", pincode: "454001" },
      { name: "Dindori", pincode: "481880" }, { name: "Guna", pincode: "473001" },
      { name: "Gwalior", pincode: "474001" }, { name: "Harda", pincode: "461331" },
      { name: "Hoshangabad", pincode: "461001" }, { name: "Indore", pincode: "452001" },
      { name: "Jabalpur", pincode: "482001" }, { name: "Jhabua", pincode: "457661" },
      { name: "Katni", pincode: "483501" }, { name: "Khandwa", pincode: "450001" },
      { name: "Khargone", pincode: "451001" }, { name: "Mandla", pincode: "481661" },
      { name: "Mandsaur", pincode: "458001" }, { name: "Morena", pincode: "476001" },
      { name: "Murena", pincode: "476001" }, { name: "Narsinghpur", pincode: "487001" },
      { name: "Neemuch", pincode: "458441" }, { name: "Niwari", pincode: "472001" },
      { name: "Panna", pincode: "488001" }, { name: "Raisen", pincode: "464551" },
      { name: "Rajgarh", pincode: "465661" }, { name: "Ratlam", pincode: "457001" },
      { name: "Rewa", pincode: "486001" }, { name: "Sagar", pincode: "470001" },
      { name: "Satna", pincode: "485001" }, { name: "Sehore", pincode: "466001" },
      { name: "Seoni", pincode: "480661" }, { name: "Shahdol", pincode: "484001" },
      { name: "Shajapur", pincode: "465001" }, { name: "Sheopur", pincode: "476337" },
      { name: "Shivpuri", pincode: "473551" }, { name: "Sidhi", pincode: "486661" },
      { name: "Singrauli", pincode: "486889" }, { name: "Tikamgarh", pincode: "472001" },
      { name: "Ujjain", pincode: "456001" }, { name: "Umaria", pincode: "484661" },
      { name: "Vidisha", pincode: "464001" }
    ]
  },
  {
    name: "Maharashtra", code: "MH", districts: [
      { name: "Ahmednagar", pincode: "414001" }, { name: "Akola", pincode: "444001" },
      { name: "Amravati", pincode: "444601" }, { name: "Aurangabad", pincode: "431001" },
      { name: "Beed", pincode: "431122" }, { name: "Bhandara", pincode: "441904" },
      { name: "Buldhana", pincode: "443001" }, { name: "Chandrapur", pincode: "442401" },
      { name: "Dhule", pincode: "424001" }, { name: "Gadchiroli", pincode: "442605" },
      { name: "Gondia", pincode: "441601" }, { name: "Hingoli", pincode: "431513" },
      { name: "Jalgaon", pincode: "425001" }, { name: "Jalna", pincode: "431203" },
      { name: "Kolhapur", pincode: "416001" }, { name: "Latur", pincode: "413512" },
      { name: "Mumbai City", pincode: "400001" }, { name: "Mumbai Suburban", pincode: "400050" },
      { name: "Nagpur", pincode: "440001" }, { name: "Nanded", pincode: "431601" },
      { name: "Nandurbar", pincode: "425412" }, { name: "Nashik", pincode: "422001" },
      { name: "Osmanabad", pincode: "413501" }, { name: "Palghar", pincode: "401404" },
      { name: "Parbhani", pincode: "431401" }, { name: "Pune", pincode: "411001" },
      { name: "Raigad", pincode: "402201" }, { name: "Ratnagiri", pincode: "415612" },
      { name: "Sangli", pincode: "416416" }, { name: "Satara", pincode: "415001" },
      { name: "Sindhudurg", pincode: "416812" }, { name: "Solapur", pincode: "413001" },
      { name: "Thane", pincode: "400601" }, { name: "Wardha", pincode: "442001" },
      { name: "Washim", pincode: "444505" }, { name: "Yavatmal", pincode: "445001" }
    ]
  },
  {
    name: "Manipur", code: "MN", districts: [
      { name: "Bishnupur", pincode: "795126" }, { name: "Chandel", pincode: "795106" },
      { name: "Churachandpur", pincode: "795128" }, { name: "Imphal East", pincode: "795001" },
      { name: "Imphal West", pincode: "795001" }, { name: "Jiribam", pincode: "795014" },
      { name: "Kakching", pincode: "795103" }, { name: "Kamjong", pincode: "795141" },
      { name: "Kangpokpi", pincode: "795129" }, { name: "Noney", pincode: "795145" },
      { name: "Pherzawl", pincode: "795005" }, { name: "Senapati", pincode: "795106" },
      { name: "Tamenglong", pincode: "795159" }, { name: "Tengnoupal", pincode: "795140" },
      { name: "Thoubal", pincode: "795138" }, { name: "Ukhrul", pincode: "795142" }
    ]
  },
  {
    name: "Meghalaya", code: "ML", districts: [
      { name: "East Garo Hills", pincode: "794001" }, { name: "East Jaintia Hills", pincode: "793150" },
      { name: "East Khasi Hills", pincode: "793001" }, { name: "Eastern West Khasi Hills", pincode: "793121" },
      { name: "North Garo Hills", pincode: "794108" }, { name: "Ri Bhoi", pincode: "793101" },
      { name: "South Garo Hills", pincode: "794102" }, { name: "South West Garo Hills", pincode: "794111" },
      { name: "South West Khasi Hills", pincode: "793121" }, { name: "West Garo Hills", pincode: "794001" },
      { name: "West Jaintia Hills", pincode: "793150" }, { name: "West Khasi Hills", pincode: "793112" }
    ]
  },
  {
    name: "Mizoram", code: "MZ", districts: [
      { name: "Aizawl", pincode: "796001" }, { name: "Champhai", pincode: "796321" },
      { name: "Hnahthial", pincode: "796710" }, { name: "Khawzawl", pincode: "796431" },
      { name: "Kolasib", pincode: "796081" }, { name: "Lawngtlai", pincode: "796891" },
      { name: "Lunglei", pincode: "796701" }, { name: "Mamit", pincode: "796101" },
      { name: "Saiha", pincode: "796901" }, { name: "Saitual", pincode: "796015" },
      { name: "Serchhip", pincode: "796601" }
    ]
  },
  {
    name: "Nagaland", code: "NL", districts: [
      { name: "Chumoukedima", pincode: "797103" }, { name: "Dimapur", pincode: "797112" },
      { name: "Kiphire", pincode: "798601" }, { name: "Kohima", pincode: "797001" },
      { name: "Longleng", pincode: "798621" }, { name: "Mokokchung", pincode: "798601" },
      { name: "Mon", pincode: "798621" }, { name: "Niuland", pincode: "797103" },
      { name: "Noklak", pincode: "798601" }, { name: "Peren", pincode: "797115" },
      { name: "Phek", pincode: "797108" }, { name: "Shamator", pincode: "798612" },
      { name: "Tseminyu", pincode: "797108" }, { name: "Tuensang", pincode: "798612" },
      { name: "Wokha", pincode: "797111" }, { name: "Zunheboto", pincode: "798620" }
    ]
  },
  {
    name: "Odisha", code: "OD", districts: [
      { name: "Angul", pincode: "759122" }, { name: "Balangir", pincode: "767001" },
      { name: "Balasore", pincode: "756001" }, { name: "Bargarh", pincode: "768028" },
      { name: "Bhadrak", pincode: "756100" }, { name: "Boudh", pincode: "762014" },
      { name: "Cuttack", pincode: "753001" }, { name: "Deogarh", pincode: "768108" },
      { name: "Dhenkanal", pincode: "759001" }, { name: "Gajapati", pincode: "761200" },
      { name: "Ganjam", pincode: "760001" }, { name: "Jagatsinghpur", pincode: "754103" },
      { name: "Jajpur", pincode: "755001" }, { name: "Jharsuguda", pincode: "768201" },
      { name: "Kalahandi", pincode: "766001" }, { name: "Kandhamal", pincode: "762001" },
      { name: "Kendrapara", pincode: "754211" }, { name: "Kendujhar", pincode: "758001" },
      { name: "Khordha", pincode: "752055" }, { name: "Koraput", pincode: "764020" },
      { name: "Malkangiri", pincode: "764045" }, { name: "Mayurbhanj", pincode: "757001" },
      { name: "Nabarangpur", pincode: "764059" }, { name: "Nayagarh", pincode: "752069" },
      { name: "Nuapada", pincode: "766105" }, { name: "Puri", pincode: "752001" },
      { name: "Rayagada", pincode: "765001" }, { name: "Sambalpur", pincode: "768001" },
      { name: "Subarnapur", pincode: "767017" }, { name: "Sundergarh", pincode: "770001" }
    ]
  },
  {
    name: "Punjab", code: "PB", districts: [
      { name: "Amritsar", pincode: "143001" }, { name: "Barnala", pincode: "148101" },
      { name: "Bathinda", pincode: "151001" }, { name: "Faridkot", pincode: "151203" },
      { name: "Fatehgarh Sahib", pincode: "140407" }, { name: "Fazilka", pincode: "152123" },
      { name: "Ferozepur", pincode: "152001" }, { name: "Gurdaspur", pincode: "143521" },
      { name: "Hoshiarpur", pincode: "146001" }, { name: "Jalandhar", pincode: "144001" },
      { name: "Kapurthala", pincode: "144601" }, { name: "Ludhiana", pincode: "141001" },
      { name: "Malerkotla", pincode: "148023" }, { name: "Mansa", pincode: "151505" },
      { name: "Moga", pincode: "142001" }, { name: "Mohali (SAS Nagar)", pincode: "160055" },
      { name: "Muktsar", pincode: "152026" }, { name: "Pathankot", pincode: "145001" },
      { name: "Patiala", pincode: "147001" }, { name: "Rupnagar", pincode: "140001" },
      { name: "Sangrur", pincode: "148001" }, { name: "Shaheed Bhagat Singh Nagar", pincode: "144514" },
      { name: "Tarn Taran", pincode: "143401" }
    ]
  },
  {
    name: "Rajasthan", code: "RJ", districts: [
      { name: "Ajmer", pincode: "305001" }, { name: "Alwar", pincode: "301001" },
      { name: "Balotra", pincode: "344022" }, { name: "Banswara", pincode: "327001" },
      { name: "Baran", pincode: "325205" }, { name: "Barmer", pincode: "344001" },
      { name: "Beawar", pincode: "305901" }, { name: "Bharatpur", pincode: "321001" },
      { name: "Bhilwara", pincode: "311001" }, { name: "Bikaner", pincode: "334001" },
      { name: "Bundi", pincode: "323001" }, { name: "Chittorgarh", pincode: "312001" },
      { name: "Churu", pincode: "331001" }, { name: "Dausa", pincode: "303303" },
      { name: "Dholpur", pincode: "328001" }, { name: "Didwana Kuchaman", pincode: "341303" },
      { name: "Dungarpur", pincode: "314001" }, { name: "Gangapur City", pincode: "322201" },
      { name: "Hanumangarh", pincode: "335513" }, { name: "Jaipur", pincode: "302001" },
      { name: "Jaisalmer", pincode: "345001" }, { name: "Jalore", pincode: "343001" },
      { name: "Jhalawar", pincode: "326001" }, { name: "Jhunjhunu", pincode: "333001" },
      { name: "Jodhpur", pincode: "342001" }, { name: "Karauli", pincode: "322241" },
      { name: "Kekri", pincode: "305404" }, { name: "Kota", pincode: "324001" },
      { name: "Kotputli Behror", pincode: "303108" }, { name: "Nagaur", pincode: "341001" },
      { name: "Neem Ka Thana", pincode: "332713" }, { name: "Pali", pincode: "306401" },
      { name: "Pratapgarh", pincode: "312605" }, { name: "Rajsamand", pincode: "313324" },
      { name: "Salumbar", pincode: "313027" }, { name: "Sanchore", pincode: "343041" },
      { name: "Sawai Madhopur", pincode: "322001" }, { name: "Sikar", pincode: "332001" },
      { name: "Sirohi", pincode: "307001" }, { name: "Sri Ganganagar", pincode: "335001" },
      { name: "Tonk", pincode: "304001" }, { name: "Udaipur", pincode: "313001" }
    ]
  },
  {
    name: "Sikkim", code: "SK", districts: [
      { name: "East Sikkim", pincode: "737101" }, { name: "North Sikkim", pincode: "737113" },
      { name: "Pakyong", pincode: "737116" }, { name: "Soreng", pincode: "737121" },
      { name: "South Sikkim", pincode: "737126" }, { name: "West Sikkim", pincode: "737121" }
    ]
  },
  {
    name: "Tamil Nadu", code: "TN", districts: [
      { name: "Ariyalur", pincode: "621704" }, { name: "Chengalpattu", pincode: "603001" },
      { name: "Chennai", pincode: "600001" }, { name: "Coimbatore", pincode: "641001" },
      { name: "Cuddalore", pincode: "607001" }, { name: "Dharmapuri", pincode: "636701" },
      { name: "Dindigul", pincode: "624001" }, { name: "Erode", pincode: "638001" },
      { name: "Kallakurichi", pincode: "606202" }, { name: "Kanchipuram", pincode: "631501" },
      { name: "Kanyakumari", pincode: "629001" }, { name: "Karur", pincode: "639001" },
      { name: "Krishnagiri", pincode: "635001" }, { name: "Madurai", pincode: "625001" },
      { name: "Mayiladuthurai", pincode: "609001" }, { name: "Nagapattinam", pincode: "611001" },
      { name: "Namakkal", pincode: "637001" }, { name: "Nilgiris", pincode: "643001" },
      { name: "Perambalur", pincode: "621212" }, { name: "Pudukkottai", pincode: "622001" },
      { name: "Ramanathapuram", pincode: "623501" }, { name: "Ranipet", pincode: "632401" },
      { name: "Salem", pincode: "636001" }, { name: "Sivaganga", pincode: "630561" },
      { name: "Tenkasi", pincode: "627811" }, { name: "Thanjavur", pincode: "613001" },
      { name: "Theni", pincode: "625531" }, { name: "Thoothukudi", pincode: "628001" },
      { name: "Tiruchirappalli", pincode: "620001" }, { name: "Tirunelveli", pincode: "627001" },
      { name: "Tirupattur", pincode: "635601" }, { name: "Tiruppur", pincode: "641601" },
      { name: "Tiruvallur", pincode: "602001" }, { name: "Tiruvannamalai", pincode: "606601" },
      { name: "Tiruvarur", pincode: "610001" }, { name: "Vellore", pincode: "632001" },
      { name: "Villupuram", pincode: "605601" }, { name: "Virudhunagar", pincode: "626001" }
    ]
  },
  {
    name: "Telangana", code: "TS", districts: [
      { name: "Adilabad", pincode: "504001" }, { name: "Bhadradri Kothagudem", pincode: "507101" },
      { name: "Hanumakonda", pincode: "506001" }, { name: "Hyderabad", pincode: "500001" },
      { name: "Jagtial", pincode: "505327" }, { name: "Jangaon", pincode: "506167" },
      { name: "Jayashankar Bhupalpally", pincode: "506169" }, { name: "Jogulamba Gadwal", pincode: "509125" },
      { name: "Kamareddy", pincode: "503111" }, { name: "Karimnagar", pincode: "505001" },
      { name: "Khammam", pincode: "507001" }, { name: "Komaram Bheem", pincode: "504201" },
      { name: "Mahabubabad", pincode: "506101" }, { name: "Mahbubnagar", pincode: "509001" },
      { name: "Mancherial", pincode: "504208" }, { name: "Medak", pincode: "502110" },
      { name: "Medchal Malkajgiri", pincode: "501401" }, { name: "Mulugu", pincode: "506343" },
      { name: "Nagarkurnool", pincode: "509209" }, { name: "Nalgonda", pincode: "508001" },
      { name: "Narayanpet", pincode: "509210" }, { name: "Nirmal", pincode: "504106" },
      { name: "Nizamabad", pincode: "503001" }, { name: "Peddapalli", pincode: "505172" },
      { name: "Rajanna Sircilla", pincode: "505302" }, { name: "Rangareddy", pincode: "501301" },
      { name: "Sangareddy", pincode: "502001" }, { name: "Siddipet", pincode: "502103" },
      { name: "Suryapet", pincode: "508213" }, { name: "Vikarabad", pincode: "501101" },
      { name: "Wanaparthy", pincode: "509103" }, { name: "Warangal", pincode: "506002" },
      { name: "Yadadri Bhuvanagiri", pincode: "508115" }
    ]
  },
  {
    name: "Tripura", code: "TR", districts: [
      { name: "Dhalai", pincode: "799253" }, { name: "Gomati", pincode: "799264" },
      { name: "Khowai", pincode: "799201" }, { name: "North Tripura", pincode: "799261" },
      { name: "Sepahijala", pincode: "799014" }, { name: "South Tripura", pincode: "799143" },
      { name: "Unakoti", pincode: "799280" }, { name: "West Tripura", pincode: "799001" }
    ]
  },
  {
    name: "Uttar Pradesh", code: "UP", districts: [
      { name: "Agra", pincode: "282001" }, { name: "Aligarh", pincode: "202001" },
      { name: "Ambedkar Nagar", pincode: "224122" }, { name: "Amethi", pincode: "229001" },
      { name: "Amroha", pincode: "244221" }, { name: "Auraiya", pincode: "206122" },
      { name: "Ayodhya", pincode: "224001" }, { name: "Azamgarh", pincode: "276001" },
      { name: "Baghpat", pincode: "250609" }, { name: "Bahraich", pincode: "271801" },
      { name: "Ballia", pincode: "277001" }, { name: "Balrampur", pincode: "271201" },
      { name: "Banda", pincode: "210001" }, { name: "Barabanki", pincode: "225001" },
      { name: "Bareilly", pincode: "243001" }, { name: "Basti", pincode: "272001" },
      { name: "Bhadohi", pincode: "221401" }, { name: "Bijnor", pincode: "246701" },
      { name: "Budaun", pincode: "243601" }, { name: "Bulandshahr", pincode: "203001" },
      { name: "Chandauli", pincode: "232104" }, { name: "Chitrakoot", pincode: "210204" },
      { name: "Deoria", pincode: "274001" }, { name: "Etah", pincode: "207001" },
      { name: "Etawah", pincode: "206001" }, { name: "Farrukhabad", pincode: "209625" },
      { name: "Fatehpur", pincode: "212601" }, { name: "Firozabad", pincode: "283203" },
      { name: "Gautam Buddha Nagar", pincode: "201301" }, { name: "Ghaziabad", pincode: "201001" },
      { name: "Ghazipur", pincode: "233001" }, { name: "Gonda", pincode: "271001" },
      { name: "Gorakhpur", pincode: "273001" }, { name: "Hamirpur", pincode: "210301" },
      { name: "Hapur", pincode: "245101" }, { name: "Hardoi", pincode: "241001" },
      { name: "Hathras", pincode: "204101" }, { name: "Jalaun", pincode: "285001" },
      { name: "Jaunpur", pincode: "222001" }, { name: "Jhansi", pincode: "284001" },
      { name: "Kannauj", pincode: "209726" }, { name: "Kanpur Dehat", pincode: "209301" },
      { name: "Kanpur Nagar", pincode: "208001" }, { name: "Kasganj", pincode: "207123" },
      { name: "Kaushambi", pincode: "212201" }, { name: "Kheri", pincode: "262701" },
      { name: "Kushinagar", pincode: "274400" }, { name: "Lalitpur", pincode: "284403" },
      { name: "Lucknow", pincode: "226001" }, { name: "Maharajganj", pincode: "273303" },
      { name: "Mahoba", pincode: "210427" }, { name: "Mainpuri", pincode: "205001" },
      { name: "Mathura", pincode: "281001" }, { name: "Mau", pincode: "275101" },
      { name: "Meerut", pincode: "250001" }, { name: "Mirzapur", pincode: "231001" },
      { name: "Moradabad", pincode: "244001" }, { name: "Muzaffarnagar", pincode: "251001" },
      { name: "Pilibhit", pincode: "262001" }, { name: "Pratapgarh", pincode: "230001" },
      { name: "Prayagraj", pincode: "211001" }, { name: "Rae Bareli", pincode: "229001" },
      { name: "Rampur", pincode: "244901" }, { name: "Saharanpur", pincode: "247001" },
      { name: "Sambhal", pincode: "244302" }, { name: "Sant Kabir Nagar", pincode: "272175" },
      { name: "Shahjahanpur", pincode: "242001" }, { name: "Shamli", pincode: "247776" },
      { name: "Shravasti", pincode: "271831" }, { name: "Siddharthnagar", pincode: "272153" },
      { name: "Sitapur", pincode: "261001" }, { name: "Sonbhadra", pincode: "231216" },
      { name: "Sultanpur", pincode: "228001" }, { name: "Unnao", pincode: "209801" },
      { name: "Varanasi", pincode: "221001" }
    ]
  },
  {
    name: "Uttarakhand", code: "UK", districts: [
      { name: "Almora", pincode: "263601" }, { name: "Bageshwar", pincode: "263642" },
      { name: "Chamoli", pincode: "246401" }, { name: "Champawat", pincode: "262523" },
      { name: "Dehradun", pincode: "248001" }, { name: "Haridwar", pincode: "249401" },
      { name: "Nainital", pincode: "263001" }, { name: "Pauri Garhwal", pincode: "246001" },
      { name: "Pithoragarh", pincode: "262501" }, { name: "Rudraprayag", pincode: "246171" },
      { name: "Tehri Garhwal", pincode: "249001" }, { name: "Udham Singh Nagar", pincode: "263153" },
      { name: "Uttarkashi", pincode: "249193" }
    ]
  },
  {
    name: "West Bengal", code: "WB", districts: [
      { name: "Alipurduar", pincode: "736122" }, { name: "Bankura", pincode: "722101" },
      { name: "Birbhum", pincode: "731101" }, { name: "Cooch Behar", pincode: "736101" },
      { name: "Dakshin Dinajpur", pincode: "733101" }, { name: "Darjeeling", pincode: "734101" },
      { name: "Hooghly", pincode: "712101" }, { name: "Howrah", pincode: "711101" },
      { name: "Jalpaiguri", pincode: "735101" }, { name: "Jhargram", pincode: "721507" },
      { name: "Kalimpong", pincode: "734301" }, { name: "Kolkata", pincode: "700001" },
      { name: "Malda", pincode: "732101" }, { name: "Murshidabad", pincode: "742101" },
      { name: "Nadia", pincode: "741101" }, { name: "North 24 Parganas", pincode: "743101" },
      { name: "Paschim Bardhaman", pincode: "713101" }, { name: "Paschim Medinipur", pincode: "721101" },
      { name: "Purba Bardhaman", pincode: "713101" }, { name: "Purba Medinipur", pincode: "721401" },
      { name: "Purulia", pincode: "723101" }, { name: "South 24 Parganas", pincode: "700001" },
      { name: "Uttar Dinajpur", pincode: "733201" }
    ]
  },
  // ── Union Territories ────────────────────────────────────────────────────
  {
    name: "Andaman & Nicobar Islands", code: "AN", districts: [
      { name: "Nicobar", pincode: "744301" },
      { name: "North & Middle Andaman", pincode: "744201" },
      { name: "South Andaman", pincode: "744101" }
    ]
  },
  {
    name: "Chandigarh", code: "CH", districts: [
      { name: "Chandigarh", pincode: "160001" }
    ]
  },
  {
    name: "Dadra & Nagar Haveli and Daman & Diu", code: "DN", districts: [
      { name: "Dadra & Nagar Haveli", pincode: "396230" },
      { name: "Daman", pincode: "396210" },
      { name: "Diu", pincode: "362520" }
    ]
  },
  {
    name: "Delhi", code: "DL", districts: [
      { name: "Central Delhi", pincode: "110001" }, { name: "East Delhi", pincode: "110051" },
      { name: "New Delhi", pincode: "110001" }, { name: "North Delhi", pincode: "110007" },
      { name: "North East Delhi", pincode: "110094" }, { name: "North West Delhi", pincode: "110035" },
      { name: "Shahdara", pincode: "110093" }, { name: "South Delhi", pincode: "110017" },
      { name: "South East Delhi", pincode: "110025" }, { name: "South West Delhi", pincode: "110045" },
      { name: "West Delhi", pincode: "110018" }
    ]
  },
  {
    name: "Jammu & Kashmir", code: "JK", districts: [
      { name: "Anantnag", pincode: "192101" }, { name: "Bandipora", pincode: "193502" },
      { name: "Baramulla", pincode: "193101" }, { name: "Budgam", pincode: "191111" },
      { name: "Doda", pincode: "182202" }, { name: "Ganderbal", pincode: "191201" },
      { name: "Jammu", pincode: "180001" }, { name: "Kathua", pincode: "184101" },
      { name: "Kishtwar", pincode: "182204" }, { name: "Kulgam", pincode: "192231" },
      { name: "Kupwara", pincode: "193222" }, { name: "Poonch", pincode: "185101" },
      { name: "Pulwama", pincode: "192301" }, { name: "Rajouri", pincode: "185131" },
      { name: "Ramban", pincode: "182144" }, { name: "Reasi", pincode: "182311" },
      { name: "Samba", pincode: "184121" }, { name: "Shopian", pincode: "192303" },
      { name: "Srinagar", pincode: "190001" }, { name: "Udhampur", pincode: "182101" }
    ]
  },
  {
    name: "Ladakh", code: "LA", districts: [
      { name: "Kargil", pincode: "194103" },
      { name: "Leh", pincode: "194101" }
    ]
  },
  {
    name: "Lakshadweep", code: "LD", districts: [
      { name: "Lakshadweep", pincode: "682555" }
    ]
  },
  {
    name: "Puducherry", code: "PY", districts: [
      { name: "Karaikal", pincode: "609601" }, { name: "Mahe", pincode: "673310" },
      { name: "Puducherry", pincode: "605001" }, { name: "Yanam", pincode: "533464" }
    ]
  }
];

export function getStateNames(): string[] {
  return INDIA_STATES.map((s) => s.name).sort();
}

export function getDistricts(stateName: string): District[] {
  const state = INDIA_STATES.find(
    (s) => s.name.toLowerCase() === stateName.toLowerCase()
  );
  return state ? state.districts.sort((a, b) => a.name.localeCompare(b.name)) : [];
}

export function getPincode(stateName: string, districtName: string): string {
  const districts = getDistricts(stateName);
  const district = districts.find(
    (d) => d.name.toLowerCase() === districtName.toLowerCase()
  );
  return district?.pincode || "";
}

interface CoordMapping {
  state: string;
  district: string;
  lat: number;
  lon: number;
}

export const MAJOR_COORDINATES: CoordMapping[] = [
  { state: "Andhra Pradesh", district: "Guntur", lat: 16.3067, lon: 80.4365 },
  { state: "Andhra Pradesh", district: "Kurnool", lat: 15.8281, lon: 78.0373 },
  { state: "Andhra Pradesh", district: "Visakhapatnam", lat: 17.6868, lon: 83.2185 },
  { state: "Andhra Pradesh", district: "Nellore", lat: 14.4426, lon: 79.9865 },
  { state: "Telangana", district: "Karimnagar", lat: 18.4386, lon: 79.1288 },
  { state: "Telangana", district: "Warangal", lat: 17.9689, lon: 79.5941 },
  { state: "Telangana", district: "Khammam", lat: 17.2473, lon: 80.1514 },
  { state: "Telangana", district: "Nalgonda", lat: 17.0575, lon: 79.2684 },
  { state: "Telangana", district: "Nizamabad", lat: 18.6725, lon: 78.0941 },
  { state: "Telangana", district: "Hyderabad", lat: 17.3850, lon: 78.4867 },
  { state: "Tamil Nadu", district: "Chennai", lat: 13.0827, lon: 80.2707 },
  { state: "Tamil Nadu", district: "Coimbatore", lat: 11.0168, lon: 76.9558 },
  { state: "Tamil Nadu", district: "Madurai", lat: 9.9252, lon: 78.1198 },
  { state: "Karnataka", district: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { state: "Karnataka", district: "Mysore", lat: 12.2958, lon: 76.6394 },
  { state: "Karnataka", district: "Dharwad", lat: 15.4589, lon: 75.0078 },
  { state: "Kerala", district: "Thiruvananthapuram", lat: 8.5241, lon: 76.9366 },
  { state: "Kerala", district: "Ernakulam", lat: 9.9816, lon: 76.2998 },
  { state: "Maharashtra", district: "Mumbai", lat: 19.0760, lon: 72.8777 },
  { state: "Maharashtra", district: "Pune", lat: 18.5204, lon: 73.8567 },
  { state: "Maharashtra", district: "Nagpur", lat: 21.1458, lon: 79.0882 },
  { state: "Maharashtra", district: "Nashik", lat: 19.9975, lon: 73.7898 },
  { state: "Gujarat", district: "Ahmedabad", lat: 23.0225, lon: 72.5714 },
  { state: "Gujarat", district: "Surat", lat: 21.1702, lon: 72.8311 },
  { state: "Rajasthan", district: "Jaipur", lat: 26.9124, lon: 75.7873 },
  { state: "Rajasthan", district: "Jodhpur", lat: 26.2389, lon: 73.0243 },
  { state: "Punjab", district: "Ludhiana", lat: 30.9010, lon: 75.8573 },
  { state: "Punjab", district: "Amritsar", lat: 31.6340, lon: 74.8723 },
  { state: "Delhi", district: "New Delhi", lat: 28.6139, lon: 77.2090 },
  { state: "Uttar Pradesh", district: "Lucknow", lat: 26.8467, lon: 80.9462 },
  { state: "Uttar Pradesh", district: "Kanpur", lat: 26.4499, lon: 80.3319 },
  { state: "Bihar", district: "Patna", lat: 25.5941, lon: 85.1376 },
  { state: "West Bengal", district: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { state: "Odisha", district: "Khordha", lat: 20.1905, lon: 85.6206 },
  { state: "Chhattisgarh", district: "Raipur", lat: 21.2514, lon: 81.6296 },
  { state: "Jharkhand", district: "Ranchi", lat: 23.3441, lon: 85.3096 },
  { state: "Uttarakhand", district: "Dehradun", lat: 30.3165, lon: 78.0322 },
  { state: "Himachal Pradesh", district: "Shimla", lat: 31.1048, lon: 77.1734 },
  { state: "Goa", district: "North Goa", lat: 15.4909, lon: 73.8278 },
  { state: "Assam", district: "Kamrup Metropolitan", lat: 26.1445, lon: 91.7905 },
  { state: "Arunachal Pradesh", district: "Papum Pare", lat: 27.0844, lon: 93.6053 },
  { state: "Manipur", district: "Imphal West", lat: 24.8170, lon: 93.9368 },
  { state: "Meghalaya", district: "East Khasi Hills", lat: 25.5788, lon: 91.8933 },
  { state: "Mizoram", district: "Aizawl", lat: 23.7307, lon: 92.7173 },
  { state: "Nagaland", district: "Kohima", lat: 25.6751, lon: 94.1086 },
  { state: "Sikkim", district: "East Sikkim", lat: 27.3314, lon: 88.6138 },
  { state: "Tripura", district: "West Tripura", lat: 23.8315, lon: 91.2868 },
  { state: "Jammu & Kashmir", district: "Srinagar", lat: 34.0837, lon: 74.7973 },
  { state: "Ladakh", district: "Leh", lat: 34.1526, lon: 77.5771 },
  { state: "Andaman & Nicobar Islands", district: "South Andaman", lat: 11.6234, lon: 92.7265 },
  { state: "Chandigarh", district: "Chandigarh", lat: 30.7333, lon: 76.7794 },
  { state: "Dadra & Nagar Haveli and Daman & Diu", district: "Daman", lat: 20.4143, lon: 72.8324 },
  { state: "Lakshadweep", district: "Lakshadweep", lat: 10.5667, lon: 72.6417 },
  { state: "Puducherry", district: "Puducherry", lat: 11.9416, lon: 79.8083 }
];

export function resolveCoordinatesLocal(lat: number, lon: number): { state: string; district: string } {
  let minDist = Infinity;
  let bestMatch = { state: "Andhra Pradesh", district: "Guntur" };

  for (const c of MAJOR_COORDINATES) {
    const dx = lat - c.lat;
    const dy = lon - c.lon;
    const dist = dx * dx + dy * dy;
    if (dist < minDist) {
      minDist = dist;
      bestMatch = { state: c.state, district: c.district };
    }
  }

  return bestMatch;
}

export function getCoordinates(state: string, district: string): { lat: number; lon: number } {
  const match = MAJOR_COORDINATES.find(
    (c) => c.state.toLowerCase() === state.toLowerCase() && c.district.toLowerCase() === district.toLowerCase()
  );
  if (match) {
    return { lat: match.lat, lon: match.lon };
  }
  const stateMatch = MAJOR_COORDINATES.find(
    (c) => c.state.toLowerCase() === state.toLowerCase()
  );
  if (stateMatch) {
    return { lat: stateMatch.lat, lon: stateMatch.lon };
  }
  return { lat: 16.3067, lon: 80.4365 };
}

