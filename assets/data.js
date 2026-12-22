/* ==========================================================================
   Rumah Kita — Authoritative Malaysian Traditional House Data, Hotspots & Quizzes
   ========================================================================== */

window.RumahKita = window.RumahKita || {};

window.RumahKita.HOUSES = {
  melayu: {
    id: 'melayu',
    chapter: 'Chapter 01',
    markerCode: 'RK-MK-01',
    name: 'Rumah Melayu',
    shortName: 'Rumah Melayu',
    subtitle: 'Traditional Raised Malay Timber House',
    region: 'Melaka & Peninsular Malaysia',
    summary:
      'An iconic raised tropical timber dwelling built without nails using mortise-and-tenon joinery. Its steep pitched roof, carved fascia trim (papan cantik), elevated stilt floor, covered veranda (serambi), and Melaka-style plastered masonry front staircase (tangga batu) embody climatic intelligence and Malay hospitality.',
    cardHighlight: 'Steep gable roof, carved filigree eaves, elevated timber stilts & curved Melaka tangga batu.',
    tags: ['Bumbung Panjang', 'Tiang Alas', 'Tangga Batu', 'Serambi'],
    specs: [
      { label: 'Structure', value: 'Raised Timber Stilts' },
      { label: 'Roof Form', value: 'Steep Twin Gable' },
      { label: 'Entryway', value: 'Curved Tangga Batu' },
      { label: 'Climate Aid', value: 'Cross-Ventilation' }
    ],
    cameraPreset: {
      position: [11.6, 4.3, 11.4],
      target: [0.35, 2.4, 0.5]
    },
    hotspots: [
      {
        id: 'melayu-roof',
        title: 'Steep Gable Roof & Carved Fascia',
        malayTerm: 'Bumbung Panjang & Papan Cantik',
        category: 'RUMAH MELAYU · ROOFING',
        description:
          'The steep pitched gable roof sheds torrential tropical monsoon rain rapidly while trapping a warm air buffer high above the living quarters. Along every eave and gable verge runs intricately carved scalloped timber fretwork (papan cantik / lebah bergantung) that shades the walls and showcases Malay woodcraft.',
        tags: ['Monsoon Runoff', 'Carved Fretwork', 'Thermal Shade'],
        position: [0.85, 5.15, 2.35],
        cameraPos: [7.8, 5.9, 9.0],
        cameraTarget: [0.6, 4.2, 0.8]
      },
      {
        id: 'melayu-stilts',
        title: 'Raised Floor & Stilt Footings',
        malayTerm: 'Tiang Alas & Batu Alas',
        category: 'RUMAH MELAYU · ARCHITECTURE',
        description:
          'The raised floor elevates the entire timber house on vertical hardwood posts (tiang) resting on concrete or stone footing blocks (batu alas). This keeps living quarters cool through under-floor air circulation, protects against monsoon flooding and ground moisture, and deters wildlife.',
        tags: ['Under-Floor Airflow', 'Flood Resilience', 'Termite Protection'],
        position: [-1.22, 0.55, 3.92],
        cameraPos: [3.2, 1.9, 9.6],
        cameraTarget: [-0.8, 0.9, 2.8]
      },
      {
        id: 'melayu-stairs',
        title: 'Curved Masonry Front Staircase',
        malayTerm: 'Tangga Batu Melaka',
        category: 'RUMAH MELAYU · ENTRANCE',
        description:
          'A signature feature of traditional Melaka Malay homes, the curved plastered masonry staircase features twin square-capped pillars and sweeping side balustrades leading gracefully up to the covered porch. It serves both as a dignified welcome for guests and a breezy social perch in the evenings.',
        tags: ['Hospitality Threshold', 'Plastered Masonry', 'Melaka Heritage'],
        position: [2.4, 1.15, 4.85],
        cameraPos: [7.4, 2.4, 9.4],
        cameraTarget: [2.2, 1.1, 4.1]
      },
      {
        id: 'melayu-veranda',
        title: 'Covered Veranda & Carved Balustrades',
        malayTerm: 'Anjung & Serambi',
        category: 'RUMAH MELAYU · SOCIAL SPACE',
        description:
          'The wrap-around front porch (anjung) and long right-flank veranda (serambi) are shaded by deep low-hanging eaves and bordered by carved wooden vertical railings (kekisi). Traditionally, this airy semi-open zone is where guests are received and family gatherings take place.',
        tags: ['Guest Reception', 'Carved Kekisi', 'Shaded Breeze'],
        position: [4.85, 2.15, 0.1],
        cameraPos: [11.6, 3.2, 4.8],
        cameraTarget: [3.4, 2.0, 0.0]
      },
      {
        id: 'melayu-windows',
        title: 'Full-Height Louvered Windows',
        malayTerm: 'Tingkap Labuh',
        category: 'RUMAH MELAYU · VENTILATION',
        description:
          'Tall floor-to-lintel wooden shuttered windows (tingkap labuh) allow cool breezes to flow across the seated floor level where daily activities happen, while wooden louvers filter harsh equatorial sunlight without blocking airflow.',
        tags: ['Floor-Level Cooling', 'Timber Shutters', 'Daylight Control'],
        position: [0.08, 2.45, 2.45],
        cameraPos: [4.0, 3.0, 8.8],
        cameraTarget: [0.1, 2.3, 2.4]
      },
      {
        id: 'melayu-dapur',
        title: 'Connected Rear Kitchen Wing',
        malayTerm: 'Selang & Rumah Dapur',
        category: 'RUMAH MELAYU · SPATIAL ZONING',
        description:
          'Attached beside the main house via a covered passageway (selang) and served by its own white stepped side staircase, the secondary gable wing houses the family kitchen (rumah dapur). Separating it keeps cooking heat and smoke away from the main living hall.',
        tags: ['Spatial Hierarchy', 'Side Entry', 'Heat Isolation'],
        position: [-4.15, 3.1, 0.6],
        cameraPos: [-8.6, 4.2, 8.4],
        cameraTarget: [-3.8, 2.3, -0.2]
      }
    ]
  },

  negeri: {
    id: 'negeri',
    chapter: 'Chapter 02',
    markerCode: 'RK-NS-02',
    name: 'Rumah Negeri Sembilan',
    shortName: 'Negeri Sembilan',
    subtitle: 'Minangkabau-Inspired Rumah Gadang',
    region: 'Negeri Sembilan · Minangkabau Heritage',
    summary:
      'Deeply rooted in Minangkabau Adat Perpatih traditions, this majestic raised timber dwelling is unmistakable for its dramatic sweeping buffalo-horn roofs (bumbung gonjong) trimmed in luminous gold, crimson structural stilts, ebony wall panels, and intricately carved floral ukiran motifs.',
    cardHighlight: 'Sweeping 5-horn curved gonjong roof with gold trim, crimson stilts & ornate carved ukiran panels.',
    tags: ['Bumbung Gonjong', 'Anjung Tengah', 'Ukiran Motif', 'Adat Perpatih'],
    specs: [
      { label: 'Roof Form', value: '5-Spire Gonjong Horns' },
      { label: 'Palette', value: 'Ebony, Crimson & Gold' },
      { label: 'Cultural Root', value: 'Minangkabau Heritage' },
      { label: 'Foundation', value: 'Red Stilts on Stone Pad' }
    ],
    cameraPreset: {
      position: [0.2, 4.5, 16.6],
      target: [0, 3.6, 0.2]
    },
    hotspots: [
      {
        id: 'negeri-gonjong',
        title: 'Curved Buffalo-Horn Roofs',
        malayTerm: 'Bumbung Gonjong',
        category: 'NEGERI SEMBILAN · ROOF FORM',
        description:
          'The soaring concave roof ridges curve sharply upward into five pointed spires resembling water buffalo horns (gonjong), honouring the Minangkabau legend of Tambo. Gold-trimmed eaves accentuate each dramatic curve while the steep pitched surfaces shed tropical downpours efficiently.',
        tags: ['Buffalo-Horn Spires', 'Gold Fascia Trim', 'Minangkabau Identity'],
        position: [-2.95, 7.45, 0.0],
        cameraPos: [0.0, 6.4, 14.2],
        cameraTarget: [0.0, 5.4, 0.0]
      },
      {
        id: 'negeri-anjung',
        title: 'Central Projecting Entrance Pavilion',
        malayTerm: 'Anjung Tengah',
        category: 'NEGERI SEMBILAN · FACADE',
        description:
          'Projecting boldly from the center of the main hall, the entrance pavilion is crowned by its own tall pointed gonjong gable with vivid crimson cross-framing and white arched ventilation slats. It marks the ceremonial threshold of the residence.',
        tags: ['Ceremonial Entry', 'Red & White Gable', 'Symmetric Focal Point'],
        position: [0.0, 4.95, 3.05],
        cameraPos: [3.2, 4.8, 10.2],
        cameraTarget: [0.0, 4.2, 2.0]
      },
      {
        id: 'negeri-ukiran',
        title: 'Carved Minangkabau Wall Panels',
        malayTerm: 'Ukiran Pucuk Rebung & Flora',
        category: 'NEGERI SEMBILAN · ORNAMENTATION',
        description:
          'Framed in crisp white against deep black timber planking, five symmetrical decorative panels showcase traditional red-and-gold botanical scrollwork (ukiran). These motifs symbolize harmony with nature, community wisdom, and ancestral pride.',
        tags: ['Symmetrical Woodcarving', 'Royal Color Symbolism', 'Cultural Storytelling'],
        position: [-3.98, 2.75, 1.62],
        cameraPos: [-3.8, 3.0, 8.0],
        cameraTarget: [-3.1, 2.6, 1.5]
      },
      {
        id: 'negeri-stilts',
        title: 'Crimson Timber Stilts & Stone Plinth',
        malayTerm: 'Tiang Merah & Tapak Batu',
        category: 'NEGERI SEMBILAN · STRUCTURE',
        description:
          'An ordered grid of crimson hardwood pillars (tiang) elevates the living floor above a paved stone courtyard plinth, bound by bright golden horizontal perimeter beams. Raising the structure promotes airflow and shields the timber frame from damp soil.',
        tags: ['Elevated Frame', 'Stone Courtyard Pad', 'Golden Floor Beam'],
        position: [5.05, 0.95, 1.62],
        cameraPos: [7.6, 2.5, 9.8],
        cameraTarget: [3.4, 1.3, 1.0]
      },
      {
        id: 'negeri-stairs',
        title: 'Angled Side Entry Staircase',
        malayTerm: 'Tangga Sisi',
        category: 'NEGERI SEMBILAN · CIRCULATION',
        description:
          'Trimmed in golden-yellow stringers, the angled wooden staircase rises neatly from the left side of the stone plinth into the raised entrance pavilion, keeping the ceremonial central facade symmetrical and unobstructed.',
        tags: ['Side Approach', 'Gold-Trimmed Timber', 'Elevated Access'],
        position: [-2.05, 0.95, 2.45],
        cameraPos: [-4.6, 2.4, 8.6],
        cameraTarget: [-1.8, 1.1, 2.1]
      }
    ]
  },

  panjang: {
    id: 'panjang',
    chapter: 'Chapter 03',
    markerCode: 'RK-SW-03',
    name: 'Rumah Panjang',
    shortName: 'Rumah Panjang',
    subtitle: 'Sarawak Traditional Communal Longhouse',
    region: 'Sarawak · Borneo Heritage',
    summary:
      'An extraordinary linear village under a single continuous roof, traditionally built by Iban, Bidayuh, and Orang Ulu communities in Sarawak. Elevated high on dense rows of belian ironwood stilts, its sweeping shared veranda (ruai) links dozens of private family apartments (bilik) into one united community.',
    cardHighlight: 'Continuous thatched roof, tall belian stilt forest, long communal ruai veranda & twin timber staircases.',
    tags: ['Ruai Veranda', 'Bilik Apartments', 'Atap Rumbia', 'Belian Stilts'],
    specs: [
      { label: 'Living Mode', value: 'Communal Village' },
      { label: 'Roofing', value: 'Continuous Thatched' },
      { label: 'Foundation', value: 'Tall Belian Stilts' },
      { label: 'Access', value: 'Dual Timber Stairs' }
    ],
    cameraPreset: {
      position: [-19.4, 5.4, 15.8],
      target: [-0.8, 2.5, 0.4]
    },
    hotspots: [
      {
        id: 'panjang-roof',
        title: 'Continuous Thatched Gable Roof',
        malayTerm: 'Atap Rumbia / Nipah',
        category: 'RUMAH PANJANG · ROOFING',
        description:
          'A single unbroken pitched roof woven from natural sago palm or nipah leaves spans the entire length of the longhouse, uniting every family unit beneath one shared shelter. Its deep front eaves shield the communal veranda from tropical sun and heavy Borneo rain.',
        tags: ['Natural Palm Thatch', 'Unbroken Shelter', 'Deep Eave Overhang'],
        position: [-3.2, 5.15, 1.55],
        cameraPos: [-10.8, 6.4, 11.8],
        cameraTarget: [-2.0, 4.2, 0.2]
      },
      {
        id: 'panjang-ruai',
        title: 'Communal Shared Veranda Gallery',
        malayTerm: 'Ruai',
        category: 'RUMAH PANJANG · COMMUNAL SPACE',
        description:
          'The heart of longhouse life, the ruai is an uninterrupted open-air timber gallery running end-to-end behind the wooden railing. Neighbours weave mats, converse, welcome visitors, hold meetings led by the Tuai Rumah (headman), and celebrate Gawai Dayak festivals here.',
        tags: ['Social Heart', 'Continuous Railing', 'Community Unity'],
        position: [-3.6, 2.95, 2.45],
        cameraPos: [-9.2, 3.8, 8.4],
        cameraTarget: [-3.5, 2.7, 1.5]
      },
      {
        id: 'panjang-bilik',
        title: 'Private Family Apartments',
        malayTerm: 'Bilik & Pintu',
        category: 'RUMAH PANJANG · FAMILY LIVING',
        description:
          'Along the shaded inner timber wall behind the ruai sits a rhythmic row of private doorways (pintu). Each door leads into an individual family apartment (bilik) used for sleeping, cooking, and storing heirlooms—expanding seamlessly whenever new families join the longhouse.',
        tags: ['Modular Expansion', 'Private Family Rooms', 'Linked Community'],
        position: [1.6, 3.05, 0.95],
        cameraPos: [2.2, 3.7, 8.4],
        cameraTarget: [1.6, 2.8, 0.6]
      },
      {
        id: 'panjang-stilts',
        title: 'Tall Elevated Ironwood Stilts',
        malayTerm: 'Tiang Belian',
        category: 'RUMAH PANJANG · ENGINEERING',
        description:
          'Dozens of tall, decay-resistant Bornean ironwood (belian) poles lift the entire longhouse high above the rainforest clearing. Historically this guarded residents against river floods, damp jungle terrain, and intrusions while providing shaded storage space below.',
        tags: ['Belian Ironwood', 'Flood Safety', 'Shaded Undercroft'],
        position: [4.0, 1.15, 2.38],
        cameraPos: [8.0, 2.3, 9.6],
        cameraTarget: [3.2, 1.3, 1.2]
      },
      {
        id: 'panjang-stairs',
        title: 'Timber Entry Staircases',
        malayTerm: 'Tangga Kayu',
        category: 'RUMAH PANJANG · ENTRANCE',
        description:
          'Sturdy elevated timber staircases with angled handrails connect the village footpath directly to both ends of the front veranda, guiding guests smoothly up into the communal gallery.',
        tags: ['Dual End Access', 'Timber Handrails', 'Village Footpath'],
        position: [-8.8, 1.55, 3.75],
        cameraPos: [-13.6, 3.3, 9.2],
        cameraTarget: [-8.5, 1.6, 2.9]
      }
    ]
  }
};

window.RumahKita.HOUSE_ORDER = ['melayu', 'negeri', 'panjang'];

window.RumahKita.QUIZZES = {
  mixed: {
    id: 'mixed',
    title: 'MALAYSIAN HOMES',
    houseId: 'melayu',
    questions: [
      {
        question: 'Which house type is traditionally associated with communal living in a longhouse?',
        options: ['Rumah Melayu', 'Rumah Negeri Sembilan', 'Rumah Panjang', 'Rumah Limas'],
        correctIndex: 2,
        explanation:
          'A shared veranda (ruai) connects individual family homes in a Sarawak longhouse (Rumah Panjang), creating a vibrant space for communal life.'
      },
      {
        question: 'Why are traditional Malaysian timber houses built on raised stilts (tiang)?',
        options: [
          'Only to store vehicles underneath',
          'To improve airflow, prevent moisture damage, and protect against floods',
          'Because timber cannot touch stone foundations',
          'To block natural sunlight from entering windows'
        ],
        correctIndex: 1,
        explanation:
          'Elevating the floor improves under-floor ventilation in the tropical climate, guards against monsoon floods, and keeps ground dampness away from the timber.'
      },
      {
        question: 'Which state is famous for Minangkabau-inspired houses with upward-curved buffalo-horn roofs (bumbung gonjong)?',
        options: ['Sarawak', 'Perlis', 'Negeri Sembilan', 'Terengganu'],
        correctIndex: 2,
        explanation:
          'Rumah Negeri Sembilan reflects Minangkabau architectural heritage, instantly recognisable by its sweeping curved gonjong spires.'
      },
      {
        question: 'What is the traditional Malay term for the decorative carved fascia trim running along the eaves of Rumah Melayu?',
        options: ['Papan Cantik', 'Ruai', 'Bilik', 'Tapak Batu'],
        correctIndex: 0,
        explanation:
          'Papan cantik (also called papan manis or lebah bergantung) is intricately carved timber fretwork lining gable edges and eaves to shade and beautify the home.'
      },
      {
        question: 'What is the name of the long shared veranda gallery inside a Sarawak Rumah Panjang?',
        options: ['Serambi', 'Anjung', 'Ruai', 'Selang'],
        correctIndex: 2,
        explanation:
          'The ruai is the continuous communal gallery in a Sarawak longhouse where residents gather, weave, host guests, and celebrate festivals together.'
      }
    ]
  },

  melayu: {
    id: 'melayu',
    title: 'RUMAH MELAYU',
    houseId: 'melayu',
    questions: [
      {
        question: 'What purpose do the concrete or stone footing blocks (batu alas) serve under Rumah Melayu stilts?',
        options: [
          'They lift the timber posts off damp soil to prevent rot',
          'They act as decorative planters',
          'They collect rainwater for the kitchen',
          'They are only used on the roof ridge'
        ],
        correctIndex: 0,
        explanation:
          'Resting timber posts (tiang) on stone or concrete footings (batu alas) stops ground moisture and termites from decaying the structural wood.'
      },
      {
        question: 'Which iconic entrance feature is prominent on traditional Melaka-style Rumah Melayu?',
        options: [
          'A spiral metal fire escape',
          'A curved plastered masonry staircase (tangga batu) with twin pillars',
          'A rope ladder pulled up at night',
          'An underground stone tunnel'
        ],
        correctIndex: 1,
        explanation:
          'The curved Melaka tangga batu combines plastered masonry steps and sweeping balustrades as a welcoming threshold into the front porch.'
      },
      {
        question: 'How do tall full-height louvered windows (tingkap labuh) adapt Rumah Melayu to Malaysia’s climate?',
        options: [
          'They trap warm air inside during the day',
          'They direct cool breezes across the seated floor level while filtering glare',
          'They seal the house completely airtight',
          'They replace the need for a pitched roof'
        ],
        correctIndex: 1,
        explanation:
          'Because traditional daily life happens seated on floor mats, full-height louvered windows channel natural airflow right across body height.'
      },
      {
        question: 'Why is the rear kitchen wing (rumah dapur) linked via a passageway (selang) rather than placed in the center of the main hall?',
        options: [
          'To keep cooking heat and smoke separate from the main living area',
          'Because kitchens are not allowed to have roofs',
          'To prevent guests from seeing the front veranda',
          'To reduce the number of stilts needed'
        ],
        correctIndex: 0,
        explanation:
          'Separating the rumah dapur via a covered selang isolates heat, smoke, and odours from the cooler main sleeping and living space (rumah ibu).'
      },
      {
        question: 'What is the traditional social role of the covered front porch and veranda (anjung & serambi)?',
        options: [
          'Heavy livestock shelter',
          'Receiving guests and hosting breezy family gatherings',
          'Storing rainwater tanks',
          'Serving as a closed vault without airflow'
        ],
        correctIndex: 1,
        explanation:
          'Framed by carved wooden balustrades (kekisi), the anjung and serambi serve as semi-open reception areas welcoming neighbours and visitors.'
      }
    ]
  },

  negeri: {
    id: 'negeri',
    title: 'RUMAH NEGERI SEMBILAN',
    houseId: 'negeri',
    questions: [
      {
        question: 'What iconic shape inspires the dramatic sweeping roof spires (bumbung gonjong) of Rumah Negeri Sembilan?',
        options: ['Ocean waves', 'Water buffalo horns', 'Bamboo baskets', 'Lotus petals'],
        correctIndex: 1,
        explanation:
          'The curved upward-pointing gonjong spires evoke water buffalo horns, symbolising Minangkabau heritage and cultural identity.'
      },
      {
        question: 'Which cultural tradition strongly shaped the architecture of Negeri Sembilan’s traditional homes?',
        options: ['Minangkabau Adat Perpatih', 'Viking longboat craft', 'Mediterranean stone masonry', 'Arctic igloo geometry'],
        correctIndex: 0,
        explanation:
          'Minangkabau settlers brought Adat Perpatih customs and curved-roof Rumah Gadang architecture to Negeri Sembilan.'
      },
      {
        question: 'In our Negeri Sembilan Rumah Gadang design, what stands out on the dark facade walls?',
        options: [
          'Plain unpainted concrete blocks',
          'Symmetrical white-framed carved panels (ukiran) in vivid red and gold',
          'Glass curtain walls from floor to roof',
          'Corrugated blue plastic sheets'
        ],
        correctIndex: 1,
        explanation:
          'Intricate traditional Minangkabau floral scrollwork (ukiran) in red and gold contrasts dramatically against the dark ebony timber panels.'
      },
      {
        question: 'What architectural feature projects forward at the center of the front elevation?',
        options: [
          'A projecting central entrance pavilion (anjung tengah) topped by its own pointed horn gable',
          'A detached watchtower',
          'A flat concrete carport',
          'An underground cellar'
        ],
        correctIndex: 0,
        explanation:
          'The projecting central pavilion (anjung tengah) with its soaring central gonjong spire creates a regal symmetrical focal point.'
      },
      {
        question: 'Besides cultural symbolism, how does the steep curved roof geometry help in Malaysia’s tropical climate?',
        options: [
          'It holds standing rainwater on the roof',
          'It accelerates heavy monsoon rainwater runoff and creates a tall cool attic space',
          'It eliminates the need for walls',
          'It absorbs maximum afternoon heat into the rooms'
        ],
        correctIndex: 1,
        explanation:
          'The steep pitched slopes rapidly channel intense tropical rainfall off the roof while the tall volume lets warm air rise away from inhabitants.'
      }
    ]
  },

  panjang: {
    id: 'panjang',
    title: 'RUMAH PANJANG',
    houseId: 'panjang',
    questions: [
      {
        question: 'Which Malaysian state is most closely associated with traditional Rumah Panjang (longhouses)?',
        options: ['Melaka', 'Penang', 'Sarawak', 'Perlis'],
        correctIndex: 2,
        explanation:
          'Rumah Panjang are iconic traditional dwellings of Sarawak communities such as the Iban, Bidayuh, and Orang Ulu in Malaysian Borneo.'
      },
      {
        question: 'What is the name of the individual private family living units arranged along the inner wall of a longhouse?',
        options: ['Bilik', 'Gonjong', 'Tangga Batu', 'Papan Cantik'],
        correctIndex: 0,
        explanation:
          'Each door (pintu) along the shared gallery opens into a private family apartment called a bilik, while the veranda outside stays communal.'
      },
      {
        question: 'Why are Sarawak longhouses elevated high on dense rows of ironwood (belian) stilts?',
        options: [
          'To protect against river flooding, jungle terrain, and ground moisture while allowing airflow',
          'Because timber beams cannot be laid horizontally',
          'To make it impossible to add new family units',
          'To support heavy marble roofs'
        ],
        correctIndex: 0,
        explanation:
          'Tall belian stilts keep the entire community safe above seasonal river floods and damp forest soil while cooling the timber floorboards.'
      },
      {
        question: 'What traditional roofing material covers the continuous sweeping roof of the example Rumah Panjang?',
        options: [
          'Natural woven palm thatch (atap nipah / rumbia)',
          'Reinforced steel plates',
          'Tempered skylights',
          'Clay Roman barrel tiles'
        ],
        correctIndex: 0,
        explanation:
          'Layered natural palm thatch (atap rumbia or nipah) is breathable, lightweight, locally abundant in Borneo, and keeps interiors remarkably cool.'
      },
      {
        question: 'How does the continuous linear design of Rumah Panjang reflect indigenous Sarawak social values?',
        options: [
          'It isolates every family in separate distant fences',
          'It fosters collective living, mutual cooperation, and shared cultural rituals under one roof',
          'It prevents families from expanding over generations',
          'It discourages guests from visiting'
        ],
        correctIndex: 1,
        explanation:
          'Sharing one roof and the long ruai veranda strengthens community bonds, shared security, and collective celebrations like Gawai Dayak.'
      }
    ]
  }
};
