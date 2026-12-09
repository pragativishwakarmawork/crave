// Demo content for Crave. Everything here is sample data from the Figma design.
const IMG = 'assets/img/';

export const USER = {
  first: 'Rhea', last: 'Sharma', city: 'Bangalore, Karnataka', rating: 4.89,
  badge: 'Adventurous Eater', photo: IMG + 'rhea.jpg',
  location: { name: 'Whitefield Home', sub: 'Bangalore, Karnataka' },
};

export const GUIDES = [
  {
    id: 'rahul', name: 'Rahul Bhatt', city: 'Delhi NCR', rating: 4.89, reviews: 120, photo: IMG + 'rahul.jpg',
    tags: ['Street Food', 'Hidden Gem Hunter', 'Spice Master', 'Desi-Style Meals', 'Budget-Friendly'],
    bio: "Knows every gali, cart, and stall worth your appetite. If it's bold, local, and full of flavor — he's already been there.",
    match: '95% match with your spicy food', rate: 800, near: false, featured: true,
    achievements: [
      ['legend', 'Local Legend', '500+ tours'], ['gem', 'Hidden Gem Hunter', '50+ spots registered'],
      ['spice', 'Spicy Trailblazer', 'Heat level: High'], ['host', 'Great Host', '4.98 rating'],
    ],
    picks: ['karims', 'parathe', 'cafeturtle'],
    stats: [['180+', 'Users Guided'], ['95%', 'Return Rate'], ['4.98', 'Avg. Rating']],
  },
  {
    id: 'alex', name: 'Alex Matthews', city: 'Mumbai', rating: 4.89, reviews: 86, photo: IMG + 'alex.jpg',
    tags: ['Local Legend', 'Comfort Picks', 'Hidden Gem Hunter', 'Street Food'],
    bio: 'I swear by comfort food and coastal classics. Proudly know those local joints no one else is talking about.',
    match: '88% match with your comfort cravings', rate: 700, near: false, featured: true,
    achievements: [
      ['legend', 'Local Legend', '320+ tours'], ['gem', 'Hidden Gem Hunter', '35+ spots registered'],
      ['spice', 'Coastal Expert', 'Seafood specialist'], ['host', 'Great Host', '4.91 rating'],
    ],
    picks: ['jpnagar', 'cafeturtle', 'laverona'],
    stats: [['140+', 'Users Guided'], ['91%', 'Return Rate'], ['4.91', 'Avg. Rating']],
  },
  {
    id: 'neha', name: 'Neha Singh', city: 'Amritsar', rating: 4.89, reviews: 98, photo: IMG + 'neha.jpg',
    tags: ['Regional Expert', 'Street Food', 'Hidden Gem Hunter', 'Home-style'],
    bio: "Home-style soul, street-food spice, and fusion flair, I'm your go-to for comforting plates with a punch.",
    match: '92% match with your home-style mood', rate: 750, near: false, featured: true,
    achievements: [
      ['legend', 'Local Legend', '410+ tours'], ['gem', 'Hidden Gem Hunter', '42+ spots registered'],
      ['spice', 'Spicy Trailblazer', 'Heat level: Medium'], ['host', 'Great Host', '4.95 rating'],
    ],
    picks: ['punjabi', 'parathe', 'karims'],
    stats: [['160+', 'Users Guided'], ['93%', 'Return Rate'], ['4.95', 'Avg. Rating']],
  },
  {
    id: 'priya', name: 'Priya Reddy', city: 'Bangalore', rating: 4.89, reviews: 74, photo: IMG + 'priya.jpg',
    tags: ['Diet Efficient', 'Sweet Tooth', 'Comfort Picks', 'Hidden Gem Hunter'],
    bio: "Sweet treats or clean eats? I'll help you find both — guilt-free & delicious.",
    match: '90% match with your sweet tooth', rate: 650, near: true, featured: false,
    achievements: [
      ['legend', 'Local Legend', '210+ tours'], ['gem', 'Hidden Gem Hunter', '30+ spots registered'],
      ['spice', 'Dessert Detective', 'Sweet level: High'], ['host', 'Great Host', '4.89 rating'],
    ],
    picks: ['cafeturtle', 'laverona', 'jpnagar'],
    stats: [['110+', 'Users Guided'], ['89%', 'Return Rate'], ['4.89', 'Avg. Rating']],
  },
  {
    id: 'tarun', name: 'Tarun Sharma', city: 'Bangalore', rating: 4.6, reviews: 61, photo: IMG + 'tarun.jpg',
    tags: ['Quick Eats', 'Budget-Friendly', 'Street Food', 'Hidden Gem Hunter', 'Late Night'],
    bio: "Always hungry, never basic. If you're lost in a food court, I'm your guy.",
    match: '85% match with your quick-eats mood', rate: 500, near: true, featured: false,
    achievements: [
      ['legend', 'Local Legend', '150+ tours'], ['gem', 'Hidden Gem Hunter', '28+ spots registered'],
      ['spice', 'Spicy Trailblazer', 'Heat level: Medium'], ['host', 'Great Host', '4.60 rating'],
    ],
    picks: ['jpnagar', 'punjabi', 'karims'],
    stats: [['90+', 'Users Guided'], ['84%', 'Return Rate'], ['4.60', 'Avg. Rating']],
  },
  {
    id: 'aiswarya', name: 'Aiswarya', city: 'Bangalore', rating: 3.7, reviews: 40, photo: IMG + 'aiswarya.jpg',
    tags: ['Vegan', 'Cocktail-Nerd', 'Street Food', 'Hidden Gem Hunter'],
    bio: "From spicy street eats to clean green bowls — I know both worlds. Let's sip, snack, and skip the clichés.",
    match: '80% match with your date-night mood', rate: 600, near: true, featured: false,
    achievements: [
      ['legend', 'Local Legend', '90+ tours'], ['gem', 'Hidden Gem Hunter', '20+ spots registered'],
      ['spice', 'Vegan Voyager', 'Plant-based pro'], ['host', 'Great Host', '4.70 rating'],
    ],
    picks: ['laverona', 'cafeturtle', 'jpnagar'],
    stats: [['60+', 'Users Guided'], ['80%', 'Return Rate'], ['4.70', 'Avg. Rating']],
  },
];

export const PLACES = [
  {
    id: 'laverona', name: 'La Verona', area: 'Whitefield', city: 'Whitefield, Bangalore', rating: 4.89, reviews: 120,
    photo: IMG + 'laverona.jpg', type: 'Italian Restaurant', price: 900, veg: true,
    tags: ['Fancy', 'Date Night', 'Italian'], sections: ['hidden', 'family', 'local'],
    gallery: [1, 2, 3, 4, 5, 6].map(n => IMG + `gallery${n}.jpg`),
    recommendedBy: [
      { guide: 'rahul', stars: 5, tag: 'Gourmet', when: '2 hours ago', text: "La Verona is a hidden gem tucked away in the city's heart — their wood-fired pizza with a delicate charred crust and fresh basil truly stands out. The ambiance feels intimate yet vibrant, perfect for winding down with good food. Their panna cotta dessert is creamy, light, and finishing it feels like a sweet reward you didn't know you needed." },
      { guide: 'aiswarya', stars: 4, tag: 'Vegan Delight', when: '1 week ago', text: "La Verona's wood-fired pizzas are a vegan's delight — light crust, bold herbs, and vibrant flavors. The alfredo pasta is creamy and plant-based." },
    ],
    stats: [['200+', 'Tables Booked'], ['92%', 'Return Rate'], ['4.96', 'Avg. Rating']],
  },
  {
    id: 'jpnagar', name: 'J.P. Nagar Food Street', area: 'J.P. Nagar', city: 'Bangalore', rating: 4.89, reviews: 95,
    photo: IMG + 'street.jpg', type: 'Street Food Market', price: 900, veg: true,
    tags: ['Hidden', 'Street Food', 'Fried Items'], sections: ['hidden', 'local'],
    gallery: [IMG + 'street.jpg', IMG + 'dhaba.jpg'],
    recommendedBy: [
      { guide: 'tarun', stars: 5, tag: 'Quick Eats', when: '3 days ago', text: 'Go hungry. Start with the masala dosa stall at the corner, then work your way down to the bhajji carts. Best after 7pm when everything is fresh off the pan.' },
    ],
    stats: [['150+', 'Visits Guided'], ['88%', 'Return Rate'], ['4.80', 'Avg. Rating']],
  },
  {
    id: 'punjabi', name: 'Punjabi Dhaba', area: 'Bangalore', city: 'Bangalore', rating: 4.89, reviews: 88,
    photo: IMG + 'street.jpg', type: 'North Indian', price: 900, veg: true,
    tags: ['Authentic Punjabi', 'Home Style Food'], sections: ['family', 'local'],
    gallery: [IMG + 'dhaba.jpg', IMG + 'street.jpg'],
    recommendedBy: [
      { guide: 'neha', stars: 5, tag: 'Home-style', when: '5 days ago', text: 'The closest thing to my nani\'s kitchen in this city. Order the sarson da saag with makki di roti and a tall glass of lassi.' },
    ],
    stats: [['180+', 'Tables Booked'], ['90%', 'Return Rate'], ['4.85', 'Avg. Rating']],
  },
  {
    id: 'karims', name: "Karim's Original", area: 'Bangalore', city: 'Bangalore', rating: 4.89, reviews: 140,
    photo: IMG + 'dhaba.jpg', type: 'Mughlai Restaurant', price: 900, veg: false,
    tags: ['Non-veg', 'Sweet Tooth', 'Mughlai'], sections: ['family'],
    gallery: [IMG + 'dhaba.jpg', IMG + 'street.jpg'],
    recommendedBy: [
      { guide: 'rahul', stars: 5, tag: 'Gourmet', when: '1 day ago', text: 'Mutton korma that has not changed in decades, and that is the point. Finish with the shahi tukda.' },
    ],
    stats: [['300+', 'Tables Booked'], ['94%', 'Return Rate'], ['4.90', 'Avg. Rating']],
  },
  {
    id: 'parathe', name: 'Parathe Wali Gali', area: 'Bangalore', city: 'Bangalore', rating: 4.7, reviews: 77,
    photo: IMG + 'dhaba.jpg', type: 'Street Food', price: 400, veg: true,
    tags: ['Street Food', 'Breakfast', 'Budget'], sections: ['local'],
    gallery: [IMG + 'dhaba.jpg'],
    recommendedBy: [
      { guide: 'neha', stars: 4, tag: 'Home-style', when: '2 weeks ago', text: 'Stuffed parathas fried in desi ghee. Try the rabri one if you are brave.' },
    ],
    stats: [['120+', 'Visits Guided'], ['86%', 'Return Rate'], ['4.70', 'Avg. Rating']],
  },
  {
    id: 'cafeturtle', name: 'Cafe Turtle', area: 'Bangalore', city: 'Bangalore', rating: 4.1, reviews: 52,
    photo: IMG + 'dhaba.jpg', type: 'Literary Cafe', price: 1500, veg: true,
    tags: ['Diet Efficient', 'Sweet Tooth', 'Cafe'], sections: ['hidden'],
    gallery: [IMG + 'dhaba.jpg'],
    recommendedBy: [
      { guide: 'priya', stars: 4, tag: 'Sweet Tooth', when: '4 days ago', text: 'Books, quiet corners and a lemon tart I keep coming back for. Great for a solo date.' },
    ],
    stats: [['90+', 'Tables Booked'], ['82%', 'Return Rate'], ['4.40', 'Avg. Rating']],
  },
];

export const GUIDE_REVIEWS = {
  rahul: [
    { name: 'Ananya M.', stars: 5, tag: 'Knowledgeable', when: '2 days ago', text: "Rahul's knowledge of Delhi street food is unmatched! Discovered amazing chaats spot I never knew existed." },
    { name: 'Vikram K.', stars: 5, tag: 'Craving Satisfied', when: '1 week ago', text: 'Perfect for spice lovers! Rahul found me places with the exact heat level I wanted. Amazing experience' },
  ],
};
export const DEFAULT_REVIEWS = [
  { name: 'Ananya M.', stars: 5, tag: 'Friendly', when: '3 days ago', text: 'Such a warm host. Every place we went to was a hit.' },
  { name: 'Vikram K.', stars: 4, tag: 'Responsive', when: '2 weeks ago', text: 'Quick replies and great recommendations. Would book again.' },
];

export const MOODS = ['Dine-in', 'Dine-out', 'Solo-date', 'Date Night', 'Fancy meal', 'Home-style', 'Diet efficient', 'No clue/Surprise me'];
export const LIKED = ['Knowledgeable', 'Responsive', 'Craving Satisfied', 'Communicative', 'Friendly'];

// Starter conversations, matching the Chats screen.
export const CHAT_SEED = {
  rahul: [
    ['in', "Hi Rhea! I see you're in the mood for comfort food today. I have some amazing spots in mind!"],
    ['out', "Yes! I'm looking for something cozy and warm. Maybe Asian cuisine?"],
    ['in', "Perfect! I know exactly the place. There's this incredible ramen shop in Japantown that serves the most comforting tonkotsu broth. It's called Marufuku Ramen - super authentic and cozy!"],
    ['out', "That sounds amazing! How's the atmosphere?"],
    ['in', "It's perfect for a solo comfort food experience! Small, intimate setting with counter seating where you can watch the chefs work. The broth is rich and creamy, and they make their noodles fresh daily. Would you like me to send you the details?"],
    ['out', 'Yes please! That sounds exactly like what I need today. 😌'],
    ['in', "Awesome! I'll send you the name, location, and a Google Maps pin. Let me know if you'd like a couple more options too—maybe something with a good dessert menu?"],
    ['out', 'A good dessert option would be amazing! I might just end up doing a solo food trail at this rate 😄'],
  ],
  priya: [
    ['out', 'Hi Priya! Are you free next weekend for a dessert trail?'],
    ['in', 'Sure, Rhea! you can book the dates on my calendar and I will plan the route.'],
  ],
  aiswarya: [
    ['in', 'Hey Rhea! Saw your booking request.'],
    ['out', 'Looking forward to meet you.'],
  ],
};
export const CHAT_TIMES = { rahul: '2:34 PM', priya: 'Yesterday', aiswarya: 'Yesterday' };
export const AUTO_REPLIES = [
  'Ooh, great question! Let me think about the best spot for that.',
  "Love that idea. I'll put together a short list for you tonight.",
  'Noted! Want me to block a slot on my calendar for this?',
  "Ha, you're speaking my language. There's a place you'll love.",
];
