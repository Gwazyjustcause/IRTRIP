const TRIP = {
  start:'2027-01-23', end:'2027-01-30',
  categories:['Art & culture','History','Shopping','Food','Nature','Travel','Family','Other'],
  expenses:['Transport','Food','Activities','Shopping','Accommodation','Other'],
  people:['Me','Boyfriend','Shared'],
  days:[
    ['2027-01-23','Dublin adventures','Dublin','Planned','Art, books, Korean lunch and military history.','dublin','Drive to Clonmel in the evening. Allow time for the airport, rental-car pickup, parking and traffic; timings are placeholders until flight times are known.'],
    ['2027-01-24','Slow day in Clonmel','Clonmel','Flexible','A relaxed day to settle in and spend time together.','','Keep the whole day open. An optional short walk if the weather cooperates.'],
    ['2027-01-25','Medieval Kilkenny','Kilkenny','Idea','Castle grounds, historic streets and Irish craft.','kilkenny','Suggested outing; swap with a family day if needed. About 103 km / 1 h 31 min round-trip driving (city centres).'],
    ['2027-01-26','Time with family','Clonmel','Flexible','No rush, no schedule.','','Free day to relax or add something local.'],
    ['2027-01-27','Mountains & the coast','Mahon Falls / Dungarvan','Idea','Waterfalls, green hills, wild sea and harbour views.','coast','Weather-dependent. Avoid exposed walks and mountain roads in poor visibility, ice or high winds. About 120 km / 2 h 14 min round-trip driving.'],
    ['2027-01-28','Waterford or a home day','Waterford','Idea','Viking history, museum collections and the waterfront.','','A good rainy-day option. About 105 km / 1 h 52 min round-trip driving.'],
    ['2027-01-29','Cobh & Cork (optional)','Cobh / Cork','Idea','Colourful streets, maritime history and a city lunch.','','Optional longer road trip. About 223 km / 2 h 44 min round trip via Cork. Alternatively, keep the day for family. Allow time to pack.'],
    ['2027-01-30','Homeward bound','Dublin Airport','Planned','Pack, return the rental car and fly home.','','Return timing depends on your flight and rental-car return arrangements. Add a generous buffer for the drive, refuelling and airport procedures.']
  ],
  places:[
    ['gallery','National Gallery of Ireland','Art & culture','Merrion Square West, Dublin 2, Ireland',53.3409,-6.2525,'Free permanent collection; Saturday 09:15–17:30. Irish and European paintings.','https://www.nationalgallery.ie/visit-us/opening-hours',0],
    ['forbidden','Forbidden Planet Dublin','Shopping','5 Crampton Quay, Dublin 2, Ireland',53.3458,-6.2626,'Manga, comics, art books, figures and model kits. Saturday 09:30–19:00.','https://forbiddenplanet.co.uk/our-stores/dublin/',null],
    ['library','The Library Project','Art & culture','4 Temple Bar Street, Dublin 2, Ireland',53.3453,-6.2650,'Independent art, photography and visual-culture bookshop. Saturday 12:00–18:00.','https://www.thelibraryproject.ie/pages/contact',null],
    ['subcity','Sub-City Comics','Shopping','53 Mary Street, Dublin 1, Ireland',53.3480,-6.2667,'Irish independent comic shop. Verify Saturday hours before visiting.','https://www.subcitycomics.ie/pages/about-us',null],
    ['kimchi','Kimchi Hophouse','Food','160–161 Parnell Street, Dublin 1, Ireland',53.3532,-6.2627,'Korean lunch! Try bibimbap, rabokki, japchae or kimchi fried rice. Budget around €35–45 for two.','https://www.kimchihophouse.ie/menus/',40],
    ['barracks','Collins Barracks — National Museum','History','Benburb Street, Dublin 7, Ireland',53.3485,-6.2866,'Free entry; Soldiers & Chiefs and decorative arts. Saturday 10:00–17:00. Call +353 1 677 7444 to check military exhibition access.','https://www.museum.ie/en-IE/Museums/Decorative-Arts-History',0],
    ['hobby','Hobby Airsoft','Shopping','Ballymount Retail Centre, Dublin 24, Ireland',53.3215,-6.3500,'Optional retail stop by car, on the way out of town. Saturday 10:00–18:00.','https://hobbyairsoft.ie/how-to-find-us',null],
    ['clonmel','Clonmel','Family','Clonmel, County Tipperary, Ireland',52.3556,-7.7039,'Base for the trip. Relax and enjoy the town.','',0],
    ['airport','Dublin Airport','Travel','Dublin Airport, County Dublin, Ireland',53.4264,-6.2499,'Allow time for rental-car pickup/return and airport procedures.','https://www.dublinairport.com/',null],
    ['kilkenny','Kilkenny Castle','History','The Parade, Kilkenny, Ireland',52.6507,-7.2494,'Winter hours 09:30–17:00 (last entry 16:30); gardens may close earlier. Check current ticket prices.','https://www.kilkennycastle.ie/tickets-and-times/',null],
    ['design','Kilkenny Design Centre','Art & culture','Castle Yard, Kilkenny, Ireland',52.6497,-7.2494,'Browse Irish art and design; verify individual shop hours.','',null],
    ['medieval','Waterford Medieval Museum','History','Cathedral Square, Waterford, Ireland',52.2597,-7.1066,'Explore the Viking Triangle and medieval collections. Check current opening hours.','https://www.waterfordtreasures.com/',null],
    ['mahon','Mahon Falls','Nature','Mahon Falls, Comeragh Mountains, County Waterford, Ireland',52.2302,-7.5400,'Scenic mountain walk. Weather-dependent; do not travel if roads or trails are unsafe.','',0],
    ['dungarvan','Dungarvan Harbour','Nature','Dungarvan, County Waterford, Ireland',52.0888,-7.6258,'Harbour walks, cafés and coastal photography.','',0],
    ['copper','Copper Coast','Nature','Copper Coast UNESCO Global Geopark, County Waterford, Ireland',52.1351,-7.2014,'Coastal scenery and cliffs. Keep clear of cliff edges in winter weather.','',0],
    ['titanic','Titanic Experience Cobh','History','Casement Square, Cobh, County Cork, Ireland',51.8493,-8.2950,'Guided maritime history experience; winter opening published as 10:00–17:30. Advance booking recommended; current adult ticket €13.','https://titanicexperiencecobh.ie/plan-your-visit/',26],
    ['cobh','Cobh Harbour','Nature','Cobh, County Cork, Ireland',51.8503,-8.2943,'Colourful streets, St Colman’s Cathedral and harbour views.','',0],
    ['cork','Cork city centre','Shopping','Cork city centre, County Cork, Ireland',51.8985,-8.4756,'An optional city stop for food, shopping and exploring.','',null],
    ['arisu','Arisu Korean Restaurant','Food','120 Capel Street, Dublin 1, Ireland',53.3500,-6.2691,'Korean tabletop BBQ alternative; reserve a grill table and check current prices.','https://arisukorearestaurant.com/',null],
    ['chester','Chester Beatty','Art & culture','Dublin Castle, Dublin 2, Ireland',53.3423,-6.2668,'Asian and European book arts, prints and manuscripts. Check reopening, exhibitions and hours.','https://chesterbeatty.ie/',0],
    ['dundrum','Big Bang Comics','Shopping','Dundrum Town Centre, Dublin 16, Ireland',53.2887,-6.2411,'Comic and graphic-novel shop. Optional stop if there is time.','https://www.bigbangcomics.ie/',null]
  ],
  schedules:[
    [['','Arrive in Dublin','airport','Collect the rental car and park centrally. Flight timing to be added.'],['09:30','National Gallery of Ireland','gallery','Start with art and the permanent collection.'],['11:15','Forbidden Planet','forbidden','Manga & comics.'],['12:00','The Library Project','library','Art books and photography.'],['12:30','Sub-City Comics','subcity','More comics and browsing.'],['13:00','Lunch at Kimchi Hophouse','kimchi','Selected lunch spot · table not booked.'],['14:30','Collins Barracks','barracks','Soldiers & Chiefs exhibition; call ahead.'],['17:00','Hobby Airsoft','hobby','Optional stop, if time permits before 18:00 closing.'],['18:30','Drive to Clonmel','clonmel','Approximately 210 km / 2 h 11 min from central Dublin, excluding stops.']],
    [['','Family time','','Keep the day open.']],
    [['10:30','Kilkenny Castle','kilkenny','Explore the castle if open, plus parklands.'],['12:30','Lunch in Kilkenny','','Choose somewhere central.'],['14:00','Irish art & design','design','Explore the Castle Yard and medieval streets.']],
    [['','Family time','','An unplanned day.']],
    [['10:00','Mahon Falls','mahon','Only in suitable weather.'],['12:30','Lunch in Dungarvan','dungarvan','Harbour café and a stroll.'],['14:00','Harbour & photography','dungarvan','Enjoy the coast before sunset.']],
    [['10:30','Viking Triangle','medieval','Medieval Museum if open.'],['12:30','Lunch & Waterford waterfront','','Leave the afternoon open.']],
    [['10:30','Cobh waterfront','cobh','Photography and cathedral.'],['11:30','Titanic Experience','titanic','Optional tour; book if you choose this trip.'],['14:00','Cork city centre','cork','Lunch or explore before heading back to Clonmel.']],
    [['','Pack and check out','','Check you have all documents and belongings.'],['','Return rental car / Dublin Airport','airport','Set the actual time after checking the flight and rental agreement.']]
  ],
  checklist:[
    ['Documents','Passport or valid travel ID'],['Documents','Flight boarding passes'],['Documents','Rental-car confirmation and voucher'],['Documents','Driving licence and rental-company payment requirements'],['Documents','Insurance details / check residence is correct'],['Documents','Parking and rental return location'],
    ['Packing','Waterproof jacket'],['Packing','Warm layers and gloves'],['Packing','Comfortable waterproof shoes'],['Packing','UK/Ireland Type G plug adaptor'],['Packing','Phone charger and power bank'],['Packing','Camera and spare batteries'],['Packing','Medication and toiletries'],
    ['Before leaving','Download offline maps'],['Before leaving','Check flight times and rental pickup/return'],['Before leaving','Confirm museum exhibition and shop hours'],['Before leaving','Check weather before coastal/mountain outings'],['Before leaving','Export latest itinerary backup']
  ],
  budget:[['Transport',100],['Food',180],['Activities',60],['Shopping',100],['Accommodation',0],['Other',40]]
};
