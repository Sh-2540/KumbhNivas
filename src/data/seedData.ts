import { 
  Property, 
  NashikDestination, 
  NashikPointOfInterest, 
  Amenity, 
  Review, 
  Conversation, 
  Message 
} from '../types';

export const NASHIK_DESTINATIONS: NashikDestination[] = [
  {
    id: 'panchavati',
    name: 'Panchavati',
    marathiName: 'पंचवटी',
    tagline: 'Ancient sacred grove on the banks of holy Godavari',
    description: 'Panchavati holds deep spiritual significance as the sacred place where Lord Rama, Sita, and Lakshmana stayed during their exile. Famous for the 5 sacred banyan trees, Kalaram Temple, Sita Gumpha, and Tapovan.',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    category: 'spiritual',
    distanceFromCityCenter: '2.5 km from City Centre',
    bestTimeToVisit: 'October to March (Early mornings for Aarti)',
    highlights: ['Kalaram Temple (Black stone architecture)', 'Sita Gumpha (Cave)', 'Five sacred Banyan trees', 'Tapovan hermitage'],
    lat: 20.0069,
    lng: 73.7946,
    staysCount: 24,
    kumbhSignificance: 'Epicenter of Kumbh Mela devotional gatherings, Sadhus processions, and ancient Vedic discourses.'
  },
  {
    id: 'ramkund',
    name: 'Ramkund',
    marathiName: 'रामकुंड',
    tagline: 'The holiest bathing ghat of the Godavari River',
    description: 'Ramkund is the central consecrated pool of the Godavari River where millions of pilgrims perform the holy dip. It is believed Lord Rama bathed here and performed ancestral rites. Surrounding the kund are vibrant temple ghats and Ganga Godavari Aarti.',
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    category: 'spiritual',
    distanceFromCityCenter: '2.8 km from City Centre',
    bestTimeToVisit: 'Throughout the year (Evening Maha Aarti at 6:30 PM)',
    highlights: ['Kumbh Shahi Snan focal point', 'Evening Godavari Deepdan Aarti', 'Historic stepped ghats', 'Kapaleeshwar & Sundarnarayan Temples'],
    lat: 20.0053,
    lng: 73.7915,
    staysCount: 19,
    kumbhSignificance: 'The sacred focal point of the Nashik Kumbh Mela where the holy Shahi Snan royal dips take place.'
  },
  {
    id: 'trimbakeshwar',
    name: 'Trimbakeshwar',
    marathiName: 'त्र्यंबकेश्वर',
    tagline: 'Ancient Jyotirlinga and origin of holy Godavari at Brahmagiri',
    description: 'Home to one of the twelve sacred Jyotirlingas of Lord Shiva. The temple features a unique three-faced lingam representing Brahma, Vishnu, and Shiva, built with intricately carved black basalt.',
    image: 'https://images.unsplash.com/photo-1621847468516-1ed5d0df56fe?auto=format&fit=crop&w=1200&q=80',
    category: 'spiritual',
    distanceFromCityCenter: '28 km West of Nashik',
    bestTimeToVisit: 'July to February (Monsoon misty green landscapes)',
    highlights: ['Trimbakeshwar Jyotirlinga Temple', 'Kushavarta sacred kund', 'Peshwa stone architecture', 'Gorakhnath Cave'],
    lat: 19.9324,
    lng: 73.5307,
    staysCount: 32,
    kumbhSignificance: 'Where the Shaivite Akhadas and Naga Sadhus take their royal Shahi Snan during Simhastha Kumbh Mela.'
  },
  {
    id: 'brahmagiri',
    name: 'Brahmagiri Mountain',
    marathiName: 'ब्रह्मगिरी पर्वत',
    tagline: 'Sacred birthplace and origin peak of the Godavari River',
    description: 'The monumental sacred mountain towering over Trimbakeshwar. Reaching 1,295 meters, River Godavari originates from a secluded spring here at Gangadwar before flowing across peninsular India to the Bay of Bengal.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    category: 'nature',
    distanceFromCityCenter: '30 km West of Nashik',
    bestTimeToVisit: 'June to February (Cloud-covered plateau & waterfalls)',
    highlights: ['Gangadwar (Godavari Origin shrine)', 'Brahmagiri summit trek', 'Panoramic Sahyadri cliffs', 'Sage Gautama hermitage cave'],
    lat: 19.9280,
    lng: 73.5220,
    staysCount: 18,
    kumbhSignificance: 'The venerated mountain origin of the holy waters where pilgrims offer prayers before Shahi Snan.'
  },
  {
    id: 'pandavleni',
    name: 'Pandavleni Caves',
    marathiName: 'पांडवलेणी लेणी',
    tagline: '2000-year-old rock-cut Buddhist caves overlooking the city',
    description: 'A remarkable cluster of 24 rock-cut caves carved between the 1st century BCE and 3rd century CE into the Trirashmi hills. Features exquisite Hinayana carvings, stupas, water cisterns, and sweeping panoramic views of Nashik valley.',
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80',
    category: 'heritage',
    distanceFromCityCenter: '8 km South on Mumbai-Agra Highway',
    bestTimeToVisit: 'Sunrise or Late Afternoon (300 stone steps)',
    highlights: ['Cave 3 & Cave 10 with Chaitya halls', 'Ancient Brahmi inscriptions', 'Sunset viewpoint', 'Dadasaheb Phalke Smarak at base'],
    lat: 19.9482,
    lng: 73.7483,
    staysCount: 15,
    kumbhSignificance: 'Historic meditation sanctuaries that hosted pilgrims and monks traversing the ancient trade routes.'
  },
  {
    id: 'anjaneri',
    name: 'Anjaneri Hills',
    marathiName: 'अंजनेरी',
    tagline: 'Birthplace of Lord Hanuman amidst misty Sahyadri peaks',
    description: 'Anjaneri is revered as the birthplace of Lord Hanuman (son of Anjani Mata). Surrounded by lush Sahyadri mountain ridges, silver waterfalls during monsoons, Jain temples, and a scenic plateau trek.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    category: 'nature',
    distanceFromCityCenter: '20 km on Nashik-Trimbak Road',
    bestTimeToVisit: 'June to January (Spectacular monsoon cloudscapes)',
    highlights: ['Anjani Mata & Hanuman Temple on plateau', 'Scenic Sahyadri trek', 'Rare wildflower blooms', 'Ancient cave ruins'],
    lat: 19.9202,
    lng: 73.5786,
    staysCount: 14,
    kumbhSignificance: 'Sacred pilgrimage station along the sacred Parikrama circumambulation route.'
  },
  {
    id: 'saptashrungi',
    name: 'Saptashrungi Devi',
    marathiName: 'सप्तशृंगी देवी (वणी)',
    tagline: 'Abode of Goddess Saptashrungi atop seven mountain pinnacles',
    description: 'One of the three-and-a-half Shakti Peethas in Maharashtra. The colossal 8-foot self-manifested (Swayambhu) idol of Goddess Saptashrungi sits carved into sheer cliff rock, surrounded by 7 majestic Sahyadri peaks.',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    category: 'spiritual',
    distanceFromCityCenter: '60 km North of Nashik (Vani)',
    bestTimeToVisit: 'September to March (Ropeway / Funicular available)',
    highlights: ['Shakti Peetha shrine', 'Modern Funicular trolley ride', 'Breathtaking 1200m cliff views', 'Markandeya Hill view'],
    lat: 20.3908,
    lng: 73.9048,
    staysCount: 11,
    kumbhSignificance: 'Crucial Shakti blessing site visited by pilgrims before taking the holy Godavari snan.'
  },
  {
    id: 'gangapur',
    name: 'Gangapur & Backwaters',
    marathiName: 'गंगापूर धरण',
    tagline: 'Tranquil earthfill dam, serene backwaters & vineyards',
    description: 'Built on the Godavari River, Gangapur Dam is an expansive reservoir flanked by green vineyard estates, MTDC boat clubs, water sports, and tranquil sunset retreats.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    category: 'nature',
    distanceFromCityCenter: '10 km North-West of Nashik',
    bestTimeToVisit: 'Year-round (Sunset boat cruises)',
    highlights: ['Nashik Boat Club (Water sports)', 'Lakeside promenade & cycling', 'Proximity to boutique vineyard villas', 'Bird watching'],
    lat: 20.0381,
    lng: 73.6892,
    staysCount: 28,
    kumbhSignificance: 'Regulates the sacred waters of Godavari released into Ramkund during Shahi Snan.'
  },
  {
    id: 'igatpuri',
    name: 'Igatpuri & Western Ghats',
    marathiName: 'इगतपुरी',
    tagline: 'Misty mountain pass, waterfalls & Vipassana Pagoda',
    description: 'A picturesque hill town nestled in the Sahyadri ranges. Renowned for the monumental golden Dhamma Giri Vipassana Meditation Pagoda, Bhatsa River Valley, camel valley viewpoints, and Arthur Lake.',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    category: 'nature',
    distanceFromCityCenter: '45 km South-West on NH-160',
    bestTimeToVisit: 'June to February (Thick monsoon mist & cascading waterfalls)',
    highlights: ['Dhamma Giri Vipassana Centre', 'Tringalwadi Fort', 'Vaitarna Dam views', 'Ghatghar scenic viewpoints'],
    lat: 19.6967,
    lng: 73.5594,
    staysCount: 22,
    kumbhSignificance: 'Peaceful mountain gateway for pilgrims arriving from Mumbai and Pune regions.'
  },
  {
    id: 'nashik-vineyards',
    name: 'Nashik Vineyards',
    marathiName: 'नाशिक द्राक्षबागा व वाईनरी',
    tagline: 'India’s Wine Capital with sun-drenched vineyards & boutique estates',
    description: 'Nashik is internationally known as the Wine Capital of India, nestled in a Mediterranean-like microclimate. Tour world-class wineries such as Sula, York, Soma, and Grover Zampa with vineyard walks, barrel rooms, and scenic lake-facing bistros.',
    image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1200&q=80',
    category: 'vineyard',
    distanceFromCityCenter: '12 km West along Gangapur-Savargaon Road',
    bestTimeToVisit: 'November to March (Grape harvest and stomping season)',
    highlights: ['Sula Vineyards & Tasting Room', 'York Winery sunset deck', 'Soma Vine Village & Agro-resort', 'Harvest festivals'],
    lat: 20.0075,
    lng: 73.6853,
    staysCount: 26,
    kumbhSignificance: 'Modern agro-tourism anchor drawing international and domestic visitors year-round.'
  },
  {
    id: 'godavari-heritage',
    name: 'Godavari Heritage & Ghats',
    marathiName: 'गोदावरी वारसा व प्राचीन वाडे',
    tagline: 'Historic riverside heritage, timber wadas and sacred aarti ghats',
    description: 'The cultural soul of old Nashik along the Godavari riverfront. Lined with century-old Peshwa wadas, sacred stepped ghats, ancient stone bridges, and illuminated evening Deepotsav lamp offerings.',
    image: 'https://images.unsplash.com/photo-1578321272176-b7bbc067950f?auto=format&fit=crop&w=1200&q=80',
    category: 'heritage',
    distanceFromCityCenter: '2 km from City Centre',
    bestTimeToVisit: 'Evening twilight for Godavari deepotsav lamps',
    highlights: ['Sarkar Wada & old wooden architecture', 'Ahilyabai Holkar stepped ghats', 'Sundarnarayan Temple view', 'Traditional brassware bazaars'],
    lat: 20.0040,
    lng: 73.7930,
    staysCount: 20,
    kumbhSignificance: 'The sacred river corridor where centuries of pilgrim traditions and cultural festivities unfold.'
  },
  {
    id: 'muktidham',
    name: 'Muktidham Temple',
    marathiName: 'मुक्तीधाम मंदिर',
    tagline: 'Pure white Makrana marble temple with 12 Jyotirlinga replicas',
    description: 'Constructed entirely from pristine white marble quarried in Makrana, Rajasthan. The walls are inscribed with the entire eighteen chapters of the Bhagavad Gita. Houses life-sized replicas of all 12 sacred Jyotirlingas of India.',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    category: 'spiritual',
    distanceFromCityCenter: '7 km South-East (Near Nashik Road Station)',
    bestTimeToVisit: 'Morning 6:00 AM to 9:00 PM',
    highlights: ['12 Jyotirlinga replicas under one roof', '18 chapters of Bhagavad Gita carved in marble', 'Dharamsala accommodations', 'Proximity to railway junction'],
    lat: 19.9575,
    lng: 73.8341,
    staysCount: 16,
    kumbhSignificance: 'Major arrival hub and pilgrim reception center next to Nashik Road Railway Junction.'
  },
  {
    id: 'nashik-culinary',
    name: 'Nashik Misal & Food Trail',
    marathiName: 'नाशिक मिसळ व खाद्यसंस्कृती',
    tagline: 'World-famous spicy chulivarchi misal, sweet jalebi & food heritage',
    description: 'Nashik is legendary for its vibrant food culture—from woodfire earthen-cooked Misal Pav with spicy rassa, to pure ghee jalebi in old bazaars, and fresh agricultural bounties straight from local farms.',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80',
    category: 'food',
    distanceFromCityCenter: 'Across Gangapur Road & Old Nashik',
    bestTimeToVisit: 'Morning breakfast (7:30 AM – 11:30 AM)',
    highlights: ['Sadhana Chulivarchi Misal', 'Shamsundar spicy tarri', 'Budha Halwai pure ghee jalebis', 'Old Nashik spice bazaars'],
    lat: 20.0150,
    lng: 73.7400,
    staysCount: 20,
    kumbhSignificance: 'Traditional Annadan and Maharashtrian hospitality served to pilgrims and travelers.'
  }
];

// Runtime Uniqueness Validator to enforce image URL uniqueness across all destinations
export function validateDestinationImagesUniqueness(destinations: NashikDestination[]): boolean {
  const seenUrls = new Set<string>();
  for (const dest of destinations) {
    if (!dest.image || dest.image.trim() === '') {
      console.warn(`[KumbhNivas] Warning: Destination "${dest.name}" has an empty image URL.`);
      return false;
    }
    if (seenUrls.has(dest.image)) {
      console.error(`[KumbhNivas] Duplicate image URL detected for destination "${dest.name}": ${dest.image}`);
      return false;
    }
    seenUrls.add(dest.image);
  }
  return true;
}

// Auto-run validation
validateDestinationImagesUniqueness(NASHIK_DESTINATIONS);


export const NASHIK_POINTS_OF_INTEREST: NashikPointOfInterest[] = [
  // Temples & Spiritual
  {
    id: 'poi-trimbakeshwar',
    title: 'Trimbakeshwar Jyotirlinga Temple',
    marathiTitle: 'श्री त्र्यंबकेश्वर ज्योतिर्लिंग मंदिर',
    category: 'temple',
    description: 'One of the 12 sacred Jyotirlingas, dating back to Peshwa Balaji Baji Rao. Black stone architectural marvel.',
    image: 'https://images.unsplash.com/photo-1609766857329-873b88b0a9df?auto=format&fit=crop&w=800&q=80',
    lat: 19.9324,
    lng: 73.5307,
    area: 'Trimbak town',
    timings: '5:30 AM – 9:00 PM',
    entryFee: 'Free (VIP Darshan Pass available)',
    kumbhSignificance: 'Seat of Shaiva Akhadas for Kumbh Shahi Snan',
    tags: ['Jyotirlinga', 'Peshwa Architecture', 'Sacred']
  },
  {
    id: 'poi-kalaram',
    title: 'Shree Kalaram Mandir',
    marathiTitle: 'काळाराम मंदिर',
    category: 'temple',
    description: 'Built in 1782 with black stone extracted from Ramshej hills. Features 2-foot high black idol of Lord Rama.',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    lat: 20.0078,
    lng: 73.7961,
    area: 'Panchavati',
    timings: '5:00 AM – 10:00 PM',
    entryFee: 'Free',
    kumbhSignificance: 'Central congregation temple for Vaishnavite Akhadas',
    tags: ['Heritage', 'Black Stone', 'Ramayana']
  },
  {
    id: 'poi-muktidham',
    title: 'Muktidham Marble Temple',
    marathiTitle: 'मुक्तीधाम',
    category: 'temple',
    description: 'Built of pure Makrana white marble with replicas of 12 Jyotirlingas and the complete Bhagavad Gita.',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    lat: 19.9575,
    lng: 73.8341,
    area: 'Nashik Road',
    timings: '6:00 AM – 8:30 PM',
    entryFee: 'Free',
    tags: ['Marble', 'Jyotirlinga Replicas', 'Railway Station Area']
  },
  {
    id: 'poi-saptashrungi',
    title: 'Shree Saptashrungi Nivasini Devi Temple',
    marathiTitle: 'सप्तशृंगी देवी गड',
    category: 'temple',
    description: 'Shakti Peetha nestled on a cliff surrounded by 7 peaks. 8-foot Swayambhu idol with 18 arms.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    lat: 20.3908,
    lng: 73.9048,
    area: 'Vani, Kalwan',
    timings: '5:00 AM – 9:00 PM',
    entryFee: 'Free (Funicular: ₹100 round-trip)',
    tags: ['Shakti Peetha', 'Funicular', 'Mountain Views']
  },

  // Ghats
  {
    id: 'poi-ramkund',
    title: 'Ramkund Holy Bathing Ghat',
    marathiTitle: 'रामकुंड गोदावरी घाट',
    category: 'ghat',
    description: 'The holiest stepped ghat of River Godavari. Daily evening Maha Aarti and historic immersion spot.',
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80',
    lat: 20.0053,
    lng: 73.7915,
    area: 'Panchavati',
    timings: 'Open 24 Hours (Aarti 6:30 PM)',
    kumbhSignificance: 'Main Shahi Snan ghat for millions of pilgrims',
    tags: ['Holy Dip', 'Deepdan Aarti', 'Godavari']
  },
  {
    id: 'poi-kushavarta',
    title: 'Kushavarta Kund (Trimbak)',
    marathiTitle: 'कुशावर्त तीर्थ',
    category: 'ghat',
    description: 'Sacred stepped tank in Trimbakeshwar where the Godavari re-emerges after descending Brahmagiri.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    lat: 19.9312,
    lng: 73.5332,
    area: 'Trimbakeshwar',
    timings: '4:30 AM – 9:00 PM',
    kumbhSignificance: 'Holy water tank where Naga Sadhus take ceremonial dip',
    tags: ['Sacred Tank', 'Trimbak', 'Ancient']
  },

  // Attractions & Heritage
  {
    id: 'poi-pandavleni',
    title: 'Pandavleni Buddhist Rock-Cut Caves',
    marathiTitle: 'पांडवलेणी लेणी',
    category: 'attraction',
    description: '24 Hinayana Buddhist rock-cut caves carved over 2,000 years ago into the Trirashmi Hills.',
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=800&q=80',
    lat: 19.9482,
    lng: 73.7483,
    area: 'Pathardi Phata',
    timings: '8:30 AM – 5:30 PM',
    entryFee: '₹25 (Indians), ₹300 (Foreigners)',
    tags: ['Archaeological', 'Trek', 'Hinayana Caves']
  },
  {
    id: 'poi-dadasaheb',
    title: 'Dadasaheb Phalke Smarak',
    marathiTitle: 'दादासाहेब फाळके स्मारक',
    category: 'attraction',
    description: 'Memorial dedicated to the father of Indian Cinema, featuring landscaped gardens, water fountains and museum.',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    lat: 19.9495,
    lng: 73.7512,
    area: 'Pandavleni Foothills',
    timings: '10:00 AM – 8:00 PM',
    tags: ['Memorial', 'Indian Cinema', 'Gardens']
  },

  // Nature & Sahyadris
  {
    id: 'poi-gangapur-dam',
    title: 'Gangapur Dam & Boat Club',
    marathiTitle: 'गंगापूर धरण व बोट क्लब',
    category: 'nature',
    description: 'Scenic reservoir with MTDC boat club offering speedboats, jet skis, and tranquil sunset waters.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    lat: 20.0381,
    lng: 73.6892,
    area: 'Gangapur',
    timings: '9:00 AM – 6:30 PM',
    tags: ['Boating', 'Lake', 'Sunset']
  },
  {
    id: 'poi-anjaneri',
    title: 'Anjaneri Hanuman Birthplace Hill',
    marathiTitle: 'अंजनेरी डोंगर',
    category: 'nature',
    description: 'Stunning Sahyadri mountain plateau with ancient rock trails, silver waterfalls, and hilltop Hanuman temple.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    lat: 19.9202,
    lng: 73.5786,
    area: 'Nashik-Trimbak Highway',
    timings: 'Open Sunrise to Sunset',
    tags: ['Trek', 'Hanuman Temple', 'Wildflowers']
  },
  {
    id: 'poi-brahmagiri',
    title: 'Brahmagiri Mountain Peak',
    marathiTitle: 'ब्रह्मगिरी पर्वत',
    category: 'nature',
    description: 'Towering hill where Sage Gautama prayed to bring the sacred River Godavari to Earth.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    lat: 19.9390,
    lng: 73.5180,
    area: 'Trimbakeshwar',
    timings: 'Sunrise to 5:00 PM',
    tags: ['Godavari Origin', 'Sacred Trek', 'Sahyadri']
  },

  // Vineyards & Agro-Tourism
  {
    id: 'poi-sula',
    title: 'Sula Vineyards',
    marathiTitle: 'सुला वाईन्स',
    category: 'vineyard',
    description: 'Pioneering vineyard estate with guided winery tours, wine tastings, Italian bistro, and vineyard amphitheater.',
    image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80',
    lat: 20.0075,
    lng: 73.6853,
    area: 'Gangapur-Savargaon Road',
    timings: '11:00 AM – 10:00 PM',
    entryFee: '₹400 for tour & tasting',
    tags: ['Winery Tour', 'Tasting Room', 'Lakeside Bistro']
  },
  {
    id: 'poi-york',
    title: 'York Winery & Tasting Room',
    marathiTitle: 'यॉर्क वाईनरी',
    category: 'vineyard',
    description: 'Boutique family-owned estate perched overlooking the Gangapur Dam waters with premier sunset dining.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
    lat: 20.0121,
    lng: 73.6811,
    area: 'Gangapur Dam lakeside',
    timings: '12:00 PM – 10:00 PM',
    tags: ['Sunset View', 'Dam Waters', 'Cellar Door']
  },
  {
    id: 'poi-soma',
    title: 'Soma Vine Village',
    marathiTitle: 'सोमा व्हाईन व्हिलेज',
    category: 'vineyard',
    description: 'Scenic agro-resort set amidst vineyard rows with infinity pool, spa, and adventure activities.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    lat: 20.0180,
    lng: 73.6765,
    area: 'Gangapur Dam backwaters',
    timings: '11:00 AM – 9:00 PM',
    tags: ['Vineyard Resort', 'Infinity Pool', 'Spa']
  },

  // Food & Culinary Heritage
  {
    id: 'poi-sadhana-misal',
    title: 'Sadhana Chulivarchi Misal',
    marathiTitle: 'साधना चुलीवरची मिसळ',
    category: 'food',
    description: 'Iconic rural setting where spicy Misal Pav is prepared on traditional woodfire clay chulhas with crispy jalebi, papad, and buttermilk.',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
    lat: 20.0210,
    lng: 73.7120,
    area: 'Gangapur Road',
    timings: '8:00 AM – 3:30 PM',
    tags: ['Chulivarchi Misal', 'Rural Ambience', 'Iconic Breakfast']
  },
  {
    id: 'poi-shamsundar-misal',
    title: 'Shamsundar Misal',
    marathiTitle: 'शामसुंदर मिसळ',
    category: 'food',
    description: 'One of Nashik’s oldest and most revered spicy tari misal destinations, served with fragrant tarri rassa and freshly baked pav.',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    lat: 19.9820,
    lng: 73.7380,
    area: 'Satpur MIDC',
    timings: '8:00 AM – 2:00 PM',
    tags: ['Authentic Tarri', 'Peshwai Spice', 'Must Try']
  },
  {
    id: 'poi-budha-halwai',
    title: 'Budha Halwai & Kondaji Chivda',
    marathiTitle: 'बुधा हलवाई व कोंडाजी चिवडा',
    category: 'food',
    description: '100+ year old historic confectionery in Old Nashik famous for pure ghee Jalebi, Rabdi, and authentic Nashik special Pohe Chivda.',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80',
    lat: 20.0030,
    lng: 73.7910,
    area: 'Bhadrakali / Old Nashik',
    timings: '7:30 AM – 9:30 PM',
    tags: ['Heritage Sweetshop', 'Ghee Jalebi', 'Nashik Chivda']
  },

  // Transport
  {
    id: 'poi-station',
    title: 'Nashik Road Railway Station (NK)',
    marathiTitle: 'नाशिक रोड रेल्वे स्थानक',
    category: 'transport',
    description: 'Central railway junction with frequent trains to Mumbai, Pune, Nagpur, Delhi, and nationwide.',
    image: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=800&q=80',
    lat: 19.9540,
    lng: 73.8390,
    area: 'Nashik Road',
    timings: 'Open 24 Hours',
    tags: ['Rail Hub', 'Kumbh Pilgrim Reception', 'Prepaid Taxis']
  },
  {
    id: 'poi-cbs',
    title: 'Central Bus Station (CBS / MSRTC)',
    marathiTitle: 'मध्यवर्ती बस स्थानक (सीबीएस)',
    category: 'transport',
    description: 'Main intercity and local bus terminus connecting all corners of Nashik, Trimbak, Shirdi, and Pune.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    lat: 19.9972,
    lng: 73.7885,
    area: 'Old CBS, Nashik City',
    timings: 'Open 24 Hours',
    tags: ['MSRTC Buses', 'Trimbak Shuttles', 'City Centre']
  },
  {
    id: 'poi-airport',
    title: 'Nashik Airport (Ozar / ISK)',
    marathiTitle: 'नाशिक विमानतळ (ओझर)',
    category: 'transport',
    description: 'Domestic commercial airport connecting Nashik to Delhi, Bangalore, Ahmedabad, Goa, and Hyderabad.',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
    lat: 20.1189,
    lng: 73.9135,
    area: 'Ozar (20 km from City)',
    timings: 'As per flight schedules',
    tags: ['Airport', 'Flights', 'HAL Terminal']
  }
];

export const AMENITIES_LIST: Amenity[] = [
  { id: 'sattvic-food', name: 'Pure Sattvic Veg Meals', iconName: 'UtensilsCrossed', category: 'sanctity', description: 'Strictly vegetarian, onion-garlic free options available' },
  { id: 'hot-water', name: '24/7 Hot Water for Snan', iconName: 'Flame', category: 'sanctity', description: 'Essential for early Brahma Muhurta bathing & puja' },
  { id: 'temple-shuttle', name: 'Ghat & Temple Shuttle', iconName: 'Bus', category: 'comfort', description: 'Free or assisted transport to Ramkund / Trimbakeshwar' },
  { id: 'wifi', name: 'High-Speed Wi-Fi', iconName: 'Wifi', category: 'essentials', description: 'Reliable internet for remote work and connectivity' },
  { id: 'pooja-space', name: 'Dedicated Pooja Mandir', iconName: 'Sparkles', category: 'sanctity', description: 'Sacred clean altar space for personal prayers' },
  { id: 'ac', name: 'Air Conditioning', iconName: 'Wind', category: 'comfort', description: 'Climate-controlled cooling for pleasant rest' },
  { id: 'parking', name: 'Secure Private Parking', iconName: 'Car', category: 'comfort', description: 'Safe on-premise parking for cars and tourist vans' },
  { id: 'power-backup', name: '24/7 Power Inverter', iconName: 'Zap', category: 'essentials', description: 'Continuous power during festival peak loads' },
  { id: 'kitchen', name: 'Fully Equipped Kitchen', iconName: 'CookingPot', category: 'essentials', description: 'Stove, cookware, and pure water purifier' },
  { id: 'ro-water', name: 'RO Purified Drinking Water', iconName: 'Droplets', category: 'sanctity', description: 'Hygienic filtered water suitable for families' },
  { id: 'balcony-view', name: 'Godavari / Mountain View', iconName: 'Mountain', category: 'comfort', description: 'Balcony overlooking river ghats or Sahyadri hills' },
  { id: 'first-aid', name: '24/7 Pilgrim Medical Aid', iconName: 'HeartPulse', category: 'safety', description: 'First aid box and doctor-on-call assistance' }
];

export const NASHIK_PROPERTIES: Property[] = [
  {
    id: 'stay-ramkund-heritage-wada',
    title: 'Godavari Heritage Wada & Kuti',
    tagline: 'Authentic Maratha Wada stay 3 mins walk from Ramkund',
    description: 'Immerse yourself in sacred Nashik heritage. This 90-year-old restored Maratha Wada features carved teakwood pillars, a tranquil courtyard (Aangan) with Tulsi Vrindavan, modern tiled bathrooms with 24/7 hot water, and a pure Sattvic kitchen. Just 250 meters from Ramkund, you can easily walk for Brahma Muhurta snan and evening Godavari deepdan aarti.',
    category: 'homes',
    propertyType: 'Heritage Wada Home',
    city: 'Nashik',
    area: 'Panchavati (Near Ramkund)',
    address: 'Near Sita Gumpha, Panchavati, Nashik 422003',
    isApproximateLocation: true,
    lat: 20.0062,
    lng: 73.7938,
    distanceToGhats: '250m from Ramkund Bathing Ghat',
    pricePerNight: 3200,
    cleaningFee: 400,
    serviceFeeRate: 0.05,
    guestCapacity: 6,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-narayan-joshi',
      name: 'Pandit Narayan Joshi',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2018,
      responseRate: '100%',
      responseTime: 'within 15 minutes',
      languages: ['Marathi', 'Hindi', 'English', 'Sanskrit'],
      bio: 'Lifelong resident of Panchavati and priest at Godavari ghats. We cherish hosting pilgrims with authentic Maharashtrian hospitality.'
    },
    amenities: ['sattvic-food', 'hot-water', 'temple-shuttle', 'wifi', 'pooja-space', 'ro-water', 'power-backup', 'first-aid'],
    houseRules: [
      'Strictly pure vegetarian (No onion/garlic options prepared gladly)',
      'No alcohol, smoking, or tobacco allowed on premises',
      'Quiet hours between 10:00 PM and 4:30 AM to respect morning meditation'
    ],
    kumbhGuidelines: [
      'Complimentary assistance with senior citizen battery vehicle tokens',
      'Consecrated brass Ganga Jal containers provided on departure'
    ],
    rating: 4.94,
    reviewCount: 68,
    isInstantBook: true,
    isFreeCancellation: true,
    isFeatured: true,
    createdAt: '2024-01-15'
  },
  {
    id: 'stay-trimbakeshwar-brahmagiri-resort',
    title: 'Brahmagiri Sacred Foothills Cottages',
    tagline: 'Peaceful stone cottages framed by Trimbakeshwar sacred hills',
    description: 'Perched at the quiet base of Brahmagiri Mountain, just 1.2 km from the sacred Trimbakeshwar Jyotirlinga Temple. Enjoy unobstructed views of the mist-clad cliffs where River Godavari originates. Featuring natural stone architecture, landscaped herbal gardens, daily Vedic chanting sessions, and easy walking access to Kushavarta Kund.',
    category: 'guest-houses',
    propertyType: 'Eco Stone Cottage',
    city: 'Nashik',
    area: 'Trimbakeshwar',
    address: 'Brahmagiri Foothills Road, Trimbakeshwar, Nashik 422212',
    isApproximateLocation: true,
    lat: 19.9348,
    lng: 73.5284,
    distanceToGhats: '1.2 km from Trimbakeshwar Temple & Kushavarta',
    pricePerNight: 2850,
    cleaningFee: 350,
    serviceFeeRate: 0.05,
    guestCapacity: 4,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-anjali-deshmukh',
      name: 'Anjali Deshmukh',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2020,
      responseRate: '98%',
      responseTime: 'within an hour',
      languages: ['Marathi', 'Hindi', 'English'],
      bio: 'Yoga teacher and Trimbak native passionate about nature conservation and pilgrimage hospitality.'
    },
    amenities: ['hot-water', 'temple-shuttle', 'pooja-space', 'wifi', 'balcony-view', 'parking', 'sattvic-food'],
    houseRules: [
      'Vegetarian meals only',
      'Please leave footwear in the traditional foyer'
    ],
    kumbhGuidelines: [
      'Host provides guided early morning walking route to Kushavarta Kund for Shahi Snan'
    ],
    rating: 4.89,
    reviewCount: 42,
    isInstantBook: true,
    isFreeCancellation: true,
    isFeatured: true,
    createdAt: '2024-02-10'
  },
  {
    id: 'stay-gangapur-sula-vineyard-villa',
    title: 'Sula Valley Vineyard Estate Villa',
    tagline: 'Lakeside private villa amidst grape rows & Gangapur backwaters',
    description: 'Designed for families and groups who want the best of both worlds: proximity to Nashik city & spiritual sites during the day, and serene vineyard sunsets by evening. Located 4 minutes from Sula Vineyards and 15 minutes from Panchavati. Features a private plunge pool, panoramic sun deck overlooking Gangapur Dam, and chef services.',
    category: 'homes',
    propertyType: 'Entire Vineyard Villa',
    city: 'Nashik',
    area: 'Gangapur (Vineyard Valley)',
    address: 'Near York Winery, Gangapur Dam Road, Nashik 422222',
    isApproximateLocation: true,
    lat: 20.0105,
    lng: 73.6828,
    distanceToGhats: '9 km to Ramkund / Panchavati',
    pricePerNight: 8500,
    cleaningFee: 900,
    serviceFeeRate: 0.05,
    guestCapacity: 8,
    bedrooms: 3,
    beds: 4,
    bathrooms: 3,
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-vikram-patil',
      name: 'Vikram & Radhika Patil',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2019,
      responseRate: '100%',
      responseTime: 'within 10 minutes',
      languages: ['English', 'Marathi', 'Hindi'],
      bio: 'Viticulturists and Nashik ambassadors loving to share our scenic region with travellers from across the globe.'
    },
    amenities: ['wifi', 'ac', 'parking', 'kitchen', 'balcony-view', 'power-backup', 'first-aid'],
    houseRules: [
      'Quiet outdoors post 10:30 PM',
      'No loud music near vineyard rows'
    ],
    rating: 4.96,
    reviewCount: 54,
    isInstantBook: false,
    isFreeCancellation: true,
    isFeatured: true,
    createdAt: '2024-03-01'
  },
  {
    id: 'stay-pandavleni-hillside-suite',
    title: 'Pandavleni Foothills Studio Suite',
    tagline: 'Modern, peaceful retreat facing Trirashmi Buddhist Hills',
    description: 'A stylish, high-ceiling studio situated directly at the foothills of ancient Pandavleni Caves. Perfect for travellers who value tranquility, clean architecture, high-speed Wi-Fi, and quick access to Mumbai-Agra Highway (NH-160). 12 minutes drive to Panchavati ghats.',
    category: 'apartments',
    propertyType: 'Entire Studio Apartment',
    city: 'Nashik',
    area: 'Pathardi Phata (Pandavleni)',
    address: 'Governor Hills Society, Pathardi Phata, Nashik 422010',
    isApproximateLocation: true,
    lat: 19.9510,
    lng: 73.7530,
    distanceToGhats: '7.5 km to Ramkund',
    pricePerNight: 2100,
    cleaningFee: 250,
    serviceFeeRate: 0.05,
    guestCapacity: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-rohit-kale',
      name: 'Rohit Kale',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      isSuperhost: false,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2021,
      responseRate: '96%',
      responseTime: 'within 30 minutes',
      languages: ['English', 'Marathi', 'Hindi'],
      bio: 'Architect working in Nashik. I love heritage restoration and mountain cycling.'
    },
    amenities: ['wifi', 'ac', 'kitchen', 'parking', 'balcony-view', 'power-backup'],
    houseRules: [
      'Strictly non-smoking interior'
    ],
    rating: 4.82,
    reviewCount: 29,
    isInstantBook: true,
    isFreeCancellation: true,
    createdAt: '2024-04-12'
  },
  {
    id: 'stay-anjaneri-valley-orchard',
    title: 'Anjaneri Valley Orchard Homestay',
    tagline: 'Rustic farmhouse surrounded by mango groves & Hanuman peak views',
    description: 'Escape to nature midway between Nashik city and Trimbakeshwar. Nestled in a 3-acre organic pomegranate and mango orchard with clear views of Anjaneri Hill (the revered birthplace of Lord Hanuman). Wake up to birdsong, savor home-cooked Maharashtrian vegetarian bhakri, and enjoy cool Sahyadri breezes.',
    category: 'unique-stays',
    propertyType: 'Organic Orchard Farmstay',
    city: 'Nashik',
    area: 'Anjaneri (Trimbak Highway)',
    address: 'Post Anjaneri, Nashik-Trimbak Road, Nashik 422213',
    isApproximateLocation: true,
    lat: 19.9245,
    lng: 73.5820,
    distanceToGhats: '7 km to Trimbak, 18 km to Ramkund',
    pricePerNight: 3600,
    cleaningFee: 350,
    serviceFeeRate: 0.05,
    guestCapacity: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-sunil-gaikwad',
      name: 'Sunil Gaikwad',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2017,
      responseRate: '100%',
      responseTime: 'within 20 minutes',
      languages: ['Marathi', 'Hindi', 'English'],
      bio: 'Farmer and avid trekker. Proud to share our heritage farm and organic seasonal produce with yatris.'
    },
    amenities: ['sattvic-food', 'hot-water', 'parking', 'balcony-view', 'wifi', 'first-aid', 'pooja-space'],
    houseRules: [
      'Pure vegetarian dining',
      'Respect farm animals and orchard plants'
    ],
    kumbhGuidelines: [
      'Private parking available for large pilgrim vehicles and tempo travellers'
    ],
    rating: 4.93,
    reviewCount: 38,
    isInstantBook: true,
    isFreeCancellation: true,
    createdAt: '2024-02-18'
  },
  {
    id: 'stay-muktidham-pilgrim-guest-house',
    title: 'Muktidham Pilgrimage Suites & Nivas',
    tagline: 'Spotless AC rooms 400m from Nashik Road Railway Station',
    description: 'Convenient, highly rated pilgrim accommodation directly opposite Muktidham Temple. Excellent for travellers arriving by train at Nashik Road Junction. Features spotlessly clean rooms, lift access, pure vegetarian Bhojanalaya downstairs, 24-hour hot water, and instant city bus connections to Panchavati and Trimbakeshwar.',
    category: 'guest-houses',
    propertyType: 'Pilgrim Suite',
    city: 'Nashik',
    area: 'Nashik Road (Near Station)',
    address: 'Station Road, Opp. Muktidham, Nashik Road 422101',
    isApproximateLocation: false,
    lat: 19.9568,
    lng: 73.8355,
    distanceToGhats: '7 km to Ramkund Ghat',
    pricePerNight: 1650,
    cleaningFee: 150,
    serviceFeeRate: 0.05,
    guestCapacity: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-kailash-sharma',
      name: 'Kailash Sharma',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2019,
      responseRate: '100%',
      responseTime: 'within 5 minutes',
      languages: ['Hindi', 'Marathi', 'English', 'Gujarati'],
      bio: 'Devoted to making every pilgrim’s arrival and stay seamless and economical.'
    },
    amenities: ['hot-water', 'ac', 'wifi', 'ro-water', 'power-backup', 'first-aid', 'sattvic-food'],
    houseRules: [
      'Strictly non-smoking, pure veg only',
      'Valid Government Photo ID required at check-in'
    ],
    kumbhGuidelines: [
      '24-hour luggage locker facility for Yatris during Snan days'
    ],
    rating: 4.88,
    reviewCount: 92,
    isInstantBook: true,
    isFreeCancellation: true,
    createdAt: '2024-01-20'
  },
  {
    id: 'stay-igatpuri-cloud-mist-villa',
    title: 'Sahyadri Cloud Mist Retreat (Igatpuri)',
    tagline: 'Tranquil mountain villa near Dhamma Giri Vipassana Centre',
    description: 'Immerse in the cool, verdant mountain air of Igatpuri in the Western Ghats, 40 minutes from Nashik city. Surrounded by waterfalls and rolling green hills. Ideal for meditation retreats, family getaways, and cool monsoon holidays.',
    category: 'homes',
    propertyType: 'Mountain Villa',
    city: 'Nashik',
    area: 'Igatpuri (Western Ghats)',
    address: 'Near Vipassana Pagoda, Igatpuri, Nashik 422403',
    isApproximateLocation: true,
    lat: 19.6980,
    lng: 73.5620,
    distanceToGhats: '42 km to Ramkund / Trimbak',
    pricePerNight: 4900,
    cleaningFee: 500,
    serviceFeeRate: 0.05,
    guestCapacity: 6,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-meera-shah',
      name: 'Meera Shah',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
      isSuperhost: true,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2018,
      responseRate: '99%',
      responseTime: 'within 15 minutes',
      languages: ['English', 'Gujarati', 'Hindi', 'Marathi'],
      bio: 'Meditation practitioner and nature lover. Our mountain villa is a sanctuary of peace.'
    },
    amenities: ['wifi', 'parking', 'balcony-view', 'hot-water', 'kitchen', 'power-backup'],
    houseRules: [
      'Quiet retreat environment',
      'Vegetarian and vegan friendly'
    ],
    rating: 4.95,
    reviewCount: 36,
    isInstantBook: true,
    isFreeCancellation: true,
    createdAt: '2024-03-25'
  },
  {
    id: 'stay-someshwar-riverside-cottage',
    title: 'Someshwar Riverbanks Cottage',
    tagline: 'Peaceful riverside stay near historic Someshwar Waterfalls & Shiva temple',
    description: 'Located in the green Someshwar belt along the Godavari River. Features lawn seating, private access to peaceful riverbanks, and proximity to Someshwar Temple. 10 minutes to College Road cafes and 12 minutes to Panchavati.',
    category: 'rooms',
    propertyType: 'Private Riverside Room',
    city: 'Nashik',
    area: 'Someshwar (Gangapur Road)',
    address: 'Someshwar Waterfall Road, Gangapur, Nashik 422013',
    isApproximateLocation: true,
    lat: 20.0234,
    lng: 73.7420,
    distanceToGhats: '6 km to Ramkund',
    pricePerNight: 2300,
    cleaningFee: 250,
    serviceFeeRate: 0.05,
    guestCapacity: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'
    ],
    host: {
      id: 'host-prasad-kulkarni',
      name: 'Prasad Kulkarni',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      isSuperhost: false,
      isVerified: true,
      phoneVerified: true,
      emailVerified: true,
      joinedYear: 2022,
      responseRate: '95%',
      responseTime: 'within 45 minutes',
      languages: ['Marathi', 'Hindi', 'English'],
      bio: 'Musician and nature lover residing along the Godavari.'
    },
    amenities: ['wifi', 'ac', 'parking', 'hot-water', 'balcony-view', 'sattvic-food'],
    houseRules: ['Respect riverside tranquility'],
    rating: 4.84,
    reviewCount: 22,
    isInstantBook: true,
    isFreeCancellation: true,
    createdAt: '2024-04-05'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    propertyId: 'stay-ramkund-heritage-wada',
    guestId: 'guest-amit-sharma',
    guestName: 'Amit Sharma',
    guestAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    guestLocation: 'Pune, Maharashtra',
    createdAt: 'March 2024',
    rating: 5,
    categories: { cleanliness: 5, location: 5, communication: 5, value: 5, sanctity: 5 },
    comment: 'An authentic blessed stay! Walking to Ramkund for the 5:30 AM snan took less than 4 minutes. Pandit Narayan Joshi provided clean Ganga Jal cans and made our family feel deeply welcome. The Wada courtyard is so serene.'
  },
  {
    id: 'rev-2',
    propertyId: 'stay-ramkund-heritage-wada',
    guestId: 'guest-sneha-iyer',
    guestName: 'Sneha & Venkat Iyer',
    guestAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    guestLocation: 'Bengaluru, Karnataka',
    createdAt: 'February 2024',
    rating: 5,
    categories: { cleanliness: 5, location: 5, communication: 5, value: 5, sanctity: 5 },
    comment: 'Spotless cleanliness and pure Sattvic meals. The proximity to Kalaram Temple and Ramkund made our Kumbh pilgrimage unforgettable.'
  },
  {
    id: 'rev-3',
    propertyId: 'stay-trimbakeshwar-brahmagiri-resort',
    guestId: 'guest-manish-gupta',
    guestName: 'Manish Gupta',
    guestAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    guestLocation: 'Ahmedabad, Gujarat',
    createdAt: 'January 2024',
    rating: 5,
    categories: { cleanliness: 5, location: 5, communication: 5, value: 5, sanctity: 5 },
    comment: 'The backdrop of Brahmagiri hills is simply breathtaking. Anjali ji helped arrange our early morning Trimbakeshwar Jyotirlinga darshan smoothly. Truly peaceful!'
  }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    propertyId: 'stay-ramkund-heritage-wada',
    propertyTitle: 'Godavari Heritage Wada & Kuti',
    propertyImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80',
    hostId: 'host-narayan-joshi',
    hostName: 'Pandit Narayan Joshi',
    hostAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    guestId: 'current-user-id',
    guestName: 'Pilgrim Guest',
    lastMessage: 'Namaste! We have arranged the early morning shuttle to Ramkund for you.',
    lastMessageAt: '10:30 AM',
    unreadCount: 1
  },
  {
    id: 'conv-2',
    propertyId: 'stay-trimbakeshwar-brahmagiri-resort',
    propertyTitle: 'Brahmagiri Sacred Foothills Cottages',
    propertyImage: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=600&q=80',
    hostId: 'host-anjali-deshmukh',
    hostName: 'Anjali Deshmukh',
    hostAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    guestId: 'current-user-id',
    guestName: 'Pilgrim Guest',
    lastMessage: 'Looking forward to hosting your family for the auspicious Trimbak darshan!',
    lastMessageAt: 'Yesterday',
    unreadCount: 0
  }
];

export const INITIAL_MESSAGES: { [conversationId: string]: Message[] } = {
  'conv-1': [
    {
      id: 'm1',
      conversationId: 'conv-1',
      senderId: 'current-user-id',
      senderName: 'Pilgrim Guest',
      senderRole: 'guest',
      text: 'Namaste Pandit ji, we are arriving at Nashik Road railway station around 6:00 AM. Is early luggage drop available?',
      createdAt: '9:15 AM',
      isRead: true
    },
    {
      id: 'm2',
      conversationId: 'conv-1',
      senderId: 'host-narayan-joshi',
      senderName: 'Pandit Narayan Joshi',
      senderRole: 'host',
      text: 'Hari Om! Yes, certainly. Your luggage can be safely placed in the Wada reception while you take the morning holy dip at Ramkund. Hot herbal tea will be ready.',
      createdAt: '9:40 AM',
      isRead: true
    },
    {
      id: 'm3',
      conversationId: 'conv-1',
      senderId: 'host-narayan-joshi',
      senderName: 'Pandit Narayan Joshi',
      senderRole: 'host',
      text: 'Namaste! We have arranged the early morning shuttle to Ramkund for you.',
      createdAt: '10:30 AM',
      isRead: false
    }
  ],
  'conv-2': [
    {
      id: 'm4',
      conversationId: 'conv-2',
      senderId: 'current-user-id',
      senderName: 'Pilgrim Guest',
      senderRole: 'guest',
      text: 'Hello Anjali ji, how far is the trek to Brahmagiri Godavari origin from the cottages?',
      createdAt: 'Yesterday, 3:00 PM',
      isRead: true
    },
    {
      id: 'm5',
      conversationId: 'conv-2',
      senderId: 'host-anjali-deshmukh',
      senderName: 'Anjali Deshmukh',
      senderRole: 'host',
      text: 'The trail starts right from our backyard lane! It is approximately 750 stone steps to the sacred cave, taking about 1.5 hours at a relaxed pace. Looking forward to hosting your family for the auspicious Trimbak darshan!',
      createdAt: 'Yesterday, 4:15 PM',
      isRead: true
    }
  ]
};
