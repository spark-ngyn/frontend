// Detail data for UP3 areas beyond the pilot (UP3 Surabaya Barat). Generated; do not edit by hand.
//
// Real geography from OpenStreetMap (© OpenStreetMap contributors, ODbL): kelurahan, busy places
// and gardu induk (Nominatim, Overpass), main roads and feeder runs traced along real streets
// (OSRM). Planning dummies: EV hot spots and totals (scaled to data/java.ts), candidate scores,
// feeder loads and capacities. Feeder runs are not PLN data.
import type { ProvinceId } from './java';

type LatLng = [lat: number, lng: number];

export interface RegionSource {
  id: string;
  unit: string;
  province: ProvinceId;
  box: { north: number; south: number; west: number; east: number };
  center: LatLng;
  evTotal: number;
  defaultSite: { lat: number; lng: number; label: string };
  blobs: { label: string; lat: number; lng: number; sxKm: number; syKm: number; a: number }[];
  areas: [name: string, lat: number, lng: number][];
  pois: {
    id: string;
    name: string;
    kind: 'mal' | 'kampus' | 'kantor' | 'hotel';
    lat: number;
    lng: number;
  }[];
  substations: { id: string; name: string; lat: number; lng: number }[];
  feeders: {
    id: string;
    name: string;
    substation: string;
    loadPct: number;
    capacityMw: number;
    route: LatLng[];
  }[];
  roads: { name: string; kmh: number; path: LatLng[]; gates?: LatLng[] }[];
  unserved: { outline: LatLng[]; labelAt: LatLng };
  candidates: {
    id: string;
    name: string;
    district: string;
    note: string;
    address: string;
    lat: number;
    lng: number;
    market: number;
    invest: number;
    grid: 'ok' | 'warn' | 'critical';
    feederId: string;
    ev: number;
    capex: number;
    payback: number;
    plan: { dc: number; ac: number; motorBoxes: number; landM2: number };
    highlight: string;
    existing?: boolean;
  }[];
}

export const REGION_DATA: RegionSource[] = [
  {
    id: 'bulungan',
    unit: 'UP3 Bulungan',
    province: 'dki',
    box: {
      north: -6.2,
      south: -6.31,
      west: 106.765,
      east: 106.91
    },
    center: [-6.255, 106.8375],
    evTotal: 18000,
    defaultSite: {
      lat: -6.26722,
      lng: 106.78366,
      label: 'Jl. Metro Pondok Indah, Pondok Pinang'
    },
    blobs: [
      {
        label: 'Pondok Indah',
        lat: -6.2756,
        lng: 106.7828,
        sxKm: 1.6,
        syKm: 1.3,
        a: 1
      },
      {
        label: 'Senopati',
        lat: -6.232,
        lng: 106.808,
        sxKm: 1.2,
        syKm: 1,
        a: 0.95
      },
      {
        label: 'Kemang',
        lat: -6.264,
        lng: 106.8135,
        sxKm: 1.3,
        syKm: 1.1,
        a: 0.85
      },
      {
        label: 'Permata Hijau',
        lat: -6.2215,
        lng: 106.783,
        sxKm: 1,
        syKm: 0.9,
        a: 0.7
      },
      {
        label: 'Menteng',
        lat: -6.204,
        lng: 106.835,
        sxKm: 1.4,
        syKm: 0.7,
        a: 0.7
      },
      {
        label: 'Cipete',
        lat: -6.272,
        lng: 106.8,
        sxKm: 1,
        syKm: 1,
        a: 0.65
      },
      {
        label: 'Kuningan',
        lat: -6.229,
        lng: 106.832,
        sxKm: 1,
        syKm: 0.9,
        a: 0.55
      },
      {
        label: 'Lebak Bulus',
        lat: -6.299,
        lng: 106.78,
        sxKm: 1.2,
        syKm: 0.8,
        a: 0.5
      },
      {
        label: 'Pondok Labu',
        lat: -6.305,
        lng: 106.796,
        sxKm: 1,
        syKm: 0.7,
        a: 0.4
      },
      {
        label: 'Tebet',
        lat: -6.23,
        lng: 106.854,
        sxKm: 1.1,
        syKm: 0.9,
        a: 0.4
      },
      {
        label: 'Pejaten',
        lat: -6.278,
        lng: 106.832,
        sxKm: 1,
        syKm: 0.9,
        a: 0.35
      },
      {
        label: 'Kalibata',
        lat: -6.26,
        lng: 106.845,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.25
      },
      {
        label: 'Halim Perdana Kusuma',
        lat: -6.265,
        lng: 106.893,
        sxKm: 1.6,
        syKm: 1.2,
        a: 0.15
      }
    ],
    areas: [
      ['Senayan', -6.2264, 106.80884],
      ['Selong', -6.23436, 106.80647],
      ['Gunung', -6.2354, 106.79203],
      ['Melawai', -6.24613, 106.80292],
      ['Kramat Pela', -6.24539, 106.79139],
      ['Pulo', -6.25261, 106.80219],
      ['Gandaria Utara', -6.25665, 106.79092],
      ['Cipete Utara', -6.26104, 106.80491],
      ['Cipete Selatan', -6.2725, 106.80565],
      ['Pondok Pinang', -6.27557, 106.7793],
      ['Kebayoran Lama Utara', -6.24551, 106.77732],
      ['Grogol Utara', -6.21654, 106.78713],
      ['Grogol Selatan', -6.22974, 106.78027],
      ['Lebak Bulus', -6.30262, 106.77853],
      ['Pondok Labu', -6.30917, 106.79525],
      ['Cilandak Barat', -6.29031, 106.79796],
      ['Cilandak Timur', -6.29233, 106.81303],
      ['Bangka', -6.264, 106.81752],
      ['Kuningan Timur', -6.23246, 106.82882],
      ['Karet Kuningan', -6.22033, 106.82751],
      ['Menteng', -6.20174, 106.83452],
      ['Menteng Dalam', -6.2321, 106.84112],
      ['Tebet Barat', -6.23372, 106.84867],
      ['Pancoran', -6.24738, 106.84108],
      ['Duren Tiga', -6.25587, 106.83675],
      ['Pejaten Barat', -6.27267, 106.8336],
      ['Pejaten Timur', -6.28022, 106.84879],
      ['Jati Padang', -6.28901, 106.8309],
      ['Kalibata', -6.26532, 106.83913],
      ['Cawang', -6.25063, 106.86637],
      ['Halim Perdana Kusuma', -6.26568, 106.89352],
      ['Cipinang Melayu', -6.24942, 106.90005]
    ],
    pois: [
      {
        id: 'pondok-indah-mall',
        name: 'Pondok Indah Mall',
        kind: 'mal',
        lat: -6.26533,
        lng: 106.78466
      },
      {
        id: 'gandaria-city',
        name: 'Gandaria City',
        kind: 'mal',
        lat: -6.24428,
        lng: 106.78349
      },
      {
        id: 'senayan-city',
        name: 'Senayan City',
        kind: 'mal',
        lat: -6.22734,
        lng: 106.79725
      },
      {
        id: 'pacific-place',
        name: 'Pacific Place',
        kind: 'mal',
        lat: -6.22477,
        lng: 106.80985
      },
      {
        id: 'blok-m-plaza',
        name: 'Blok M Plaza',
        kind: 'mal',
        lat: -6.24431,
        lng: 106.79764
      },
      {
        id: 'kota-kasablanka',
        name: 'Kota Kasablanka',
        kind: 'mal',
        lat: -6.22326,
        lng: 106.8427
      },
      {
        id: 'lotte-mall-jakarta',
        name: 'Lotte Mall Jakarta',
        kind: 'mal',
        lat: -6.22435,
        lng: 106.82326
      },
      {
        id: 'cilandak-town-square',
        name: 'Cilandak Town Square',
        kind: 'mal',
        lat: -6.29147,
        lng: 106.79995
      },
      {
        id: 'lippo-mall-kemang',
        name: 'Lippo Mall Kemang',
        kind: 'mal',
        lat: -6.26121,
        lng: 106.8127
      },
      {
        id: 'scbd',
        name: 'Sudirman Central Business District',
        kind: 'kantor',
        lat: -6.22659,
        lng: 106.80958
      },
      {
        id: 'universitas-nasional',
        name: 'Universitas Nasional',
        kind: 'kampus',
        lat: -6.27897,
        lng: 106.84011
      },
      {
        id: 'universitas-bakrie',
        name: 'Universitas Bakrie',
        kind: 'kampus',
        lat: -6.22051,
        lng: 106.83317
      },
      {
        id: 'hotel-mulia-senayan',
        name: 'Hotel Mulia Senayan',
        kind: 'hotel',
        lat: -6.2151,
        lng: 106.797
      },
      {
        id: 'fairmont-jakarta',
        name: 'Fairmont Jakarta',
        kind: 'hotel',
        lat: -6.22206,
        lng: 106.79887
      }
    ],
    substations: [
      {
        id: 'gi-csw',
        name: 'GI CSW',
        lat: -6.23915,
        lng: 106.79807
      },
      {
        id: 'gi-pondok-indah',
        name: 'GI Pondok Indah',
        lat: -6.29242,
        lng: 106.77101
      },
      {
        id: 'gi-duren-tiga',
        name: 'GI Duren Tiga',
        lat: -6.2585,
        lng: 106.83456
      }
    ],
    feeders: [
      {
        id: 'senopati',
        name: 'Senopati',
        substation: 'gi-csw',
        loadPct: 85,
        capacityMw: 7.2,
        route: [
          [-6.23915, 106.79807],
          [-6.23684, 106.79823],
          [-6.23668, 106.7996],
          [-6.23575, 106.79971],
          [-6.23415, 106.80065],
          [-6.23254, 106.80076],
          [-6.23258, 106.80528],
          [-6.23217, 106.80585],
          [-6.23142, 106.80586],
          [-6.23193, 106.80757],
          [-6.23062, 106.80782],
          [-6.23142, 106.80957],
          [-6.23029, 106.80973],
          [-6.22866, 106.80898],
          [-6.22658, 106.809]
        ]
      },
      {
        id: 'permata-hijau',
        name: 'Permata Hijau',
        substation: 'gi-csw',
        loadPct: 55,
        capacityMw: 6.8,
        route: [
          [-6.23915, 106.79807],
          [-6.23684, 106.79823],
          [-6.23671, 106.79236],
          [-6.23578, 106.79213],
          [-6.23523, 106.79134],
          [-6.23674, 106.78799],
          [-6.2357, 106.7856],
          [-6.2358, 106.78434],
          [-6.23171, 106.78654],
          [-6.23114, 106.78582],
          [-6.22843, 106.78743],
          [-6.22761, 106.78686],
          [-6.2276, 106.78651],
          [-6.22682, 106.7867],
          [-6.22683, 106.78634],
          [-6.2264, 106.78644],
          [-6.22649, 106.78605],
          [-6.22594, 106.78593],
          [-6.22636, 106.78448],
          [-6.224, 106.78429],
          [-6.22284, 106.78514],
          [-6.22193, 106.78445],
          [-6.22066, 106.78194]
        ]
      },
      {
        id: 'pondok-indah',
        name: 'Pondok Indah',
        substation: 'gi-csw',
        loadPct: 77,
        capacityMw: 7.6,
        route: [
          [-6.23915, 106.79807],
          [-6.24283, 106.79816],
          [-6.24509, 106.79489],
          [-6.24564, 106.79474],
          [-6.2466, 106.79195],
          [-6.24632, 106.78981],
          [-6.24674, 106.78928],
          [-6.24657, 106.78853],
          [-6.24711, 106.78705],
          [-6.24753, 106.78705],
          [-6.2475, 106.78638],
          [-6.24815, 106.78628],
          [-6.24857, 106.7845],
          [-6.24943, 106.78395],
          [-6.25223, 106.78322],
          [-6.25261, 106.78404],
          [-6.25312, 106.78396],
          [-6.25389, 106.78511],
          [-6.25594, 106.78401],
          [-6.25775, 106.78421],
          [-6.25783, 106.78498],
          [-6.25888, 106.78476],
          [-6.25895, 106.7851],
          [-6.25982, 106.78535],
          [-6.26004, 106.78704],
          [-6.26254, 106.78699],
          [-6.26288, 106.78842],
          [-6.26339, 106.78816],
          [-6.26287, 106.78517],
          [-6.26446, 106.78234],
          [-6.26506, 106.78192],
          [-6.26586, 106.78205],
          [-6.26689, 106.78287],
          [-6.26764, 106.78292],
          [-6.26758, 106.78355]
        ]
      },
      {
        id: 'cilandak',
        name: 'Cilandak',
        substation: 'gi-pondok-indah',
        loadPct: 48,
        capacityMw: 6.6,
        route: [
          [-6.29242, 106.77101],
          [-6.29214, 106.77148],
          [-6.29051, 106.7709],
          [-6.28937, 106.77105],
          [-6.28934, 106.77691],
          [-6.28998, 106.77743],
          [-6.29176, 106.77745],
          [-6.29152, 106.77558],
          [-6.29261, 106.77533],
          [-6.29413, 106.77591],
          [-6.2943, 106.77641],
          [-6.29516, 106.77689],
          [-6.29537, 106.77872],
          [-6.29577, 106.77909],
          [-6.29753, 106.77649],
          [-6.29931, 106.77818],
          [-6.29768, 106.7821],
          [-6.29678, 106.78677],
          [-6.29816, 106.787],
          [-6.29826, 106.79475],
          [-6.3017, 106.79472],
          [-6.30184, 106.79763],
          [-6.30183, 106.79818],
          [-6.29726, 106.79963],
          [-6.29612, 106.79941],
          [-6.2948, 106.7984],
          [-6.29256, 106.79875]
        ]
      },
      {
        id: 'kemang',
        name: 'Kemang',
        substation: 'gi-duren-tiga',
        loadPct: 64,
        capacityMw: 7.4,
        route: [
          [-6.2585, 106.83456],
          [-6.25841, 106.83326],
          [-6.25898, 106.83322],
          [-6.25937, 106.82645],
          [-6.25874, 106.82629],
          [-6.25806, 106.8249],
          [-6.258, 106.821],
          [-6.25742, 106.82022],
          [-6.25702, 106.81837],
          [-6.25749, 106.81505],
          [-6.2609, 106.81561],
          [-6.2611, 106.81526],
          [-6.26113, 106.81564],
          [-6.26397, 106.81613],
          [-6.26757, 106.81577],
          [-6.2677, 106.815],
          [-6.26687, 106.81176],
          [-6.26833, 106.81135],
          [-6.26845, 106.81076],
          [-6.27004, 106.81057],
          [-6.27038, 106.80326],
          [-6.27242, 106.80307],
          [-6.2723, 106.80218],
          [-6.27334, 106.80199],
          [-6.27321, 106.80071],
          [-6.27768, 106.80067],
          [-6.27765, 106.80018]
        ]
      },
      {
        id: 'pasar-minggu',
        name: 'Pasar Minggu',
        substation: 'gi-duren-tiga',
        loadPct: 42,
        capacityMw: 6.2,
        route: [
          [-6.2585, 106.83456],
          [-6.25847, 106.83495],
          [-6.25885, 106.83443],
          [-6.2589, 106.83493],
          [-6.25965, 106.83495],
          [-6.25955, 106.83833],
          [-6.26027, 106.83832],
          [-6.26, 106.84324],
          [-6.26435, 106.84335],
          [-6.26879, 106.84593],
          [-6.27072, 106.84648],
          [-6.27376, 106.84642],
          [-6.27375, 106.84612],
          [-6.27494, 106.84619],
          [-6.28252, 106.84461]
        ]
      },
      {
        id: 'tebet',
        name: 'Tebet',
        substation: 'gi-duren-tiga',
        loadPct: 58,
        capacityMw: 6.9,
        route: [
          [-6.2585, 106.83456],
          [-6.25845, 106.83493],
          [-6.25876, 106.83492],
          [-6.25894, 106.83443],
          [-6.25879, 106.8376],
          [-6.25819, 106.83758],
          [-6.25826, 106.83926],
          [-6.25777, 106.83996],
          [-6.25708, 106.84012],
          [-6.25687, 106.84323],
          [-6.25353, 106.84244],
          [-6.24475, 106.84314],
          [-6.2413, 106.84473],
          [-6.24148, 106.84748],
          [-6.23949, 106.84775],
          [-6.23561, 106.84668],
          [-6.23397, 106.84749],
          [-6.23396, 106.84831],
          [-6.23279, 106.84829],
          [-6.2328, 106.84908],
          [-6.22969, 106.84963],
          [-6.23007, 106.85071]
        ]
      }
    ],
    roads: [
      {
        name: 'Jl. Jend. Sudirman – Sisingamangaraja',
        kmh: 26,
        path: [
          [-6.20196, 106.82303],
          [-6.20903, 106.82183],
          [-6.21485, 106.81846],
          [-6.22988, 106.79923],
          [-6.23212, 106.79858],
          [-6.23825, 106.79852]
        ]
      },
      {
        name: 'Jl. RS Fatmawati',
        kmh: 24,
        path: [
          [-6.25779, 106.797],
          [-6.26152, 106.79667],
          [-6.26462, 106.79742],
          [-6.27666, 106.79779],
          [-6.28213, 106.79614],
          [-6.30495, 106.79419]
        ]
      },
      {
        name: 'Jl. H.R. Rasuna Said',
        kmh: 26,
        path: [
          [-6.2128, 106.83057],
          [-6.21734, 106.83101],
          [-6.22411, 106.83297],
          [-6.22992, 106.83335],
          [-6.23299, 106.83198],
          [-6.23553, 106.82836]
        ]
      },
      {
        name: 'Jl. Pasar Minggu Raya',
        kmh: 28,
        path: [
          [-6.24404, 106.84344],
          [-6.25332, 106.84252],
          [-6.25792, 106.84352],
          [-6.26409, 106.84338],
          [-6.26949, 106.84633],
          [-6.27154, 106.84657],
          [-6.2886, 106.84356],
          [-6.29116, 106.84252]
        ]
      },
      {
        name: 'Jl. Sultan Iskandar Muda – Metro Pondok Indah',
        kmh: 30,
        path: [
          [-6.2358, 106.78444],
          [-6.23777, 106.78352],
          [-6.24813, 106.78133],
          [-6.26013, 106.78186],
          [-6.26169, 106.78231],
          [-6.2633, 106.7836],
          [-6.2698, 106.78368],
          [-6.2815, 106.78043],
          [-6.28625, 106.78035],
          [-6.28827, 106.77845]
        ]
      },
      {
        name: 'Tol Lingkar Luar Jakarta (JORR)',
        kmh: 60,
        path: [
          [-6.27002, 106.76833],
          [-6.27353, 106.76784],
          [-6.2769, 106.76871],
          [-6.28829, 106.77825],
          [-6.29025, 106.78085],
          [-6.29197, 106.78772],
          [-6.29217, 106.81843],
          [-6.2928, 106.8208],
          [-6.29597, 106.82748],
          [-6.30181, 106.83718],
          [-6.30274, 106.8399],
          [-6.30408, 106.85087],
          [-6.30262, 106.85354],
          [-6.3023, 106.85905],
          [-6.30341, 106.86007],
          [-6.30829, 106.86946],
          [-6.30845, 106.87148],
          [-6.30703, 106.87701]
        ],
        gates: [
          [-6.29062, 106.78186],
          [-6.29245, 106.8192],
          [-6.30363, 106.84468],
          [-6.30805, 106.86889],
          [-6.30719, 106.87776]
        ]
      },
      {
        name: 'Tol Dalam Kota (Gatot Subroto)',
        kmh: 60,
        path: [
          [-6.205, 106.80111],
          [-6.21405, 106.80904],
          [-6.23278, 106.82167],
          [-6.23595, 106.82605],
          [-6.24037, 106.83317],
          [-6.24323, 106.84319],
          [-6.24309, 106.85969]
        ],
        gates: [
          [-6.20667, 106.80277],
          [-6.21505, 106.80925],
          [-6.22369, 106.81553],
          [-6.23408, 106.82284],
          [-6.24248, 106.8405],
          [-6.24331, 106.85972]
        ]
      }
    ],
    unserved: {
      outline: [
        [-6.263, 106.838],
        [-6.262, 106.856],
        [-6.27, 106.872],
        [-6.282, 106.882],
        [-6.296, 106.883],
        [-6.306, 106.874],
        [-6.308, 106.856],
        [-6.304, 106.84],
        [-6.292, 106.836],
        [-6.276, 106.836]
      ],
      labelAt: [-6.286, 106.858]
    },
    candidates: [
      {
        id: 'jl-senopati',
        name: 'Senopati',
        district: 'Kebayoran Baru',
        note: 'kuliner malam, parkir padat',
        address: 'Jl. Senopati, Selong, Kebayoran Baru',
        lat: -6.23142,
        lng: 106.80957,
        market: 92,
        invest: 52,
        grid: 'critical',
        feederId: 'senopati',
        ev: 4100,
        capex: 1.9,
        payback: 6.1,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 220
        },
        highlight: 'Permintaan tertinggi, tapi penyulang sudah penuh.'
      },
      {
        id: 'metro-pondok-indah',
        name: 'Metro Pondok Indah',
        district: 'Kebayoran Lama',
        note: 'dekat PIM, hunian elite',
        address: 'Jl. Metro Pondok Indah, Pondok Pinang, Kebayoran Lama',
        lat: -6.26722,
        lng: 106.78366,
        market: 90,
        invest: 80,
        grid: 'warn',
        feederId: 'pondok-indah',
        ev: 4400,
        capex: 2.8,
        payback: 3.2,
        plan: {
          dc: 4,
          ac: 2,
          motorBoxes: 1,
          landM2: 420
        },
        highlight: 'Kantong EV terpadat di Jakarta Selatan.'
      },
      {
        id: 'kemang-raya',
        name: 'Kemang Raya',
        district: 'Mampang Prapatan',
        note: 'ekspat, kafe, Lippo Mall',
        address: 'Jl. Kemang Raya, Bangka, Mampang Prapatan',
        lat: -6.26111,
        lng: 106.81533,
        market: 86,
        invest: 79,
        grid: 'warn',
        feederId: 'kemang',
        ev: 3700,
        capex: 2.2,
        payback: 3.6,
        plan: {
          dc: 3,
          ac: 2,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Lalu lintas malam ramai, lahan SPBU tersedia.'
      },
      {
        id: 'simatupang-citos',
        name: 'TB Simatupang Citos',
        district: 'Cilandak',
        note: 'koridor kantor, akses tol',
        address: 'Jl. TB Simatupang, Cilandak Barat, Cilandak',
        lat: -6.29205,
        lng: 106.79923,
        market: 82,
        invest: 86,
        grid: 'ok',
        feederId: 'cilandak',
        ev: 3300,
        capex: 2.5,
        payback: 3,
        plan: {
          dc: 4,
          ac: 1,
          motorBoxes: 1,
          landM2: 400
        },
        highlight: 'Penyulang longgar dan dekat gerbang tol.'
      },
      {
        id: 'iskandar-muda-gandaria',
        name: 'Gandaria City',
        district: 'Kebayoran Lama',
        note: 'mal besar, lahan sempit',
        address: 'Jl. Sultan Iskandar Muda, Kebayoran Lama Selatan, Kebayoran Lama',
        lat: -6.24964,
        lng: 106.78139,
        market: 81,
        invest: 58,
        grid: 'warn',
        feederId: 'pondok-indah',
        ev: 3000,
        capex: 2.4,
        payback: 5.4,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Ramai pengunjung, harga lahan sangat tinggi.'
      },
      {
        id: 'soepeno-permata-hijau',
        name: 'Permata Hijau',
        district: 'Kebayoran Lama',
        note: 'perumahan mapan, arteri',
        address: 'Jl. Letjen Soepeno, Grogol Utara, Kebayoran Lama',
        lat: -6.2242,
        lng: 106.78638,
        market: 74,
        invest: 77,
        grid: 'ok',
        feederId: 'permata-hijau',
        ev: 2600,
        capex: 2,
        payback: 4.3,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 340
        },
        highlight: 'Seimbang: pasar kuat, penyulang masih lega.'
      },
      {
        id: 'fatmawati-cipete',
        name: 'Fatmawati Cipete',
        district: 'Kebayoran Baru',
        note: 'koridor MRT, ruko',
        address: 'Jl. RS Fatmawati, Cipete Utara, Kebayoran Baru',
        lat: -6.2675,
        lng: 106.79745,
        market: 73,
        invest: 66,
        grid: 'warn',
        feederId: 'kemang',
        ev: 2300,
        capex: 1.8,
        payback: 5.6,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 280
        },
        highlight: 'Dekat stasiun MRT, parkir terbatas.'
      },
      {
        id: 'mrt-lebak-bulus',
        name: 'Lebak Bulus',
        district: 'Cilandak',
        note: 'terminal MRT, lahan luas',
        address: 'Jl. Raya Pasar Jumat, Lebak Bulus, Cilandak',
        lat: -6.28943,
        lng: 106.77486,
        market: 64,
        invest: 84,
        grid: 'ok',
        feederId: 'cilandak',
        ev: 1900,
        capex: 1.9,
        payback: 4.9,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 2,
          landM2: 380
        },
        highlight: 'Lahan murah di ujung MRT, pasar sedang.'
      },
      {
        id: 'tebet-raya',
        name: 'Tebet Raya',
        district: 'Tebet',
        note: 'kafe, hunian padat',
        address: 'Jl. Tebet Raya, Tebet Barat, Tebet',
        lat: -6.23007,
        lng: 106.85071,
        market: 60,
        invest: 58,
        grid: 'ok',
        feederId: 'tebet',
        ev: 1200,
        capex: 1.5,
        payback: 8.4,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Pemilik EV masih sedikit di sekitar.'
      },
      {
        id: 'pasar-minggu-raya',
        name: 'Pasar Minggu',
        district: 'Pasar Minggu',
        note: 'zona belum terlayani',
        address: 'Jl. Pasar Minggu Raya, Pasar Minggu, Pasar Minggu',
        lat: -6.28252,
        lng: 106.84461,
        market: 57,
        invest: 61,
        grid: 'ok',
        feederId: 'pasar-minggu',
        ev: 950,
        capex: 1.4,
        payback: 9.2,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Mengisi celah layanan, permintaan masih tipis.'
      },
      {
        id: 'eks-gunung',
        name: 'SPKLU Umum Gunung',
        district: 'Eksisting',
        note: 'antre 38% waktu',
        address: 'Jl. Sisingamangaraja, Gunung, Kebayoran Baru',
        lat: -6.23957,
        lng: 106.79813,
        market: 88,
        invest: 62,
        grid: 'critical',
        feederId: 'senopati',
        ev: 3500,
        capex: 0.9,
        payback: 4.4,
        plan: {
          dc: 1,
          ac: 0,
          motorBoxes: 0,
          landM2: 0
        },
        highlight: 'Sering antre; tambah DC perlu naik daya.',
        existing: true
      },
      {
        id: 'eks-cipete-selatan',
        name: 'SPKLU Umum Cipete Selatan',
        district: 'Eksisting',
        note: 'antre 24% waktu',
        address: 'Jl. RS Fatmawati, Cipete Selatan, Cilandak',
        lat: -6.27753,
        lng: 106.80019,
        market: 76,
        invest: 74,
        grid: 'warn',
        feederId: 'kemang',
        ev: 2700,
        capex: 0.7,
        payback: 3.8,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 0,
          landM2: 40
        },
        highlight: 'Tambah satu DC 50 kW di lahan yang ada.',
        existing: true
      }
    ]
  },
  {
    id: 'serpong',
    unit: 'UP3 Serpong',
    province: 'banten',
    box: {
      north: -6.215,
      south: -6.325,
      west: 106.615,
      east: 106.76
    },
    center: [-6.27, 106.6875],
    evTotal: 9000,
    defaultSite: {
      lat: -6.286,
      lng: 106.66575,
      label: 'Jl. Pahlawan Seribu, Lengkong Karya'
    },
    blobs: [
      {
        label: 'BSD City',
        lat: -6.295,
        lng: 106.66,
        sxKm: 1.6,
        syKm: 1.3,
        a: 0.95
      },
      {
        label: 'Gading Serpong',
        lat: -6.248,
        lng: 106.628,
        sxKm: 1.3,
        syKm: 1.2,
        a: 1
      },
      {
        label: 'Alam Sutera',
        lat: -6.236,
        lng: 106.656,
        sxKm: 1.2,
        syKm: 1,
        a: 0.85
      },
      {
        label: 'Bintaro Jaya Sektor 9',
        lat: -6.2835,
        lng: 106.716,
        sxKm: 1.4,
        syKm: 1.1,
        a: 0.95
      },
      {
        label: 'Pondok Ranji',
        lat: -6.27,
        lng: 106.738,
        sxKm: 0.8,
        syKm: 0.8,
        a: 0.35
      },
      {
        label: 'Lengkong Kulon',
        lat: -6.283,
        lng: 106.64,
        sxKm: 1.2,
        syKm: 1,
        a: 0.75
      },
      {
        label: 'Graha Raya Bintaro',
        lat: -6.24,
        lng: 106.676,
        sxKm: 1.1,
        syKm: 0.9,
        a: 0.55
      },
      {
        label: 'Parigi Lama',
        lat: -6.274,
        lng: 106.699,
        sxKm: 1,
        syKm: 0.9,
        a: 0.6
      },
      {
        label: 'Sudimara Jaya',
        lat: -6.229,
        lng: 106.71,
        sxKm: 1.6,
        syKm: 0.9,
        a: 0.3
      },
      {
        label: 'Ciputat',
        lat: -6.315,
        lng: 106.74,
        sxKm: 1.2,
        syKm: 0.9,
        a: 0.15
      },
      {
        label: 'Rawa Buntu',
        lat: -6.308,
        lng: 106.68,
        sxKm: 0.8,
        syKm: 0.8,
        a: 0.3
      },
      {
        label: 'Larangan',
        lat: -6.242,
        lng: 106.736,
        sxKm: 1,
        syKm: 0.9,
        a: 0.15
      }
    ],
    areas: [
      ['Panunggangan Barat', -6.21912, 106.62003],
      ['Pakulonan Barat', -6.23657, 106.63376],
      ['Pakualam', -6.23509, 106.65234],
      ['Kunciran', -6.22363, 106.66801],
      ['Pakujaya', -6.23792, 106.67972],
      ['Sudimara Barat', -6.23217, 106.70602],
      ['Larangan Utara', -6.23445, 106.72725],
      ['Kreo Selatan', -6.24008, 106.74375],
      ['Curug Sangereng', -6.25432, 106.62356],
      ['Pondok Jagung', -6.25922, 106.65466],
      ['Pondok Kacang Barat', -6.25033, 106.68434],
      ['Paninggilan', -6.24705, 106.71354],
      ['Pondok Aren', -6.2599, 106.71245],
      ['Jurangmangu Timur', -6.2603, 106.73223],
      ['Pondok Karya', -6.26293, 106.74156],
      ['Jelupang', -6.26451, 106.6706],
      ['Parigi Baru', -6.27086, 106.68628],
      ['Lengkong Kulon', -6.28395, 106.63554],
      ['Lengkong Karya', -6.27456, 106.65803],
      ['Pondok Jaya', -6.27739, 106.71885],
      ['Pondok Ranji', -6.28253, 106.736],
      ['Rengas', -6.28184, 106.75131],
      ['Lengkong Gudang', -6.29216, 106.6653],
      ['Jombang', -6.29702, 106.70417],
      ['Sawah Lama', -6.2966, 106.73661],
      ['Pagedangan', -6.29746, 106.633],
      ['Cilenggang', -6.30849, 106.66643],
      ['Rawa Mekar Jaya', -6.30844, 106.69012],
      ['Serua', -6.31438, 106.71079],
      ['Cempaka Putih', -6.30198, 106.75222],
      ['Ciater', -6.32062, 106.69235]
    ],
    pois: [
      {
        id: 'aeon-mall-bsd',
        name: 'AEON Mall BSD City',
        kind: 'mal',
        lat: -6.3044,
        lng: 106.6435
      },
      {
        id: 'summarecon-mall-serpong',
        name: 'Summarecon Mall Serpong',
        kind: 'mal',
        lat: -6.24064,
        lng: 106.62836
      },
      {
        id: 'living-world-alam-sutera',
        name: 'Living World Alam Sutera',
        kind: 'mal',
        lat: -6.24485,
        lng: 106.65376
      },
      {
        id: 'mall-alam-sutera',
        name: 'Mall @ Alam Sutera',
        kind: 'mal',
        lat: -6.22201,
        lng: 106.65328
      },
      {
        id: 'bintaro-xchange-mall',
        name: 'Bintaro Xchange Mall',
        kind: 'mal',
        lat: -6.28567,
        lng: 106.72803
      },
      {
        id: 'umn',
        name: 'Universitas Multimedia Nusantara',
        kind: 'kampus',
        lat: -6.25772,
        lng: 106.61825
      },
      {
        id: 'binus-alam-sutera',
        name: 'Binus University Alam Sutera',
        kind: 'kampus',
        lat: -6.22353,
        lng: 106.64932
      },
      {
        id: 'prasetiya-mulya',
        name: 'Prasetiya Mulya Business School',
        kind: 'kampus',
        lat: -6.30014,
        lng: 106.63906
      },
      {
        id: 'pkn-stan',
        name: 'Politeknik Keuangan Negara STAN',
        kind: 'kampus',
        lat: -6.26641,
        lng: 106.73206
      },
      {
        id: 'bsd-green-office-park',
        name: 'BSD Green Office Park',
        kind: 'kantor',
        lat: -6.30177,
        lng: 106.65116
      },
      {
        id: 'indy-bintaro-office-park',
        name: 'Indy Bintaro Office Park',
        kind: 'kantor',
        lat: -6.275,
        lng: 106.72013
      },
      {
        id: 'the-prominence',
        name: 'The Prominence Office Tower',
        kind: 'kantor',
        lat: -6.22535,
        lng: 106.65515
      },
      {
        id: 'doubletree-bintaro',
        name: 'DoubleTree by Hilton Jakarta Bintaro Jaya',
        kind: 'hotel',
        lat: -6.28621,
        lng: 106.72901
      },
      {
        id: 'santika-premiere-bsd',
        name: 'Hotel Santika Premiere',
        kind: 'hotel',
        lat: -6.29875,
        lng: 106.63639
      }
    ],
    substations: [
      {
        id: 'gi-alam-sutera',
        name: 'GI Alam Sutera',
        lat: -6.22023,
        lng: 106.65646
      },
      {
        id: 'gi-lengkong',
        name: 'GI Lengkong',
        lat: -6.30522,
        lng: 106.65842
      },
      {
        id: 'gi-bintaro',
        name: 'GI Bintaro',
        lat: -6.27267,
        lng: 106.74029
      }
    ],
    feeders: [
      {
        id: 'gading-serpong',
        name: 'Gading Serpong',
        substation: 'gi-alam-sutera',
        loadPct: 55,
        capacityMw: 7.2,
        route: [
          [-6.2203, 106.65655],
          [-6.22044, 106.65588],
          [-6.21997, 106.65502],
          [-6.221, 106.64743],
          [-6.22171, 106.64724],
          [-6.22367, 106.642],
          [-6.22435, 106.64142],
          [-6.22551, 106.63762],
          [-6.22759, 106.63934],
          [-6.23031, 106.641],
          [-6.23132, 106.6386],
          [-6.23742, 106.63578],
          [-6.2406, 106.63509],
          [-6.24065, 106.6338],
          [-6.24197, 106.63371],
          [-6.24183, 106.63191],
          [-6.24215, 106.63166],
          [-6.24149, 106.62955],
          [-6.2435, 106.62909],
          [-6.24718, 106.62637],
          [-6.25109, 106.62564],
          [-6.25148, 106.62497]
        ]
      },
      {
        id: 'alam-sutera',
        name: 'Alam Sutera',
        substation: 'gi-alam-sutera',
        loadPct: 86,
        capacityMw: 6.8,
        route: [
          [-6.2203, 106.65655],
          [-6.22044, 106.65588],
          [-6.21997, 106.65502],
          [-6.22018, 106.65359],
          [-6.22081, 106.65367],
          [-6.22018, 106.65359],
          [-6.22, 106.65517],
          [-6.22106, 106.65653],
          [-6.22148, 106.65644],
          [-6.22202, 106.65544],
          [-6.22231, 106.6556],
          [-6.22356, 106.65454],
          [-6.22442, 106.65419],
          [-6.22572, 106.65444],
          [-6.22591, 106.65364],
          [-6.22722, 106.65281],
          [-6.22726, 106.65219],
          [-6.22851, 106.65153],
          [-6.2272, 106.6521],
          [-6.22695, 106.65117],
          [-6.2262, 106.65102],
          [-6.22628, 106.65039],
          [-6.22846, 106.65127],
          [-6.2305, 106.65356],
          [-6.23349, 106.65275],
          [-6.23799, 106.65319],
          [-6.2411, 106.65244],
          [-6.24133, 106.65427],
          [-6.24082, 106.65501],
          [-6.24139, 106.65539],
          [-6.24087, 106.65595],
          [-6.24108, 106.65663],
          [-6.2406, 106.65698]
        ]
      },
      {
        id: 'bsd-city',
        name: 'BSD City',
        substation: 'gi-lengkong',
        loadPct: 77,
        capacityMw: 7.6,
        route: [
          [-6.30495, 106.65841],
          [-6.30468, 106.65985],
          [-6.30559, 106.6606],
          [-6.30504, 106.66245],
          [-6.30577, 106.66289],
          [-6.3088, 106.6631],
          [-6.30993, 106.66168],
          [-6.31236, 106.66025],
          [-6.31235, 106.65946],
          [-6.31135, 106.65879],
          [-6.31061, 106.65751],
          [-6.30925, 106.65778],
          [-6.30866, 106.65608],
          [-6.30857, 106.65391],
          [-6.30713, 106.65368],
          [-6.30689, 106.65462],
          [-6.30648, 106.65454],
          [-6.30623, 106.65499],
          [-6.303, 106.65467],
          [-6.30351, 106.65451],
          [-6.3039, 106.65062],
          [-6.30293, 106.64953],
          [-6.30181, 106.64895],
          [-6.30174, 106.64667],
          [-6.30085, 106.64439],
          [-6.30107, 106.64189],
          [-6.29921, 106.64109],
          [-6.29272, 106.63972],
          [-6.29012, 106.63978],
          [-6.28465, 106.63848]
        ]
      },
      {
        id: 'lengkong-karya',
        name: 'Lengkong Karya',
        substation: 'gi-lengkong',
        loadPct: 49,
        capacityMw: 7,
        route: [
          [-6.30495, 106.65841],
          [-6.30468, 106.65985],
          [-6.30559, 106.6606],
          [-6.30504, 106.66245],
          [-6.30169, 106.66292],
          [-6.29899, 106.66401],
          [-6.29394, 106.66392],
          [-6.29303, 106.66451],
          [-6.29292, 106.66602],
          [-6.28687, 106.66549],
          [-6.28485, 106.66585],
          [-6.28375, 106.66568],
          [-6.2808, 106.66298],
          [-6.27713, 106.66062],
          [-6.27503, 106.65803],
          [-6.27379, 106.65704],
          [-6.27337, 106.65762],
          [-6.27121, 106.65634],
          [-6.26973, 106.65681],
          [-6.26977, 106.65653],
          [-6.26748, 106.65499],
          [-6.26746, 106.65466],
          [-6.26505, 106.65471]
        ]
      },
      {
        id: 'ciater',
        name: 'Ciater',
        substation: 'gi-lengkong',
        loadPct: 42,
        capacityMw: 6.2,
        route: [
          [-6.30495, 106.65841],
          [-6.30468, 106.65985],
          [-6.30559, 106.6606],
          [-6.30504, 106.66245],
          [-6.30281, 106.6627],
          [-6.30113, 106.66341],
          [-6.30113, 106.66575],
          [-6.29971, 106.66571],
          [-6.29956, 106.66794],
          [-6.30425, 106.66921],
          [-6.30892, 106.67417],
          [-6.30898, 106.6747],
          [-6.31, 106.67533],
          [-6.31002, 106.67664],
          [-6.30802, 106.68009],
          [-6.30883, 106.68059],
          [-6.30929, 106.68232],
          [-6.30914, 106.6861],
          [-6.30845, 106.68798],
          [-6.30909, 106.68626],
          [-6.31118, 106.68643],
          [-6.31076, 106.68806],
          [-6.31208, 106.68886],
          [-6.31184, 106.69022],
          [-6.31271, 106.69082],
          [-6.31299, 106.69158],
          [-6.31451, 106.6999]
        ]
      },
      {
        id: 'bintaro-jaya',
        name: 'Bintaro Jaya',
        substation: 'gi-bintaro',
        loadPct: 68,
        capacityMw: 7.4,
        route: [
          [-6.27266, 106.74008],
          [-6.27169, 106.74009],
          [-6.27184, 106.74084],
          [-6.27274, 106.74107],
          [-6.27474, 106.74105],
          [-6.27524, 106.74032],
          [-6.27594, 106.73495],
          [-6.27689, 106.73501],
          [-6.27713, 106.73183],
          [-6.27768, 106.73188],
          [-6.27835, 106.729],
          [-6.27872, 106.72883],
          [-6.28036, 106.72983],
          [-6.2818, 106.72861],
          [-6.28232, 106.7287],
          [-6.28106, 106.72603],
          [-6.28197, 106.72448],
          [-6.28205, 106.72288],
          [-6.28157, 106.7228],
          [-6.28179, 106.72185],
          [-6.28129, 106.7217],
          [-6.28157, 106.72021],
          [-6.28016, 106.71994],
          [-6.28052, 106.7189],
          [-6.27929, 106.71861],
          [-6.28043, 106.71521],
          [-6.28065, 106.71173],
          [-6.27897, 106.7105],
          [-6.27822, 106.70869],
          [-6.27708, 106.70706],
          [-6.27563, 106.70644],
          [-6.27494, 106.70342],
          [-6.27465, 106.70339],
          [-6.27462, 106.70162],
          [-6.27419, 106.70082]
        ]
      },
      {
        id: 'ciputat-timur',
        name: 'Ciputat Timur',
        substation: 'gi-bintaro',
        loadPct: 57,
        capacityMw: 6.6,
        route: [
          [-6.27266, 106.74008],
          [-6.27169, 106.74009],
          [-6.27175, 106.7407],
          [-6.27243, 106.7409],
          [-6.27369, 106.74203],
          [-6.2736, 106.74458],
          [-6.27859, 106.74674],
          [-6.28268, 106.74675],
          [-6.28409, 106.74645],
          [-6.28409, 106.74587],
          [-6.28644, 106.7456],
          [-6.2863, 106.74258],
          [-6.28318, 106.74257],
          [-6.2863, 106.74258],
          [-6.28646, 106.74625],
          [-6.29186, 106.74603],
          [-6.29487, 106.74725]
        ]
      }
    ],
    roads: [
      {
        name: 'Jl. Tol Ulujami–Serpong',
        kmh: 60,
        path: [
          [-6.31187, 106.67397],
          [-6.3124, 106.67714],
          [-6.30698, 106.69242],
          [-6.30143, 106.70326],
          [-6.29563, 106.71096],
          [-6.2944, 106.71422],
          [-6.2936, 106.719],
          [-6.29058, 106.72262],
          [-6.28925, 106.72673],
          [-6.28542, 106.73112],
          [-6.2819, 106.73763],
          [-6.27372, 106.7477],
          [-6.27072, 106.74956],
          [-6.26518, 106.75017],
          [-6.26358, 106.75121],
          [-6.26303, 106.75261],
          [-6.26337, 106.75627],
          [-6.26143, 106.75986]
        ],
        gates: [
          [-6.28331, 106.73463],
          [-6.28931, 106.72619],
          [-6.30039, 106.70538],
          [-6.27306, 106.74863]
        ]
      },
      {
        name: 'Jl. Tol Serpong–Balaraja',
        kmh: 60,
        path: [
          [-6.31237, 106.67809],
          [-6.31272, 106.67567],
          [-6.31173, 106.673],
          [-6.30683, 106.66952],
          [-6.30532, 106.66715],
          [-6.30411, 106.65748],
          [-6.30436, 106.65327],
          [-6.30521, 106.64804],
          [-6.30692, 106.64367],
          [-6.31475, 106.63409],
          [-6.3167, 106.63086],
          [-6.31973, 106.61773]
        ],
        gates: [[-6.30731, 106.64301]]
      },
      {
        name: 'Jl. Raya Serpong',
        kmh: 24,
        path: [
          [-6.22286, 106.63519],
          [-6.22757, 106.63946],
          [-6.2334, 106.64283],
          [-6.23613, 106.64523],
          [-6.24517, 106.64994],
          [-6.24649, 106.64956],
          [-6.25816, 106.65187],
          [-6.26443, 106.65468],
          [-6.26977, 106.65472],
          [-6.27449, 106.65757],
          [-6.27682, 106.66035],
          [-6.2808, 106.66298],
          [-6.28375, 106.66568],
          [-6.28631, 106.66558]
        ]
      },
      {
        name: 'Jl. Boulevard Gading Serpong',
        kmh: 30,
        path: [
          [-6.22836, 106.63459],
          [-6.2435, 106.62909],
          [-6.24669, 106.6266],
          [-6.25146, 106.62498],
          [-6.25615, 106.62092]
        ]
      },
      {
        name: 'Jl. BSD Raya Utama',
        kmh: 32,
        path: [
          [-6.27378, 106.63332],
          [-6.27789, 106.63553],
          [-6.28237, 106.63696],
          [-6.28563, 106.63898],
          [-6.29272, 106.63972],
          [-6.30208, 106.64199],
          [-6.30571, 106.64153],
          [-6.31097, 106.64193],
          [-6.3147, 106.6437],
          [-6.31856, 106.64425]
        ]
      },
      {
        name: 'Jl. Pahlawan Seribu',
        kmh: 28,
        path: [
          [-6.27475, 106.65778],
          [-6.27682, 106.66035],
          [-6.2839, 106.66576],
          [-6.28687, 106.66549],
          [-6.29608, 106.66664],
          [-6.30429, 106.66911],
          [-6.30894, 106.67401],
          [-6.31468, 106.67737],
          [-6.31977, 106.68183],
          [-6.32476, 106.68379]
        ]
      },
      {
        name: 'Jl. Boulevard Bintaro Jaya',
        kmh: 30,
        path: [
          [-6.26743, 106.68989],
          [-6.26821, 106.692],
          [-6.27197, 106.6946],
          [-6.27243, 106.69868],
          [-6.27451, 106.70173],
          [-6.2753, 106.70672],
          [-6.27248, 106.71278],
          [-6.27244, 106.71491],
          [-6.27483, 106.71944],
          [-6.27955, 106.72406],
          [-6.28129, 106.7263],
          [-6.28232, 106.7287]
        ]
      }
    ],
    unserved: {
      outline: [
        [-6.292, 106.728],
        [-6.3, 106.722],
        [-6.314, 106.722],
        [-6.324, 106.728],
        [-6.324, 106.757],
        [-6.31, 106.758],
        [-6.297, 106.75],
        [-6.291, 106.738]
      ],
      labelAt: [-6.308, 106.738]
    },
    candidates: [
      {
        id: 'boulevard-gading-serpong',
        name: 'Boulevard Gading Serpong',
        district: 'Kelapa Dua',
        note: 'dekat Summarecon Mall Serpong',
        address: 'Jl. Boulevard Gading Serpong, Pakulonan Barat, Kelapa Dua',
        lat: -6.24487,
        lng: 106.62801,
        market: 88,
        invest: 84,
        grid: 'ok',
        feederId: 'gading-serpong',
        ev: 1750,
        capex: 2.8,
        payback: 3.2,
        plan: {
          dc: 4,
          ac: 2,
          motorBoxes: 1,
          landM2: 420
        },
        highlight: 'Arus mal dan klaster premium, feeder masih longgar.'
      },
      {
        id: 'scientia-gading-serpong',
        name: 'Scientia Gading Serpong',
        district: 'Kelapa Dua',
        note: 'kampus UMN dan perkantoran',
        address: 'Jl. Boulevard Gading Serpong, Curug Sangereng, Kelapa Dua',
        lat: -6.25533,
        lng: 106.62148,
        market: 79,
        invest: 76,
        grid: 'ok',
        feederId: 'gading-serpong',
        ev: 1498,
        capex: 2.2,
        payback: 4.2,
        plan: {
          dc: 3,
          ac: 2,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Mahasiswa dan pekerja parkir lama di siang hari.'
      },
      {
        id: 'bsd-raya-utama',
        name: 'BSD Raya Utama (QBig)',
        district: 'Pagedangan',
        note: 'ramai, lahan ruko mahal',
        address: 'Jl. BSD Raya Utama, Lengkong Kulon, Pagedangan',
        lat: -6.28465,
        lng: 106.63848,
        market: 84,
        invest: 62,
        grid: 'warn',
        feederId: 'bsd-city',
        ev: 2076,
        capex: 2.4,
        payback: 5.6,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Permintaan tinggi, tapi sewa lahan ruko mahal.'
      },
      {
        id: 'pahlawan-seribu-bsd',
        name: 'Pahlawan Seribu (BSD Junction)',
        district: 'Serpong Utara',
        note: 'simpul BSD, feeder longgar',
        address: 'Jl. Pahlawan Seribu, Lengkong Karya, Serpong Utara',
        lat: -6.286,
        lng: 106.66575,
        market: 86,
        invest: 82,
        grid: 'ok',
        feederId: 'lengkong-karya',
        ev: 2272,
        capex: 2.8,
        payback: 3.3,
        plan: {
          dc: 4,
          ac: 2,
          motorBoxes: 1,
          landM2: 400
        },
        highlight: 'Simpul utama BSD dengan feeder yang masih longgar.'
      },
      {
        id: 'bintaro-xchange',
        name: 'Bintaro Xchange',
        district: 'Pondok Aren',
        note: 'pusat Bintaro belum terlayani',
        address: 'Jl. Boulevard Bintaro Jaya, Pondok Jaya, Pondok Aren',
        lat: -6.28232,
        lng: 106.7287,
        market: 91,
        invest: 79,
        grid: 'warn',
        feederId: 'bintaro-jaya',
        ev: 1621,
        capex: 2.8,
        payback: 3.4,
        plan: {
          dc: 4,
          ac: 2,
          motorBoxes: 2,
          landM2: 450
        },
        highlight: 'Pusat Bintaro tanpa SPKLU umum dalam radius 7 km.'
      },
      {
        id: 'emerald-core-bintaro',
        name: 'Emerald Core Bintaro',
        district: 'Pondok Aren',
        note: 'klaster baru, lahan tersedia',
        address: 'Jl. Boulevard Bintaro Jaya, Parigi Lama, Pondok Aren',
        lat: -6.27419,
        lng: 106.70082,
        market: 80,
        invest: 72,
        grid: 'warn',
        feederId: 'bintaro-jaya',
        ev: 1774,
        capex: 2.1,
        payback: 4.6,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 340
        },
        highlight: 'Klaster baru Bintaro barat, lahan komersial tersedia.'
      },
      {
        id: 'alam-sutera-boulevard',
        name: 'Alam Sutera Boulevard',
        district: 'Serpong Utara',
        note: 'ramai, feeder sudah kritis',
        address: 'Jl. Alam Sutera Boulevard, Pakulonan, Serpong Utara',
        lat: -6.2406,
        lng: 106.65698,
        market: 85,
        invest: 52,
        grid: 'critical',
        feederId: 'alam-sutera',
        ev: 1977,
        capex: 2,
        payback: 7,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Ramai, tapi feeder Alam Sutera sudah di atas 80%.'
      },
      {
        id: 'raya-serpong-wtc',
        name: 'Raya Serpong (WTC Matahari)',
        district: 'Serpong Utara',
        note: 'arus komuter, lahan murah',
        address: 'Jl. Raya Serpong, Lengkong Karya, Serpong Utara',
        lat: -6.26505,
        lng: 106.65471,
        market: 76,
        invest: 78,
        grid: 'ok',
        feederId: 'lengkong-karya',
        ev: 2004,
        capex: 1.7,
        payback: 4.8,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Arus komuter Raya Serpong, biaya lahan rendah.'
      },
      {
        id: 'wr-supratman-ciputat',
        name: 'WR Supratman Ciputat',
        district: 'Ciputat Timur',
        note: 'celah layanan di timur',
        address: 'Jl. WR Supratman, Cempaka Putih, Ciputat Timur',
        lat: -6.29487,
        lng: 106.74725,
        market: 60,
        invest: 81,
        grid: 'ok',
        feederId: 'ciputat-timur',
        ev: 600,
        capex: 1.5,
        payback: 6.2,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 2,
          landM2: 280
        },
        highlight: 'Biaya rendah untuk mengisi celah layanan di timur.'
      },
      {
        id: 'ciater-raya',
        name: 'Ciater Raya',
        district: 'Serpong',
        note: 'permintaan masih tipis',
        address: 'Jl. Ciater Raya, Ciater, Serpong',
        lat: -6.31451,
        lng: 106.6999,
        market: 56,
        invest: 64,
        grid: 'ok',
        feederId: 'ciater',
        ev: 588,
        capex: 1,
        payback: 9.2,
        plan: {
          dc: 1,
          ac: 2,
          motorBoxes: 2,
          landM2: 240
        },
        highlight: 'Permintaan tipis, cocok sebagai titik cadangan.'
      },
      {
        id: 'spklu-pln-alam-sutera',
        name: 'SPKLU PLN Alam Sutera',
        district: 'Eksisting',
        note: 'antre 38% waktu',
        address: 'Jl. Sutera Winona Utama, Panunggangan Timur, Pinang',
        lat: -6.22853,
        lng: 106.65158,
        market: 92,
        invest: 58,
        grid: 'critical',
        feederId: 'alam-sutera',
        ev: 1704,
        capex: 1,
        payback: 5,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 0
        },
        highlight: 'Antrean panjang; tambah DC perlu upgrade feeder.',
        existing: true
      },
      {
        id: 'spklu-carzo-alam-sutera',
        name: 'SPKLU Carzo Alam Sutera',
        district: 'Eksisting',
        note: 'utilisasi 7%',
        address: 'Kawasan Alam Sutera, Panunggangan Timur, Pinang',
        lat: -6.22086,
        lng: 106.65381,
        market: 64,
        invest: 50,
        grid: 'critical',
        feederId: 'alam-sutera',
        ev: 1267,
        capex: 0.3,
        payback: 8.6,
        plan: {
          dc: 0,
          ac: 2,
          motorBoxes: 1,
          landM2: 0
        },
        highlight: 'Satu AC 22 kW jarang dipakai; cukup tambah AC.',
        existing: true
      },
      {
        id: 'spklu-terra-charge-pagedangan',
        name: 'SPKLU Terra Charge Pagedangan',
        district: 'Eksisting',
        note: 'antre 22% waktu',
        address: 'BSD Green Office Park, Sampora, Cisauk',
        lat: -6.3031,
        lng: 106.65467,
        market: 82,
        invest: 76,
        grid: 'warn',
        feederId: 'bsd-city',
        ev: 2195,
        capex: 0.7,
        payback: 3.6,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 0
        },
        highlight: 'Antre saat jam kantor; tambah 1 DC 50 kW.',
        existing: true
      }
    ]
  },
  {
    id: 'bekasi',
    unit: 'UP3 Bekasi',
    province: 'jabar',
    box: {
      north: -6.18,
      south: -6.29,
      west: 106.922,
      east: 107.067
    },
    center: [-6.235, 106.9945],
    evTotal: 8000,
    defaultSite: {
      lat: -6.27052,
      lng: 106.97173,
      label: 'Jl. Boulevard Raya Barat, Jaka Setia'
    },
    blobs: [
      {
        label: 'Grand Galaxy City',
        lat: -6.2715,
        lng: 106.9705,
        sxKm: 1.3,
        syKm: 1.1,
        a: 1
      },
      {
        label: 'Summarecon Bekasi',
        lat: -6.2235,
        lng: 107.001,
        sxKm: 1.5,
        syKm: 1.2,
        a: 0.95
      },
      {
        label: 'Kemang Pratama',
        lat: -6.2755,
        lng: 106.988,
        sxKm: 1,
        syKm: 1.2,
        a: 0.8
      },
      {
        label: 'Kota Harapan Indah',
        lat: -6.187,
        lng: 106.977,
        sxKm: 1.8,
        syKm: 0.9,
        a: 0.9
      },
      {
        label: 'Kayuringin Jaya',
        lat: -6.247,
        lng: 106.99,
        sxKm: 1.2,
        syKm: 0.8,
        a: 0.62
      },
      {
        label: 'Jatibening',
        lat: -6.264,
        lng: 106.939,
        sxKm: 1.2,
        syKm: 1,
        a: 0.62
      },
      {
        label: 'Grand Kota Bintang',
        lat: -6.244,
        lng: 106.958,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.5
      },
      {
        label: 'Jatikramat',
        lat: -6.28,
        lng: 106.947,
        sxKm: 1,
        syKm: 0.8,
        a: 0.45
      },
      {
        label: 'Taman Wisma Asri',
        lat: -6.212,
        lng: 107.026,
        sxKm: 1,
        syKm: 1,
        a: 0.35
      },
      {
        label: 'Pondok Hijau Permai',
        lat: -6.2665,
        lng: 107.012,
        sxKm: 1,
        syKm: 0.9,
        a: 0.45
      },
      {
        label: 'Kemang Pratama Regensi',
        lat: -6.283,
        lng: 106.979,
        sxKm: 0.8,
        syKm: 0.6,
        a: 0.5
      },
      {
        label: 'Jatimulya',
        lat: -6.266,
        lng: 107.04,
        sxKm: 1.2,
        syKm: 1,
        a: 0.22
      }
    ],
    areas: [
      ['Pejuang', -6.18004, 106.98918],
      ['Kaliabang Tengah', -6.18272, 107.00531],
      ['Medan Satria', -6.19915, 106.97718],
      ['Harapan Jaya', -6.20548, 106.99377],
      ['Perwira', -6.2092, 107.00968],
      ['Teluk Pucung', -6.20439, 107.0309],
      ['Satriajaya', -6.21271, 107.04694],
      ['Harapan Baru', -6.21266, 107.02119],
      ['Kota Baru', -6.21648, 106.96776],
      ['Harapan Mulya', -6.22282, 106.9824],
      ['Kranji', -6.23072, 106.97558],
      ['Bintara', -6.23548, 106.95908],
      ['Bintara Jaya', -6.24798, 106.95457],
      ['Jakasampurna', -6.2435, 106.97219],
      ['Kayuringin Jaya', -6.2424, 106.98685],
      ['Marga Jaya', -6.23804, 106.99675],
      ['Bekasi Jaya', -6.22873, 107.01751],
      ['Duren Jaya', -6.23546, 107.03026],
      ['Aren Jaya', -6.24128, 107.03798],
      ['Setiamekar', -6.24794, 107.04168],
      ['Mangunjaya', -6.24143, 107.05721],
      ['Margahayu', -6.2525, 107.01507],
      ['Sepanjang Jaya', -6.26672, 107.00337],
      ['Pekayon Jaya', -6.26182, 106.98468],
      ['Jaka Setia', -6.26785, 106.97422],
      ['Jaka Mulya', -6.26647, 106.96209],
      ['Jatibening', -6.26194, 106.93928],
      ['Jatikramat', -6.2762, 106.94199],
      ['Jatimakmur', -6.28468, 106.92563],
      ['Bojong Rawalumbu', -6.28503, 106.99418],
      ['Pengasinan', -6.26917, 107.0094],
      ['Jatimulya', -6.26883, 107.02287]
    ],
    pois: [
      {
        id: 'summarecon-mall-bekasi',
        name: 'Summarecon Mall Bekasi',
        kind: 'mal',
        lat: -6.22601,
        lng: 107.00106
      },
      {
        id: 'grand-galaxy-park',
        name: 'Grand Galaxy Park',
        kind: 'mal',
        lat: -6.27079,
        lng: 106.97222
      },
      {
        id: 'metropolitan-mall',
        name: 'Metropolitan Mall Bekasi',
        kind: 'mal',
        lat: -6.24852,
        lng: 106.99089
      },
      {
        id: 'mega-bekasi-hypermall',
        name: 'Mega Bekasi Hypermall',
        kind: 'mal',
        lat: -6.24978,
        lng: 106.99328
      },
      {
        id: 'grand-metropolitan',
        name: 'Grand Metropolitan',
        kind: 'mal',
        lat: -6.24934,
        lng: 106.98475
      },
      {
        id: 'lagoon-avenue',
        name: 'Lagoon Avenue',
        kind: 'mal',
        lat: -6.25174,
        lng: 106.97879
      },
      {
        id: 'grand-mall-bekasi',
        name: 'Grand Mall Bekasi',
        kind: 'mal',
        lat: -6.22834,
        lng: 106.98344
      },
      {
        id: 'binus-bekasi',
        name: 'BINUS University Bekasi',
        kind: 'kampus',
        lat: -6.21965,
        lng: 106.99954
      },
      {
        id: 'ubhara-jaya',
        name: 'Universitas Bhayangkara Jakarta Raya',
        kind: 'kampus',
        lat: -6.22287,
        lng: 107.00941
      },
      {
        id: 'gunadarma-j1',
        name: 'Universitas Gunadarma Kampus J1',
        kind: 'kampus',
        lat: -6.2487,
        lng: 106.97073
      },
      {
        id: 'kantor-walikota-bekasi',
        name: 'Kantor Wali Kota Bekasi',
        kind: 'kantor',
        lat: -6.23599,
        lng: 106.99528
      },
      {
        id: 'harris-bekasi',
        name: 'HARRIS Hotel & Conventions Bekasi',
        kind: 'hotel',
        lat: -6.22497,
        lng: 107.00162
      },
      {
        id: 'santika-harapan-indah',
        name: 'Hotel Santika Premiere Harapan Indah',
        kind: 'hotel',
        lat: -6.18485,
        lng: 106.9759
      }
    ],
    substations: [
      {
        id: 'gi-bekasi-ii',
        name: 'GI Bekasi II',
        lat: -6.22293,
        lng: 106.98311
      },
      {
        id: 'gi-poncol-baru',
        name: 'GI Poncol Baru',
        lat: -6.25304,
        lng: 107.00097
      },
      {
        id: 'gi-jatiwaringin',
        name: 'GI Jatiwaringin',
        lat: -6.27571,
        lng: 106.96232
      }
    ],
    feeders: [
      {
        id: 'harapan-indah',
        name: 'Harapan Indah',
        substation: 'gi-bekasi-ii',
        loadPct: 66,
        capacityMw: 7.4,
        route: [
          [-6.22278, 106.98237],
          [-6.21782, 106.98334],
          [-6.21353, 106.98181],
          [-6.20486, 106.97992],
          [-6.20189, 106.9769],
          [-6.19552, 106.9747],
          [-6.19515, 106.97579],
          [-6.19422, 106.97678],
          [-6.18741, 106.97687],
          [-6.18732, 106.97527],
          [-6.186, 106.97531],
          [-6.18596, 106.97505]
        ]
      },
      {
        id: 'summarecon',
        name: 'Summarecon',
        substation: 'gi-bekasi-ii',
        loadPct: 86,
        capacityMw: 7.6,
        route: [
          [-6.22278, 106.98237],
          [-6.22163, 106.98258],
          [-6.22128, 106.98285],
          [-6.22144, 106.9835],
          [-6.22067, 106.98363],
          [-6.22077, 106.98536],
          [-6.22023, 106.98548],
          [-6.22045, 106.98627],
          [-6.21987, 106.98636],
          [-6.22053, 106.99122],
          [-6.2198, 106.99191],
          [-6.22009, 106.9929],
          [-6.22092, 106.99311],
          [-6.22068, 106.99378],
          [-6.22116, 106.9939],
          [-6.22137, 106.99621],
          [-6.22188, 106.99638],
          [-6.22185, 107.00141],
          [-6.22048, 107.00126],
          [-6.22016, 106.99944],
          [-6.2195, 106.99935],
          [-6.22016, 106.99944],
          [-6.22067, 107.00138],
          [-6.22424, 107.00179],
          [-6.22426, 107.00132],
          [-6.22489, 107.00131],
          [-6.22426, 107.00132],
          [-6.22421, 107.00191],
          [-6.22191, 107.00151],
          [-6.22187, 107.00333],
          [-6.22383, 107.00403],
          [-6.22197, 107.00696],
          [-6.22344, 107.00761],
          [-6.22309, 107.00838]
        ]
      },
      {
        id: 'bintara',
        name: 'Bintara',
        substation: 'gi-bekasi-ii',
        loadPct: 55,
        capacityMw: 6.6,
        route: [
          [-6.22278, 106.98237],
          [-6.22383, 106.98192],
          [-6.22678, 106.98566],
          [-6.22939, 106.9846],
          [-6.22914, 106.98414],
          [-6.22971, 106.9837],
          [-6.22901, 106.98253],
          [-6.2293, 106.98237],
          [-6.22898, 106.9818],
          [-6.23106, 106.98027],
          [-6.23034, 106.97899],
          [-6.23197, 106.97673],
          [-6.23163, 106.97601],
          [-6.23207, 106.97574],
          [-6.23162, 106.97497],
          [-6.23192, 106.97479],
          [-6.23159, 106.97407],
          [-6.23185, 106.97397],
          [-6.23089, 106.97203],
          [-6.2319, 106.9715],
          [-6.23168, 106.9709],
          [-6.23212, 106.97078],
          [-6.23209, 106.97009],
          [-6.23342, 106.96978],
          [-6.23402, 106.96924],
          [-6.23284, 106.96484],
          [-6.23356, 106.96437],
          [-6.23443, 106.9625],
          [-6.23483, 106.96016],
          [-6.23518, 106.95964],
          [-6.23648, 106.95968],
          [-6.23724, 106.95921],
          [-6.23737, 106.95956],
          [-6.23766, 106.95948],
          [-6.23876, 106.95856],
          [-6.23867, 106.95814],
          [-6.24085, 106.95705],
          [-6.24132, 106.95576],
          [-6.24289, 106.95492],
          [-6.24596, 106.95573]
        ]
      },
      {
        id: 'jatibening',
        name: 'Jatibening',
        substation: 'gi-jatiwaringin',
        loadPct: 63,
        capacityMw: 6.8,
        route: [
          [-6.27564, 106.96233],
          [-6.27552, 106.96174],
          [-6.27359, 106.9622],
          [-6.27168, 106.96165],
          [-6.27149, 106.95538],
          [-6.27183, 106.95493],
          [-6.27152, 106.95086],
          [-6.27049, 106.9504],
          [-6.27003, 106.94715],
          [-6.27025, 106.94685],
          [-6.26982, 106.94562],
          [-6.26932, 106.94539],
          [-6.26702, 106.9462],
          [-6.26567, 106.94626],
          [-6.26494, 106.94443],
          [-6.26404, 106.94514],
          [-6.26356, 106.94391],
          [-6.26436, 106.94314],
          [-6.26404, 106.94227],
          [-6.26515, 106.94191],
          [-6.26477, 106.93969],
          [-6.26607, 106.93949],
          [-6.26592, 106.93816],
          [-6.26675, 106.9378],
          [-6.26618, 106.93639],
          [-6.26601, 106.93412],
          [-6.26495, 106.93422],
          [-6.26466, 106.93334],
          [-6.26352, 106.93353],
          [-6.26349, 106.93287],
          [-6.26163, 106.9294],
          [-6.26151, 106.92723],
          [-6.25998, 106.92724],
          [-6.26004, 106.92792],
          [-6.25953, 106.92802],
          [-6.25936, 106.92861]
        ]
      },
      {
        id: 'galaxy',
        name: 'Galaxy',
        substation: 'gi-jatiwaringin',
        loadPct: 77,
        capacityMw: 7.2,
        route: [
          [-6.27564, 106.96233],
          [-6.27552, 106.96174],
          [-6.27327, 106.96215],
          [-6.27371, 106.9642],
          [-6.27295, 106.96434],
          [-6.27354, 106.96588],
          [-6.27252, 106.96598],
          [-6.27237, 106.96716],
          [-6.27177, 106.96722],
          [-6.27215, 106.96965],
          [-6.27256, 106.96976],
          [-6.27215, 106.97088],
          [-6.2718, 106.9708],
          [-6.27151, 106.97158],
          [-6.27095, 106.97159],
          [-6.27201, 106.9721],
          [-6.26992, 106.97295],
          [-6.26992, 106.97191],
          [-6.26856, 106.972],
          [-6.26852, 106.97319],
          [-6.26786, 106.9734],
          [-6.26805, 106.97452],
          [-6.26725, 106.97476],
          [-6.26976, 106.98124],
          [-6.26892, 106.983],
          [-6.26649, 106.98405],
          [-6.26665, 106.98565],
          [-6.27108, 106.98724],
          [-6.27289, 106.987]
        ]
      },
      {
        id: 'kalimalang',
        name: 'Kalimalang',
        substation: 'gi-poncol-baru',
        loadPct: 68,
        capacityMw: 6.2,
        route: [
          [-6.25218, 107.00091],
          [-6.25158, 107.0012],
          [-6.24901, 106.9968],
          [-6.24969, 106.99611],
          [-6.24757, 106.99222],
          [-6.24827, 106.9895],
          [-6.24805, 106.99041],
          [-6.24825, 106.98944],
          [-6.24765, 106.98932],
          [-6.24827, 106.98603],
          [-6.24774, 106.97865],
          [-6.24992, 106.97863],
          [-6.25219, 106.97977],
          [-6.25319, 106.97964],
          [-6.25443, 106.98036],
          [-6.25665, 106.97983],
          [-6.25743, 106.98052],
          [-6.25887, 106.98092]
        ]
      },
      {
        id: 'wisma-asri',
        name: 'Wisma Asri',
        substation: 'gi-poncol-baru',
        loadPct: 44,
        capacityMw: 6.4,
        route: [
          [-6.25218, 107.00091],
          [-6.25162, 107.00125],
          [-6.25085, 106.99986],
          [-6.24904, 107.00066],
          [-6.24871, 107],
          [-6.24711, 107.00011],
          [-6.24586, 107.00141],
          [-6.24563, 107.00107],
          [-6.24342, 107.00182],
          [-6.24211, 107.0031],
          [-6.23588, 107.00704],
          [-6.2338, 107.00591],
          [-6.23196, 107.00437],
          [-6.23075, 107.00238],
          [-6.22594, 107.00751],
          [-6.22376, 107.01043],
          [-6.22323, 107.01218],
          [-6.22343, 107.01423],
          [-6.22262, 107.01419],
          [-6.22126, 107.01776],
          [-6.22107, 107.01929],
          [-6.22144, 107.02017],
          [-6.2202, 107.0203],
          [-6.21981, 107.02433],
          [-6.21845, 107.02438],
          [-6.21547, 107.02541],
          [-6.21504, 107.0262],
          [-6.2152, 107.02615]
        ]
      }
    ],
    roads: [
      {
        name: 'Jalan Tol Jakarta–Cikampek',
        kmh: 60,
        path: [
          [-6.25816, 106.92243],
          [-6.25628, 106.9584],
          [-6.2546, 106.96421],
          [-6.24934, 106.9735],
          [-6.24865, 106.97692],
          [-6.24877, 106.97992],
          [-6.24997, 106.98394],
          [-6.25451, 106.99408],
          [-6.27084, 107.04059],
          [-6.27628, 107.05326],
          [-6.28074, 107.06684]
        ],
        gates: [
          [-6.25679, 106.94328],
          [-6.25002, 106.99003],
          [-6.26153, 107.01688],
          [-6.27846, 107.05161]
        ]
      },
      {
        name: 'Jalan Tol Lingkar Luar Jakarta',
        kmh: 60,
        path: [
          [-6.18027, 106.94307],
          [-6.18881, 106.94323],
          [-6.19875, 106.94426],
          [-6.21297, 106.95163],
          [-6.21703, 106.9528],
          [-6.22217, 106.95299],
          [-6.23252, 106.95127],
          [-6.23642, 106.95148],
          [-6.24402, 106.95483],
          [-6.25411, 106.95802],
          [-6.2629, 106.958],
          [-6.27851, 106.95943],
          [-6.28705, 106.95916],
          [-6.29, 106.95847]
        ],
        gates: [
          [-6.18393, 106.94069],
          [-6.22144, 106.95019],
          [-6.24172, 106.95335],
          [-6.25638, 106.95467]
        ]
      },
      {
        name: 'Jl. Bekasi Raya – Jl. Sultan Agung – Jl. Jenderal Sudirman',
        kmh: 24,
        path: [
          [-6.183, 106.92233],
          [-6.18352, 106.92678],
          [-6.18229, 106.93688],
          [-6.18372, 106.93992],
          [-6.18772, 106.96062],
          [-6.19155, 106.9703],
          [-6.19403, 106.97277],
          [-6.19614, 106.97399],
          [-6.20657, 106.97786],
          [-6.21198, 106.97755],
          [-6.21906, 106.97397],
          [-6.22022, 106.97408],
          [-6.22752, 106.98155],
          [-6.23089, 106.98727],
          [-6.23269, 106.98919],
          [-6.23366, 106.99319]
        ]
      },
      {
        name: 'Jl. Ahmad Yani – Jl. Pekayon Raya',
        kmh: 26,
        path: [
          [-6.23373, 106.99359],
          [-6.2339, 106.99456],
          [-6.23445, 106.99356],
          [-6.2455, 106.99276],
          [-6.25628, 106.99084],
          [-6.25788, 106.98731],
          [-6.26055, 106.98773],
          [-6.26458, 106.98642],
          [-6.26652, 106.98402],
          [-6.26892, 106.983],
          [-6.26976, 106.98124],
          [-6.27472, 106.9772],
          [-6.27846, 106.97513],
          [-6.28094, 106.97031],
          [-6.28587, 106.96828]
        ]
      },
      {
        name: 'Jl. K.H. Noer Ali (Kalimalang)',
        kmh: 28,
        path: [
          [-6.24822, 106.9231],
          [-6.24761, 106.92289],
          [-6.24966, 106.94402],
          [-6.24971, 106.95479],
          [-6.24926, 106.9685],
          [-6.2484, 106.96865],
          [-6.24908, 106.96897],
          [-6.24866, 106.97033],
          [-6.24927, 106.96933],
          [-6.24923, 106.97089],
          [-6.24753, 106.97627],
          [-6.24837, 106.98562],
          [-6.24727, 106.99136]
        ]
      },
      {
        name: 'Jl. Ir. H. Juanda – Jl. Cut Mutia',
        kmh: 25,
        path: [
          [-6.2443, 107.0066],
          [-6.24683, 107.00962],
          [-6.24919, 107.01368],
          [-6.24937, 107.01514],
          [-6.25004, 107.01543],
          [-6.25266, 107.01176],
          [-6.25382, 107.01284],
          [-6.25742, 107.01273],
          [-6.25897, 107.01323],
          [-6.26131, 107.01202],
          [-6.26258, 107.01083],
          [-6.26199, 107.00992],
          [-6.2649, 107.00839],
          [-6.26478, 107.00789],
          [-6.27089, 107.00604],
          [-6.27136, 107.00828],
          [-6.27197, 107.00875],
          [-6.27499, 107.00857],
          [-6.28109, 107.00648],
          [-6.28166, 107.00792],
          [-6.28299, 107.00794],
          [-6.28708, 107.00596]
        ]
      }
    ],
    unserved: {
      outline: [
        [-6.181, 106.952],
        [-6.181, 107.04],
        [-6.19, 107.06],
        [-6.205, 107.062],
        [-6.212, 107.045],
        [-6.208, 107.02],
        [-6.2, 106.99],
        [-6.205, 106.965],
        [-6.195, 106.95]
      ],
      labelAt: [-6.193, 107.012]
    },
    candidates: [
      {
        id: 'grand-galaxy',
        name: 'Grand Galaxy Park',
        district: 'Bekasi Selatan',
        note: 'mal dan perumahan elite',
        address: 'Jl. Boulevard Raya Barat, Jaka Setia, Bekasi Selatan',
        lat: -6.27079,
        lng: 106.97222,
        market: 92,
        invest: 84,
        grid: 'warn',
        feederId: 'galaxy',
        ev: 1920,
        capex: 2.8,
        payback: 3,
        plan: {
          dc: 4,
          ac: 2,
          motorBoxes: 1,
          landM2: 420
        },
        highlight: 'Kantong EV terpadat, dekat mal dan perumahan elite.'
      },
      {
        id: 'kemang-pratama',
        name: 'Kemang Pratama',
        district: 'Rawalumbu',
        note: 'perumahan mapan, ruko luas',
        address: 'Jl. Kemang Pratama, Bojong Rawalumbu, Rawalumbu',
        lat: -6.27273,
        lng: 106.98615,
        market: 86,
        invest: 80,
        grid: 'warn',
        feederId: 'galaxy',
        ev: 1680,
        capex: 2.2,
        payback: 3.5,
        plan: {
          dc: 3,
          ac: 2,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Perumahan mapan, lahan ruko tersedia di jalan utama.'
      },
      {
        id: 'harapan-indah',
        name: 'Harapan Indah Boulevard',
        district: 'Medan Satria',
        note: 'zona utara tanpa SPKLU',
        address: 'Jl. Harapan Indah Bulevar, Pejuang, Medan Satria',
        lat: -6.18596,
        lng: 106.97496,
        market: 81,
        invest: 78,
        grid: 'warn',
        feederId: 'harapan-indah',
        ev: 1180,
        capex: 2.2,
        payback: 3.9,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Belum ada SPKLU di Bekasi Utara, boulevard ramai.'
      },
      {
        id: 'summarecon',
        name: 'Summarecon Mall Bekasi',
        district: 'Bekasi Utara',
        note: 'feeder kritis, lahan mahal',
        address: 'Jl. Bulevar Ahmad Yani, Marga Mulya, Bekasi Utara',
        lat: -6.22601,
        lng: 107.00106,
        market: 90,
        invest: 56,
        grid: 'critical',
        feederId: 'summarecon',
        ev: 1600,
        capex: 2.9,
        payback: 6.9,
        plan: {
          dc: 4,
          ac: 1,
          motorBoxes: 1,
          landM2: 240
        },
        highlight: 'Permintaan tinggi, tapi feeder Summarecon sudah 86%.'
      },
      {
        id: 'kota-bintang',
        name: 'Grand Kota Bintang',
        district: 'Bekasi Barat',
        note: 'dekat GT Kalimalang',
        address: 'Jl. K.H. Mohammad Tambih, Bintara Jaya, Bekasi Barat',
        lat: -6.24585,
        lng: 106.95606,
        market: 73,
        invest: 70,
        grid: 'ok',
        feederId: 'bintara',
        ev: 980,
        capex: 1.7,
        payback: 4.9,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Dekat gerbang tol Kalimalang, arus komuter padat.'
      },
      {
        id: 'kranji',
        name: 'Stasiun Kranji',
        district: 'Bekasi Barat',
        note: 'komuter parkir lalu pergi',
        address: 'Jl. Sultan Agung, Kranji, Bekasi Barat',
        lat: -6.22451,
        lng: 106.97983,
        market: 60,
        invest: 59,
        grid: 'ok',
        feederId: 'bintara',
        ev: 520,
        capex: 1.6,
        payback: 8.1,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 280
        },
        highlight: 'Mobil komuter parkir seharian, pengisian jarang.'
      },
      {
        id: 'jatibening',
        name: 'Caman Raya Jatibening',
        district: 'Pondok Gede',
        note: 'permukiman padat dekat tol',
        address: 'Jl. Caman Raya, Jatibening, Pondok Gede',
        lat: -6.26414,
        lng: 106.9448,
        market: 75,
        invest: 64,
        grid: 'warn',
        feederId: 'jatibening',
        ev: 1150,
        capex: 2.2,
        payback: 5.3,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Permukiman padat dekat GT Pondok Gede Timur.'
      },
      {
        id: 'bekasi-kaum',
        name: 'Juanda Bekasi Kaum',
        district: 'Bekasi Timur',
        note: 'ruko lama, sewa murah',
        address: 'Jl. Ir. H. Juanda, Bekasi Jaya, Bekasi Timur',
        lat: -6.24426,
        lng: 107.00655,
        market: 64,
        invest: 76,
        grid: 'ok',
        feederId: 'wisma-asri',
        ev: 820,
        capex: 1.6,
        payback: 5.2,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Koridor ruko dekat Stasiun Bekasi, sewa lahan murah.'
      },
      {
        id: 'wisma-asri',
        name: 'Taman Wisma Asri',
        district: 'Bekasi Utara',
        note: 'celah layanan utara',
        address: 'Jl. Taman Wisma Asri Raya, Teluk Pucung, Bekasi Utara',
        lat: -6.21563,
        lng: 107.02568,
        market: 55,
        invest: 58,
        grid: 'ok',
        feederId: 'wisma-asri',
        ev: 400,
        capex: 1.1,
        payback: 9.4,
        plan: {
          dc: 1,
          ac: 2,
          motorBoxes: 1,
          landM2: 240
        },
        highlight: 'Mengisi celah layanan di Bekasi Utara bagian timur.'
      },
      {
        id: 'spklu-margahayu',
        name: 'SPKLU Umum Margahayu',
        district: 'Eksisting',
        note: 'antre 38% waktu',
        address: 'Jl. K.H. Noer Ali, Kayuringin Jaya, Bekasi Selatan',
        lat: -6.24822,
        lng: 106.99045,
        market: 84,
        invest: 72,
        grid: 'warn',
        feederId: 'kalimalang',
        ev: 1450,
        capex: 0.9,
        payback: 3.2,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 60
        },
        highlight: 'Antrean sore panjang, tambah satu DC 50 kW.',
        existing: true
      },
      {
        id: 'spklu-rest-area-km-6',
        name: 'SPKLU Rest Area KM 6',
        district: 'Eksisting',
        note: 'antre 31% waktu',
        address: 'Jl. Tol Jakarta–Cikampek KM 6, Jatibening, Pondok Gede',
        lat: -6.25915,
        lng: 106.92844,
        market: 77,
        invest: 69,
        grid: 'warn',
        feederId: 'jatibening',
        ev: 900,
        capex: 0.8,
        payback: 3.6,
        plan: {
          dc: 1,
          ac: 0,
          motorBoxes: 0,
          landM2: 40
        },
        highlight: 'Antre saat jam pulang kerja dan musim mudik.',
        existing: true
      },
      {
        id: 'spklu-jakasetia',
        name: 'SPKLU Umum Jakasetia',
        district: 'Eksisting',
        note: 'utilisasi 7%',
        address: 'Jl. Ketapang Raya, Pekayon Jaya, Bekasi Selatan',
        lat: -6.25887,
        lng: 106.98096,
        market: 72,
        invest: 50,
        grid: 'warn',
        feederId: 'kalimalang',
        ev: 1250,
        capex: 0.3,
        payback: 8.4,
        plan: {
          dc: 0,
          ac: 1,
          motorBoxes: 1,
          landM2: 0
        },
        highlight: 'Lokasi tersembunyi di jalan lingkungan, perlu papan arah.',
        existing: true
      }
    ]
  },
  {
    id: 'bandung',
    unit: 'UP3 Bandung',
    province: 'jabar',
    box: {
      north: -6.861,
      south: -6.971,
      west: 107.565,
      east: 107.71
    },
    center: [-6.916, 107.6375],
    evTotal: 6500,
    defaultSite: {
      lat: -6.8891,
      lng: 107.59686,
      label: 'Jl. Sukajadi, Pasteur'
    },
    blobs: [
      {
        label: 'Dago',
        lat: -6.88,
        lng: 107.616,
        sxKm: 1.1,
        syKm: 1.4,
        a: 0.95
      },
      {
        label: 'Setiabudi',
        lat: -6.869,
        lng: 107.597,
        sxKm: 0.9,
        syKm: 1.2,
        a: 0.85
      },
      {
        label: 'Sukajadi',
        lat: -6.888,
        lng: 107.59,
        sxKm: 1,
        syKm: 0.9,
        a: 0.8
      },
      {
        label: 'Citarum',
        lat: -6.905,
        lng: 107.617,
        sxKm: 1.1,
        syKm: 0.8,
        a: 0.9
      },
      {
        label: 'Cigadung',
        lat: -6.88,
        lng: 107.625,
        sxKm: 0.8,
        syKm: 0.9,
        a: 0.65
      },
      {
        label: 'Sukaluyu',
        lat: -6.897,
        lng: 107.628,
        sxKm: 0.8,
        syKm: 0.7,
        a: 0.45
      },
      {
        label: 'Antapani',
        lat: -6.917,
        lng: 107.661,
        sxKm: 1.2,
        syKm: 1,
        a: 0.6
      },
      {
        label: 'Arcamanik',
        lat: -6.92,
        lng: 107.677,
        sxKm: 1,
        syKm: 1.1,
        a: 0.55
      },
      {
        label: 'Turangga',
        lat: -6.937,
        lng: 107.628,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.5
      },
      {
        label: 'Batununggal',
        lat: -6.954,
        lng: 107.63,
        sxKm: 1.3,
        syKm: 0.8,
        a: 0.85
      },
      {
        label: 'Margahayu Raya',
        lat: -6.948,
        lng: 107.66,
        sxKm: 1,
        syKm: 0.8,
        a: 0.6
      },
      {
        label: 'Summarecon Bandung',
        lat: -6.956,
        lng: 107.697,
        sxKm: 1,
        syKm: 0.7,
        a: 0.75
      },
      {
        label: 'Jatihandap',
        lat: -6.893,
        lng: 107.666,
        sxKm: 0.7,
        syKm: 0.7,
        a: 0.2
      }
    ],
    areas: [
      ['Ciumbuleuit', -6.86644, 107.60486],
      ['Sarijadi', -6.87131, 107.58043],
      ['Gegerkalong', -6.87475, 107.59515],
      ['Dago', -6.87501, 107.61595],
      ['Cigadung', -6.8799, 107.62514],
      ['Mandalamekar', -6.88272, 107.66966],
      ['Cipaganti', -6.88667, 107.60294],
      ['Sekeloa', -6.88648, 107.62045],
      ['Pasteur', -6.89117, 107.60148],
      ['Sadang Serang', -6.89167, 107.62694],
      ['Jatihandap', -6.89259, 107.66225],
      ['Lebak Siliwangi', -6.89201, 107.61033],
      ['Neglasari', -6.89685, 107.64258],
      ['Citarum', -6.90342, 107.61618],
      ['Pasir Kaliki', -6.90773, 107.60253],
      ['Cicaheum', -6.90442, 107.65614],
      ['Antapani Wetan', -6.90927, 107.66411],
      ['Sukamiskin', -6.91309, 107.67381],
      ['Cigending', -6.91055, 107.69804],
      ['Husen Sastranegara', -6.90934, 107.58563],
      ['Braga', -6.91725, 107.60529],
      ['Cijerah', -6.92015, 107.56944],
      ['Malabar', -6.92052, 107.62243],
      ['Cisaranten Kulon', -6.92534, 107.6805],
      ['Jamika', -6.92269, 107.58826],
      ['Turangga', -6.93972, 107.63125],
      ['Babakan Ciparay', -6.9436, 107.57767],
      ['Sekejati', -6.94623, 107.65088],
      ['Batununggal', -6.953, 107.63814],
      ['Cibaduyut', -6.95314, 107.59334],
      ['Mekar Mulya', -6.93146, 107.69979],
      ['Cimincrang', -6.95443, 107.70607]
    ],
    pois: [
      {
        id: 'paris-van-java',
        name: 'Paris Van Java',
        kind: 'mal',
        lat: -6.88907,
        lng: 107.59609
      },
      {
        id: 'cihampelas-walk',
        name: 'Cihampelas Walk',
        kind: 'mal',
        lat: -6.89385,
        lng: 107.60519
      },
      {
        id: 'bandung-indah-plaza',
        name: 'Bandung Indah Plaza',
        kind: 'mal',
        lat: -6.90858,
        lng: 107.61136
      },
      {
        id: '23-paskal',
        name: '23 Paskal Shopping Center',
        kind: 'mal',
        lat: -6.91533,
        lng: 107.59427
      },
      {
        id: 'trans-studio-mall',
        name: 'Trans Studio Mall',
        kind: 'mal',
        lat: -6.92564,
        lng: 107.63661
      },
      {
        id: 'metro-indah-mall',
        name: 'Metro Indah Mall',
        kind: 'mal',
        lat: -6.94266,
        lng: 107.65872
      },
      {
        id: 'summarecon-mall-bandung',
        name: 'Summarecon Mall Bandung',
        kind: 'mal',
        lat: -6.95515,
        lng: 107.69792
      },
      {
        id: 'itb',
        name: 'Institut Teknologi Bandung',
        kind: 'kampus',
        lat: -6.89049,
        lng: 107.61045
      },
      {
        id: 'unpar',
        name: 'Universitas Katolik Parahyangan',
        kind: 'kampus',
        lat: -6.87521,
        lng: 107.60503
      },
      {
        id: 'widyatama',
        name: 'Universitas Widyatama',
        kind: 'kampus',
        lat: -6.89793,
        lng: 107.64482
      },
      {
        id: 'gedung-sate',
        name: 'Gedung Sate',
        kind: 'kantor',
        lat: -6.9025,
        lng: 107.61877
      },
      {
        id: 'hilton-bandung',
        name: 'Hilton Bandung',
        kind: 'hotel',
        lat: -6.91262,
        lng: 107.59748
      },
      {
        id: 'holiday-inn-pasteur',
        name: 'Holiday Inn Bandung Pasteur',
        kind: 'hotel',
        lat: -6.89568,
        lng: 107.59107
      }
    ],
    substations: [
      {
        id: 'gi-bengkok',
        name: 'GI Bengkok',
        lat: -6.86213,
        lng: 107.62432
      },
      {
        id: 'gi-cigereleng',
        name: 'GI Cigereleng',
        lat: -6.95245,
        lng: 107.61406
      },
      {
        id: 'gi-kiaracondong',
        name: 'GI Kiaracondong',
        lat: -6.93658,
        lng: 107.65378
      }
    ],
    feeders: [
      {
        id: 'setiabudi',
        name: 'Setiabudi',
        substation: 'gi-bengkok',
        loadPct: 66,
        capacityMw: 6.8,
        route: [
          [-6.86213, 107.62432],
          [-6.86202, 107.6241],
          [-6.86465, 107.62226],
          [-6.86543, 107.61946],
          [-6.86752, 107.61639],
          [-6.8687, 107.61511],
          [-6.8701, 107.61454],
          [-6.86984, 107.61385],
          [-6.87063, 107.61371],
          [-6.87078, 107.61297],
          [-6.87222, 107.61229],
          [-6.8728, 107.61068],
          [-6.87329, 107.61032],
          [-6.87215, 107.60517],
          [-6.87245, 107.6051],
          [-6.8723, 107.60452],
          [-6.87181, 107.6047],
          [-6.87149, 107.60428],
          [-6.87041, 107.6018],
          [-6.87204, 107.6004],
          [-6.87201, 107.5993],
          [-6.87251, 107.59858],
          [-6.87192, 107.59839],
          [-6.87169, 107.59787],
          [-6.87233, 107.59693],
          [-6.87089, 107.59599],
          [-6.87179, 107.59407],
          [-6.8701, 107.59351],
          [-6.87179, 107.59407],
          [-6.87636, 107.59758],
          [-6.87724, 107.5975],
          [-6.87914, 107.59819],
          [-6.87919, 107.59731]
        ]
      },
      {
        id: 'sukajadi',
        name: 'Sukajadi',
        substation: 'gi-bengkok',
        loadPct: 57,
        capacityMw: 7.2,
        route: [
          [-6.86213, 107.62432],
          [-6.86202, 107.6241],
          [-6.86465, 107.62226],
          [-6.86543, 107.61946],
          [-6.86835, 107.61539],
          [-6.8701, 107.61454],
          [-6.86984, 107.61385],
          [-6.87063, 107.61371],
          [-6.87078, 107.61297],
          [-6.87222, 107.61229],
          [-6.8728, 107.61068],
          [-6.87329, 107.61032],
          [-6.8727, 107.6081],
          [-6.87333, 107.60709],
          [-6.87563, 107.60672],
          [-6.87562, 107.60595],
          [-6.87733, 107.60455],
          [-6.87726, 107.60403],
          [-6.87702, 107.60408],
          [-6.87967, 107.6035],
          [-6.88337, 107.60493],
          [-6.88776, 107.60395],
          [-6.88789, 107.6019],
          [-6.88749, 107.60178],
          [-6.88731, 107.60057],
          [-6.88858, 107.60046],
          [-6.88797, 107.5976],
          [-6.88848, 107.59746],
          [-6.88807, 107.59706],
          [-6.88821, 107.59681],
          [-6.8891, 107.59686]
        ]
      },
      {
        id: 'dago',
        name: 'Dago',
        substation: 'gi-bengkok',
        loadPct: 86,
        capacityMw: 6.4,
        route: [
          [-6.86213, 107.62432],
          [-6.86202, 107.6241],
          [-6.86346, 107.62331],
          [-6.86399, 107.62334],
          [-6.86439, 107.62387],
          [-6.86515, 107.62351],
          [-6.86604, 107.62155],
          [-6.86679, 107.62086],
          [-6.86848, 107.62057],
          [-6.86845, 107.61974],
          [-6.86961, 107.61906],
          [-6.87484, 107.617],
          [-6.87463, 107.61607],
          [-6.87573, 107.61556],
          [-6.88015, 107.61528],
          [-6.88039, 107.61463],
          [-6.88245, 107.61395],
          [-6.89185, 107.61317]
        ]
      },
      {
        id: 'riau',
        name: 'Riau',
        substation: 'gi-bengkok',
        loadPct: 77,
        capacityMw: 7,
        route: [
          [-6.86213, 107.62432],
          [-6.86202, 107.6241],
          [-6.86346, 107.62331],
          [-6.86399, 107.62334],
          [-6.86439, 107.62387],
          [-6.86515, 107.62351],
          [-6.86666, 107.62096],
          [-6.86848, 107.62057],
          [-6.86845, 107.61974],
          [-6.86961, 107.61906],
          [-6.87484, 107.617],
          [-6.87474, 107.616],
          [-6.87581, 107.61554],
          [-6.88015, 107.61528],
          [-6.88013, 107.61479],
          [-6.88155, 107.61412],
          [-6.88374, 107.61405],
          [-6.88528, 107.61358],
          [-6.88584, 107.61464],
          [-6.88953, 107.61595],
          [-6.89037, 107.61656],
          [-6.89053, 107.6173],
          [-6.89136, 107.61775],
          [-6.89406, 107.618],
          [-6.89404, 107.61834],
          [-6.89521, 107.6187],
          [-6.89838, 107.61868],
          [-6.89837, 107.61895],
          [-6.89942, 107.61908],
          [-6.8995, 107.61946],
          [-6.90127, 107.6193],
          [-6.90134, 107.61986],
          [-6.90196, 107.62017],
          [-6.90293, 107.62173],
          [-6.90371, 107.62095],
          [-6.90483, 107.62117],
          [-6.90511, 107.62153],
          [-6.90604, 107.62138]
        ]
      },
      {
        id: 'batununggal',
        name: 'Batununggal',
        substation: 'gi-cigereleng',
        loadPct: 55,
        capacityMw: 7.4,
        route: [
          [-6.95245, 107.61406],
          [-6.95215, 107.61462],
          [-6.95134, 107.61478],
          [-6.95094, 107.61424],
          [-6.95054, 107.61134],
          [-6.95085, 107.61108],
          [-6.95218, 107.61239],
          [-6.95263, 107.61216],
          [-6.9528, 107.61262],
          [-6.95301, 107.61254],
          [-6.95317, 107.6138],
          [-6.95522, 107.61449],
          [-6.95526, 107.61489],
          [-6.95596, 107.61528],
          [-6.95556, 107.61565],
          [-6.95563, 107.61626],
          [-6.95419, 107.61617],
          [-6.95382, 107.61768],
          [-6.9512, 107.61799],
          [-6.95157, 107.62046],
          [-6.95229, 107.62061],
          [-6.95236, 107.6216],
          [-6.95355, 107.62167],
          [-6.95359, 107.62203],
          [-6.95464, 107.62232],
          [-6.95471, 107.62277],
          [-6.95298, 107.6225],
          [-6.95497, 107.63261]
        ]
      },
      {
        id: 'antapani',
        name: 'Antapani',
        substation: 'gi-kiaracondong',
        loadPct: 48,
        capacityMw: 6.6,
        route: [
          [-6.93658, 107.65378],
          [-6.9366, 107.65388],
          [-6.93528, 107.65416],
          [-6.93512, 107.65353],
          [-6.92799, 107.65407],
          [-6.92763, 107.65305],
          [-6.92761, 107.65416],
          [-6.92413, 107.65441],
          [-6.92366, 107.65451],
          [-6.92367, 107.65486],
          [-6.92004, 107.65455],
          [-6.91982, 107.65745],
          [-6.91733, 107.65756],
          [-6.9174, 107.65923],
          [-6.91599, 107.65867],
          [-6.91402, 107.65901],
          [-6.9136, 107.65944],
          [-6.91478, 107.66529],
          [-6.91441, 107.66537],
          [-6.91432, 107.66641],
          [-6.9138, 107.66651],
          [-6.91388, 107.66689],
          [-6.91184, 107.66734],
          [-6.91123, 107.66457],
          [-6.91057, 107.66469],
          [-6.91048, 107.66414],
          [-6.90941, 107.66417],
          [-6.90937, 107.66342],
          [-6.90707, 107.66341],
          [-6.90304, 107.66393],
          [-6.90325, 107.66554],
          [-6.90229, 107.66622],
          [-6.90173, 107.66743],
          [-6.90081, 107.66772]
        ]
      },
      {
        id: 'gedebage',
        name: 'Gedebage',
        substation: 'gi-kiaracondong',
        loadPct: 43,
        capacityMw: 7.6,
        route: [
          [-6.93658, 107.65378],
          [-6.9366, 107.65388],
          [-6.93729, 107.65377],
          [-6.93751, 107.65455],
          [-6.93741, 107.65491],
          [-6.93614, 107.65492],
          [-6.93662, 107.65777],
          [-6.9382, 107.66387],
          [-6.93899, 107.66389],
          [-6.93872, 107.6667],
          [-6.9391, 107.66665],
          [-6.93808, 107.67968],
          [-6.94272, 107.67927],
          [-6.94335, 107.6816],
          [-6.945, 107.68141],
          [-6.94522, 107.68294],
          [-6.94762, 107.68272],
          [-6.94773, 107.68355],
          [-6.94993, 107.68329],
          [-6.95031, 107.68548],
          [-6.94986, 107.68591],
          [-6.95058, 107.6868],
          [-6.9505, 107.68722],
          [-6.95208, 107.69034],
          [-6.95201, 107.6915],
          [-6.95278, 107.69186],
          [-6.9535, 107.69312],
          [-6.95434, 107.69385],
          [-6.9554, 107.69349]
        ]
      }
    ],
    roads: [
      {
        name: 'Jl. Tol Padalarang–Cileunyi',
        kmh: 60,
        path: [
          [-6.95361, 107.56713],
          [-6.96114, 107.58118],
          [-6.96259, 107.58651],
          [-6.9608, 107.61582],
          [-6.96133, 107.6189],
          [-6.96429, 107.62719],
          [-6.96573, 107.63835],
          [-6.96585, 107.64153],
          [-6.96461, 107.64947],
          [-6.96751, 107.66557],
          [-6.96755, 107.67136],
          [-6.96965, 107.6929],
          [-6.9688, 107.70075]
        ],
        gates: [
          [-6.9557, 107.58025],
          [-6.95653, 107.60977],
          [-6.9614, 107.63549],
          [-6.95956, 107.69067]
        ]
      },
      {
        name: 'Jl. Soekarno-Hatta',
        kmh: 30,
        path: [
          [-6.93007, 107.57599],
          [-6.92985, 107.57743],
          [-6.93065, 107.57612],
          [-6.93309, 107.57695],
          [-6.94111, 107.58231],
          [-6.94363, 107.58534],
          [-6.94599, 107.59065],
          [-6.9474, 107.59626],
          [-6.94944, 107.6249],
          [-6.94894, 107.63032],
          [-6.94591, 107.64003],
          [-6.94544, 107.63984],
          [-6.94594, 107.63994],
          [-6.9393, 107.66185],
          [-6.93599, 107.70486]
        ]
      },
      {
        name: 'Jl. Dr. Djunjunan – Pasupati – Surapati',
        kmh: 32,
        path: [
          [-6.8923, 107.581],
          [-6.89277, 107.5854],
          [-6.90022, 107.59617],
          [-6.90022, 107.6043],
          [-6.89807, 107.60892],
          [-6.89893, 107.61222],
          [-6.89924, 107.62598],
          [-6.89986, 107.62924],
          [-6.89779, 107.6342],
          [-6.90015, 107.64465],
          [-6.90158, 107.64786],
          [-6.90203, 107.65512]
        ]
      },
      {
        name: 'Jl. Jend. Ahmad Yani – A.H. Nasution',
        kmh: 26,
        path: [
          [-6.92237, 107.61727],
          [-6.92119, 107.61776],
          [-6.92135, 107.61946],
          [-6.90202, 107.65514],
          [-6.90227, 107.66024],
          [-6.90362, 107.66181],
          [-6.9053, 107.68156],
          [-6.90808, 107.68789],
          [-6.91227, 107.69134],
          [-6.91402, 107.69676],
          [-6.91407, 107.70006]
        ]
      },
      {
        name: 'Jl. Ir. H. Djuanda',
        kmh: 26,
        path: [
          [-6.86326, 107.62544],
          [-6.86579, 107.62127],
          [-6.87275, 107.61983],
          [-6.87812, 107.61688],
          [-6.88185, 107.61583],
          [-6.88402, 107.61411],
          [-6.89996, 107.61275],
          [-6.90505, 107.61067],
          [-6.90699, 107.61064]
        ]
      },
      {
        name: 'Jl. Dr. Setiabudi',
        kmh: 24,
        path: [
          [-6.8635, 107.59463],
          [-6.86977, 107.59352],
          [-6.87128, 107.59379],
          [-6.87621, 107.59745],
          [-6.87823, 107.59779],
          [-6.8818, 107.5997],
          [-6.88258, 107.60051],
          [-6.88339, 107.60355],
          [-6.88455, 107.60428],
          [-6.88326, 107.60494],
          [-6.88506, 107.6045]
        ]
      },
      {
        name: 'Jl. Buah Batu',
        kmh: 24,
        path: [
          [-6.93718, 107.62299],
          [-6.95308, 107.63848],
          [-6.95473, 107.63919],
          [-6.95841, 107.63952]
        ]
      }
    ],
    unserved: {
      outline: [
        [-6.8625, 107.62],
        [-6.8625, 107.708],
        [-6.8875, 107.708],
        [-6.8905, 107.687],
        [-6.8985, 107.675],
        [-6.9055, 107.671],
        [-6.9045, 107.6665],
        [-6.8875, 107.6635],
        [-6.8778, 107.6545],
        [-6.8745, 107.6385],
        [-6.8735, 107.6325],
        [-6.869, 107.6245]
      ],
      labelAt: [-6.876, 107.68]
    },
    candidates: [
      {
        id: 'simpang-dago',
        name: 'Simpang Dago',
        district: 'Coblong',
        note: 'koridor Dago, trafo penuh',
        address: 'Jl. Ir. H. Djuanda, Dago, Coblong',
        lat: -6.88504,
        lng: 107.61373,
        market: 92,
        invest: 56,
        grid: 'critical',
        feederId: 'dago',
        ev: 1430,
        capex: 1.9,
        payback: 5.8,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Permintaan tertinggi, tapi penyulang Dago sudah 86%.'
      },
      {
        id: 'setiabudi-hegarmanah',
        name: 'Setiabudi Hegarmanah',
        district: 'Cidadap',
        note: 'perumahan elite Setiabudi',
        address: 'Jl. Dr. Setiabudi, Hegarmanah, Cidadap',
        lat: -6.8701,
        lng: 107.59351,
        market: 80,
        invest: 76,
        grid: 'warn',
        feederId: 'setiabudi',
        ev: 1100,
        capex: 1.6,
        payback: 4.2,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 280
        },
        highlight: 'Pintu masuk Bandung utara, warga mampu.'
      },
      {
        id: 'sukajadi-pvj',
        name: 'Sukajadi PVJ',
        district: 'Sukajadi',
        note: 'dekat PVJ, arus padat',
        address: 'Jl. Sukajadi, Pasteur, Sukajadi',
        lat: -6.8891,
        lng: 107.59686,
        market: 88,
        invest: 81,
        grid: 'ok',
        feederId: 'sukajadi',
        ev: 1500,
        capex: 2.1,
        payback: 3.1,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Lokasi terkuat: mal besar dan jalan utama.'
      },
      {
        id: 'riau-martadinata',
        name: 'Riau Martadinata',
        district: 'Bandung Wetan',
        note: 'kawasan factory outlet Riau',
        address: 'Jl. L.L. RE. Martadinata, Cihapit, Bandung Wetan',
        lat: -6.90604,
        lng: 107.62138,
        market: 86,
        invest: 68,
        grid: 'warn',
        feederId: 'riau',
        ev: 1300,
        capex: 1.9,
        payback: 4.6,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Pusat belanja ramai, lahan sempit dan mahal.'
      },
      {
        id: 'antapani-terusan-jakarta',
        name: 'Antapani Terusan Jakarta',
        district: 'Antapani',
        note: 'perumahan padat, belum terlayani',
        address: 'Jl. Terusan Jakarta, Antapani Wetan, Antapani',
        lat: -6.91456,
        lng: 107.66428,
        market: 68,
        invest: 82,
        grid: 'ok',
        feederId: 'antapani',
        ev: 760,
        capex: 1.45,
        payback: 4.9,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Lahan longgar dan penyulang masih lega.'
      },
      {
        id: 'cikadut-jatihandap',
        name: 'Cikadut Jatihandap',
        district: 'Mandalajati',
        note: 'pinggiran timur tanpa SPKLU',
        address: 'Jl. Cikadut, Jatihandap, Mandalajati',
        lat: -6.9008,
        lng: 107.6677,
        market: 58,
        invest: 66,
        grid: 'ok',
        feederId: 'antapani',
        ev: 330,
        capex: 0.9,
        payback: 8.6,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 200
        },
        highlight: 'Mengisi celah, tapi mobil listrik masih sedikit.'
      },
      {
        id: 'batununggal-indah',
        name: 'Batununggal Indah',
        district: 'Bandung Kidul',
        note: 'kompleks elite Batununggal',
        address: 'Jl. Batununggal Indah Raya, Batununggal, Bandung Kidul',
        lat: -6.95497,
        lng: 107.63261,
        market: 83,
        invest: 84,
        grid: 'ok',
        feederId: 'batununggal',
        ev: 1250,
        capex: 2.1,
        payback: 3.3,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Kompleks mapan, lahan dan daya tersedia.'
      },
      {
        id: 'soekarno-hatta-metro',
        name: 'Soekarno-Hatta Metro',
        district: 'Buahbatu',
        note: 'dekat Metro Indah Mall',
        address: 'Jl. Soekarno-Hatta, Sekejati, Buahbatu',
        lat: -6.94035,
        lng: 107.65818,
        market: 78,
        invest: 80,
        grid: 'ok',
        feederId: 'gedebage',
        ev: 980,
        capex: 1.5,
        payback: 3.9,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Jalan arteri ramai dekat Margahayu Raya.'
      },
      {
        id: 'riung-bandung',
        name: 'Riung Bandung',
        district: 'Rancasari',
        note: 'arteri timur, permintaan rendah',
        address: 'Jl. Soekarno-Hatta, Riung Bandung, Rancasari',
        lat: -6.93809,
        lng: 107.67941,
        market: 60,
        invest: 71,
        grid: 'ok',
        feederId: 'gedebage',
        ev: 420,
        capex: 1.1,
        payback: 7.8,
        plan: {
          dc: 1,
          ac: 2,
          motorBoxes: 1,
          landM2: 240
        },
        highlight: 'Murah dibangun, tapi pemilik EV masih jarang.'
      },
      {
        id: 'spklu-pln-gegerkalong',
        name: 'SPKLU PLN Gegerkalong',
        district: 'Eksisting',
        note: 'antre 38% waktu',
        address: 'Jl. Suka Asih, Pasteur, Sukajadi',
        lat: -6.87905,
        lng: 107.5973,
        market: 82,
        invest: 74,
        grid: 'warn',
        feederId: 'setiabudi',
        ev: 1350,
        capex: 0.9,
        payback: 3.6,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 0,
          landM2: 60
        },
        highlight: 'Sering antre, cukup tambah satu DC.',
        existing: true
      },
      {
        id: 'spklu-voltron-citarum',
        name: 'SPKLU Voltron Citarum',
        district: 'Eksisting',
        note: 'antre 31% waktu',
        address: 'Jl. Ir. H. Djuanda, Citarum, Bandung Wetan',
        lat: -6.90222,
        lng: 107.61188,
        market: 84,
        invest: 62,
        grid: 'warn',
        feederId: 'riau',
        ev: 1200,
        capex: 0.8,
        payback: 4.4,
        plan: {
          dc: 1,
          ac: 0,
          motorBoxes: 1,
          landM2: 40
        },
        highlight: 'Hanya AC 22 kW, perlu DC cepat.',
        existing: true
      },
      {
        id: 'spklu-voltron-summarecon',
        name: 'SPKLU Voltron Summarecon Bandung',
        district: 'Eksisting',
        note: 'utilisasi 9%',
        address: 'Jl. Akasia, Cisaranten Kidul, Gedebage',
        lat: -6.95544,
        lng: 107.69352,
        market: 64,
        invest: 70,
        grid: 'ok',
        feederId: 'gedebage',
        ev: 620,
        capex: 0.6,
        payback: 6.2,
        plan: {
          dc: 1,
          ac: 0,
          motorBoxes: 0,
          landM2: 30
        },
        highlight: 'Sepi sekarang, kawasan baru terus tumbuh.',
        existing: true
      }
    ]
  },
  {
    id: 'semarang',
    unit: 'UP3 Semarang',
    province: 'jateng',
    box: {
      north: -6.965,
      south: -7.075,
      west: 110.355,
      east: 110.5
    },
    center: [-7.02, 110.4275],
    evTotal: 2200,
    defaultSite: {
      lat: -7.01278,
      lng: 110.41718,
      label: 'Jl. Sultan Agung, Gajah Mungkur'
    },
    blobs: [
      {
        label: 'Candisari – Jl. Sultan Agung',
        lat: -7.013,
        lng: 110.422,
        sxKm: 1.2,
        syKm: 1,
        a: 1
      },
      {
        label: 'Simpang Lima – Pleburan',
        lat: -6.992,
        lng: 110.423,
        sxKm: 1,
        syKm: 0.9,
        a: 0.85
      },
      {
        label: 'Pandanaran – Pekunden',
        lat: -6.984,
        lng: 110.411,
        sxKm: 1.1,
        syKm: 0.8,
        a: 0.8
      },
      {
        label: 'Puri Anjasmoro',
        lat: -6.971,
        lng: 110.387,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.85
      },
      {
        label: 'Gajahmungkur – Bendan Duwur',
        lat: -7.016,
        lng: 110.403,
        sxKm: 1,
        syKm: 0.9,
        a: 0.8
      },
      {
        label: 'Graha Candi Golf',
        lat: -7.02591,
        lng: 110.43816,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.75
      },
      {
        label: 'Banyumanik – Srondol',
        lat: -7.06,
        lng: 110.415,
        sxKm: 1.4,
        syKm: 1.1,
        a: 0.55
      },
      {
        label: 'Tlogosari',
        lat: -6.987,
        lng: 110.465,
        sxKm: 1.6,
        syKm: 1.2,
        a: 0.55
      },
      {
        label: 'Tembalang – Undip',
        lat: -7.05154,
        lng: 110.43981,
        sxKm: 1.3,
        syKm: 1,
        a: 0.45
      },
      {
        label: 'Manyaran – Kalipancur',
        lat: -7.008,
        lng: 110.382,
        sxKm: 1.2,
        syKm: 1,
        a: 0.35
      },
      {
        label: 'Pedurungan – Plamongan',
        lat: -7.02,
        lng: 110.485,
        sxKm: 1.3,
        syKm: 1,
        a: 0.3
      },
      {
        label: 'Sendangmulyo',
        lat: -7.04052,
        lng: 110.47494,
        sxKm: 1.2,
        syKm: 1,
        a: 0.22
      }
    ],
    areas: [
      ['Tawangsari', -6.96966, 110.38638],
      ['Krapyak', -6.9841, 110.36969],
      ['Kalibanteng Kulon', -6.98781, 110.37955],
      ['Purwoyoso', -6.99284, 110.3611],
      ['Bambankerep', -7.01126, 110.36429],
      ['Manyaran', -7.00598, 110.3869],
      ['Kalipancur', -7.01167, 110.3773],
      ['Muktiharjo Kidul', -6.97375, 110.45852],
      ['Sekayu', -6.98045, 110.41376],
      ['Pekunden', -6.98698, 110.4196],
      ['Pleburan', -6.99535, 110.42406],
      ['Bendan Duwur', -7.02155, 110.39683],
      ['Gajah Mungkur', -7.01439, 110.40957],
      ['Candi', -7.0107, 110.42901],
      ['Jatingaleh', -7.02609, 110.42394],
      ['Jangli', -7.02829, 110.43982],
      ['Ngesrep', -7.03944, 110.4275],
      ['Srondol Kulon', -7.06165, 110.40847],
      ['Sekaran', -7.05514, 110.39713],
      ['Tembalang', -7.05128, 110.4392],
      ['Bulusan', -7.05929, 110.45039],
      ['Meteseh', -7.05661, 110.46467],
      ['Sendangmulyo', -7.04052, 110.47494],
      ['Kedungmundu', -7.02175, 110.46684],
      ['Lamper Tengah', -7.00634, 110.44428],
      ['Pandean Lamper', -6.99472, 110.4432],
      ['Tlogosari Kulon', -6.98802, 110.45945],
      ['Tlogosari Wetan', -6.9874, 110.47065],
      ['Pedurungan Kidul', -7.02584, 110.47847],
      ['Plamongan Sari', -7.02808, 110.48933],
      ['Penggaron Kidul', -7.00959, 110.49522],
      ['Kranggan', -6.97644, 110.42588]
    ],
    pois: [
      {
        id: 'paragon-mall',
        name: 'Pollux Mall Paragon',
        kind: 'mal',
        lat: -6.97923,
        lng: 110.41587
      },
      {
        id: 'mall-ciputra',
        name: 'Mall Ciputra Semarang',
        kind: 'mal',
        lat: -6.98881,
        lng: 110.42384
      },
      {
        id: 'dp-mall',
        name: 'DP Mall Semarang',
        kind: 'mal',
        lat: -6.98292,
        lng: 110.41248
      },
      {
        id: 'java-mall',
        name: 'Java Mall',
        kind: 'mal',
        lat: -7.00634,
        lng: 110.43259
      },
      {
        id: 'queen-city-mall',
        name: 'Queen City Mall',
        kind: 'mal',
        lat: -6.97249,
        lng: 110.42034
      },
      {
        id: 'transmart-majapahit',
        name: 'Transmart Majapahit',
        kind: 'mal',
        lat: -7.02045,
        lng: 110.49426
      },
      {
        id: 'transmart-setiabudi',
        name: 'Transmart Setiabudi',
        kind: 'mal',
        lat: -7.06688,
        lng: 110.41132
      },
      {
        id: 'undip-tembalang',
        name: 'Universitas Diponegoro Tembalang',
        kind: 'kampus',
        lat: -7.05154,
        lng: 110.43981
      },
      {
        id: 'unika-soegijapranata',
        name: 'Universitas Katolik Soegijapranata',
        kind: 'kampus',
        lat: -7.02481,
        lng: 110.40417
      },
      {
        id: 'udinus',
        name: 'Universitas Dian Nuswantoro',
        kind: 'kampus',
        lat: -6.98158,
        lng: 110.40883
      },
      {
        id: 'unnes',
        name: 'Universitas Negeri Semarang',
        kind: 'kampus',
        lat: -7.05023,
        lng: 110.39665
      },
      {
        id: 'hotel-tentrem',
        name: 'Hotel Tentrem Semarang',
        kind: 'hotel',
        lat: -6.98695,
        lng: 110.42209
      },
      {
        id: 'oak-tree-emerald',
        name: 'Oak Tree Emerald Hotel',
        kind: 'hotel',
        lat: -7.01445,
        lng: 110.40497
      },
      {
        id: 'telkom-regional-iv',
        name: 'Telkom Divisi Regional IV',
        kind: 'kantor',
        lat: -7.014,
        lng: 110.43592
      }
    ],
    substations: [
      {
        id: 'gi-kalisari',
        name: 'GI Kalisari',
        lat: -6.99187,
        lng: 110.40515
      },
      {
        id: 'gi-pandean-lamper',
        name: 'GI Pandean Lamper',
        lat: -6.99403,
        lng: 110.4409
      },
      {
        id: 'gi-semarang',
        name: 'GI Semarang',
        lat: -7.05005,
        lng: 110.427
      }
    ],
    feeders: [
      {
        id: 'simpang-lima',
        name: 'Simpang Lima',
        substation: 'gi-pandean-lamper',
        loadPct: 86,
        capacityMw: 7.4,
        route: [
          [-6.99417, 110.44142],
          [-6.99434, 110.44239],
          [-6.99617, 110.4419],
          [-6.99604, 110.44136],
          [-6.9967, 110.4412],
          [-6.99629, 110.43991],
          [-6.99727, 110.43927],
          [-6.9941, 110.43111],
          [-6.99065, 110.4237],
          [-6.99086, 110.42353],
          [-6.99087, 110.42407],
          [-6.99086, 110.42353],
          [-6.99182, 110.42322],
          [-6.99166, 110.42253],
          [-6.99585, 110.42015],
          [-6.99575, 110.41982],
          [-6.99731, 110.41921],
          [-6.99773, 110.4199]
        ]
      },
      {
        id: 'pandanaran',
        name: 'Pandanaran',
        substation: 'gi-kalisari',
        loadPct: 77,
        capacityMw: 7,
        route: [
          [-6.99215, 110.40545],
          [-6.99181, 110.40632],
          [-6.99124, 110.40625],
          [-6.98944, 110.40723],
          [-6.98988, 110.40779],
          [-6.98958, 110.40799],
          [-6.98972, 110.40885],
          [-6.98931, 110.40971],
          [-6.98904, 110.4094],
          [-6.98826, 110.4095],
          [-6.98851, 110.41034],
          [-6.98801, 110.41079],
          [-6.98806, 110.41129],
          [-6.98723, 110.41128],
          [-6.98578, 110.41211],
          [-6.98635, 110.41377],
          [-6.98396, 110.41426],
          [-6.98234, 110.41629],
          [-6.98076, 110.4162],
          [-6.98059, 110.41728],
          [-6.97481, 110.41578],
          [-6.97354, 110.41995],
          [-6.97381, 110.42002],
          [-6.97287, 110.42073]
        ]
      },
      {
        id: 'candisari',
        name: 'Candisari',
        substation: 'gi-semarang',
        loadPct: 66,
        capacityMw: 7.6,
        route: [
          [-7.04984, 110.42691],
          [-7.05074, 110.42621],
          [-7.05049, 110.4257],
          [-7.05008, 110.42582],
          [-7.04897, 110.42351],
          [-7.04801, 110.42377],
          [-7.04686, 110.42302],
          [-7.04608, 110.42342],
          [-7.04593, 110.42301],
          [-7.04545, 110.42312],
          [-7.04513, 110.42244],
          [-7.04424, 110.4228],
          [-7.04372, 110.42157],
          [-7.0427, 110.42145],
          [-7.04036, 110.41932],
          [-7.03641, 110.41712],
          [-7.03489, 110.41735],
          [-7.03403, 110.41542],
          [-7.03302, 110.41546],
          [-7.03281, 110.41469],
          [-7.03248, 110.41479],
          [-7.03209, 110.41433],
          [-7.03044, 110.4148],
          [-7.03088, 110.41751],
          [-7.03071, 110.41671],
          [-7.03019, 110.41688],
          [-7.03, 110.41594],
          [-7.02621, 110.41679],
          [-7.02572, 110.41701],
          [-7.02583, 110.41894],
          [-7.02349, 110.4202],
          [-7.01559, 110.41827],
          [-7.01278, 110.41718]
        ]
      },
      {
        id: 'anjasmoro',
        name: 'Puri Anjasmoro',
        substation: 'gi-kalisari',
        loadPct: 58,
        capacityMw: 6.8,
        route: [
          [-6.99215, 110.40545],
          [-6.9939, 110.40398],
          [-6.99413, 110.40329],
          [-6.9935, 110.40321],
          [-6.99351, 110.40295],
          [-6.99092, 110.40294],
          [-6.99086, 110.40189],
          [-6.99015, 110.4011],
          [-6.99047, 110.40076],
          [-6.99006, 110.39982],
          [-6.98954, 110.39982],
          [-6.98925, 110.39921],
          [-6.98886, 110.39924],
          [-6.98891, 110.3986],
          [-6.98728, 110.3979],
          [-6.98738, 110.39762],
          [-6.98636, 110.39755],
          [-6.98641, 110.3958],
          [-6.98556, 110.39328],
          [-6.98221, 110.39307],
          [-6.98308, 110.38995],
          [-6.98163, 110.38957],
          [-6.9814, 110.39044],
          [-6.97991, 110.39013],
          [-6.97975, 110.39104],
          [-6.97501, 110.39043],
          [-6.9733, 110.39055]
        ]
      },
      {
        id: 'tlogosari',
        name: 'Tlogosari',
        substation: 'gi-pandean-lamper',
        loadPct: 49,
        capacityMw: 6.6,
        route: [
          [-6.99417, 110.44142],
          [-6.99434, 110.44239],
          [-6.99346, 110.44261],
          [-6.99368, 110.44367],
          [-6.99012, 110.44429],
          [-6.99012, 110.44477],
          [-6.98955, 110.44474],
          [-6.98956, 110.44511],
          [-6.98767, 110.44556],
          [-6.98649, 110.44658],
          [-6.98656, 110.44696],
          [-6.98579, 110.44708],
          [-6.9859, 110.44814],
          [-6.98474, 110.44832],
          [-6.98456, 110.44941],
          [-6.98497, 110.4507],
          [-6.98452, 110.45084],
          [-6.98488, 110.45205],
          [-6.98372, 110.45189],
          [-6.9843, 110.45405],
          [-6.98013, 110.45202],
          [-6.97966, 110.45247],
          [-6.98003, 110.45391],
          [-6.98086, 110.45378],
          [-6.981, 110.45458],
          [-6.9813, 110.45459],
          [-6.98247, 110.45874],
          [-6.98281, 110.45864],
          [-6.98297, 110.45918],
          [-6.98328, 110.45909],
          [-6.98388, 110.46125],
          [-6.98424, 110.46115],
          [-6.98493, 110.46352],
          [-6.98511, 110.46565],
          [-6.98577, 110.4672],
          [-6.98587, 110.46889],
          [-6.98523, 110.46896],
          [-6.98529, 110.47082],
          [-6.98561, 110.47448],
          [-6.98632, 110.47445],
          [-6.98452, 110.47422]
        ]
      },
      {
        id: 'pedurungan',
        name: 'Pedurungan',
        substation: 'gi-pandean-lamper',
        loadPct: 54,
        capacityMw: 6.4,
        route: [
          [-6.99417, 110.44142],
          [-6.99434, 110.44239],
          [-6.9956, 110.44205],
          [-6.997, 110.44617],
          [-6.99728, 110.44608],
          [-6.99866, 110.44906],
          [-7.00063, 110.44905],
          [-7.00194, 110.44825],
          [-7.00434, 110.45198],
          [-7.0041, 110.45214],
          [-7.00434, 110.45198],
          [-7.00579, 110.45438],
          [-7.01011, 110.46923],
          [-7.01025, 110.46989],
          [-7.00904, 110.47017],
          [-7.00894, 110.47057],
          [-7.009, 110.47093],
          [-7.00936, 110.47088],
          [-7.01013, 110.47473],
          [-7.01132, 110.47781],
          [-7.01179, 110.4779],
          [-7.01322, 110.48124],
          [-7.01427, 110.48109],
          [-7.01696, 110.48702]
        ]
      },
      {
        id: 'tembalang',
        name: 'Tembalang',
        substation: 'gi-semarang',
        loadPct: 42,
        capacityMw: 6.2,
        route: [
          [-7.04984, 110.42691],
          [-7.05067, 110.42624],
          [-7.05118, 110.42724],
          [-7.05192, 110.42705],
          [-7.05312, 110.42974],
          [-7.05402, 110.43073],
          [-7.05406, 110.43225],
          [-7.0561, 110.43924],
          [-7.05602, 110.44083],
          [-7.05668, 110.44097],
          [-7.05705, 110.44339],
          [-7.0584, 110.44341],
          [-7.05843, 110.44387],
          [-7.05873, 110.44385],
          [-7.05882, 110.44522],
          [-7.05978, 110.44553],
          [-7.05971, 110.44728],
          [-7.06058, 110.44737],
          [-7.06052, 110.44888],
          [-7.05733, 110.44943],
          [-7.05481, 110.4492],
          [-7.05442, 110.44968],
          [-7.05099, 110.45093],
          [-7.04943, 110.45239],
          [-7.04935, 110.45281],
          [-7.04977, 110.45261],
          [-7.04999, 110.45329],
          [-7.04903, 110.45386],
          [-7.04897, 110.45438],
          [-7.04759, 110.45436],
          [-7.04662, 110.45483],
          [-7.0469, 110.45642],
          [-7.04755, 110.45681],
          [-7.04741, 110.45743],
          [-7.04812, 110.45705],
          [-7.04845, 110.45774],
          [-7.04756, 110.45889],
          [-7.04783, 110.46004],
          [-7.04741, 110.46079],
          [-7.04823, 110.46318],
          [-7.04769, 110.46336],
          [-7.04821, 110.4636],
          [-7.04818, 110.46388]
        ]
      }
    ],
    roads: [
      {
        name: 'Jl. Siliwangi – Jl. Jend. Sudirman',
        kmh: 30,
        path: [
          [-6.98805, 110.36017],
          [-6.9866, 110.36069],
          [-6.98789, 110.36663],
          [-6.98719, 110.37187],
          [-6.98063, 110.40046],
          [-6.98092, 110.40284],
          [-6.98157, 110.40319],
          [-6.98403, 110.40857],
          [-6.98368, 110.40976],
          [-6.98458, 110.40955],
          [-6.98168, 110.40315]
        ]
      },
      {
        name: 'Jl. Setiabudi – Jl. Teuku Umar',
        kmh: 28,
        path: [
          [-7.06601, 110.41206],
          [-7.05464, 110.41586],
          [-7.04671, 110.42079],
          [-7.04319, 110.42159],
          [-7.04036, 110.41932],
          [-7.03626, 110.41709],
          [-7.02718, 110.41856],
          [-7.02302, 110.42025],
          [-7.0133, 110.4176],
          [-7.01111, 110.41569],
          [-7.00789, 110.41601],
          [-7.00707, 110.41702]
        ]
      },
      {
        name: 'Jl. Brigjen Sudiarto (Majapahit)',
        kmh: 26,
        path: [
          [-6.99712, 110.43895],
          [-6.99983, 110.44492],
          [-7.00573, 110.45439],
          [-7.0114, 110.47432],
          [-7.01793, 110.48951],
          [-7.02095, 110.49854],
          [-7.02041, 110.49871]
        ]
      },
      {
        name: 'Jl. MT Haryono',
        kmh: 24,
        path: [
          [-6.968, 110.43097],
          [-6.96971, 110.43116],
          [-6.97, 110.43395],
          [-6.97769, 110.43523],
          [-7.00298, 110.43296]
        ]
      },
      {
        name: 'Jl. Soekarno-Hatta',
        kmh: 32,
        path: [
          [-6.97104, 110.44088],
          [-6.97436, 110.4443],
          [-6.98018, 110.45206],
          [-6.98908, 110.45649],
          [-7.00792, 110.47252],
          [-7.01084, 110.47186],
          [-7.01058, 110.47111],
          [-7.01073, 110.47169]
        ]
      },
      {
        name: 'Tol Semarang (Krapyak–Muktiharjo)',
        kmh: 60,
        path: [
          [-6.9992, 110.36499],
          [-6.99777, 110.36881],
          [-6.99647, 110.37014],
          [-6.99541, 110.36998],
          [-6.99609, 110.3691],
          [-6.99883, 110.37078],
          [-7.00189, 110.3717],
          [-7.00368, 110.37553],
          [-7.01099, 110.38238],
          [-7.01619, 110.38936],
          [-7.01716, 110.39571],
          [-7.01968, 110.40044],
          [-7.02838, 110.40862],
          [-7.02979, 110.41074],
          [-7.03088, 110.41394],
          [-7.03144, 110.42043],
          [-7.03095, 110.42996],
          [-7.02997, 110.43139],
          [-7.02507, 110.43309],
          [-7.02195, 110.43578],
          [-7.02027, 110.43972],
          [-7.018, 110.44227],
          [-7.01029, 110.44543],
          [-7.00168, 110.45339],
          [-6.99914, 110.45374],
          [-6.97313, 110.44997]
        ],
        gates: [
          [-6.99056, 110.36916],
          [-7.00555, 110.37742],
          [-7.03135, 110.42076],
          [-6.99929, 110.4508],
          [-6.97311, 110.45012]
        ]
      }
    ],
    unserved: {
      outline: [
        [-7.005, 110.463],
        [-7.003, 110.48],
        [-7.006, 110.499],
        [-7.028, 110.499],
        [-7.05, 110.499],
        [-7.07, 110.495],
        [-7.074, 110.48],
        [-7.065, 110.468],
        [-7.044, 110.457],
        [-7.025, 110.46]
      ],
      labelAt: [-7.035, 110.482]
    },
    candidates: [
      {
        id: 'sultan-agung',
        name: 'Jl. Sultan Agung',
        district: 'Gajahmungkur',
        note: 'kawasan hunian elite Candisari',
        address: 'Jl. Sultan Agung, Gajah Mungkur, Gajahmungkur',
        lat: -7.01278,
        lng: 110.41718,
        market: 89,
        invest: 81,
        grid: 'warn',
        feederId: 'candisari',
        ev: 520,
        capex: 2.2,
        payback: 3.4,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Hunian mapan Candisari, permintaan tertinggi.'
      },
      {
        id: 'puri-anjasmoro',
        name: 'Puri Anjasmoro',
        district: 'Semarang Barat',
        note: 'perumahan elite, lahan tersedia',
        address: 'Jl. Puri Anjasmoro, Tawangsari, Semarang Barat',
        lat: -6.97141,
        lng: 110.38621,
        market: 83,
        invest: 85,
        grid: 'ok',
        feederId: 'anjasmoro',
        ev: 430,
        capex: 2.2,
        payback: 3.1,
        plan: {
          dc: 3,
          ac: 2,
          motorBoxes: 1,
          landM2: 380
        },
        highlight: 'Perumahan elite barat, lahan dan trafo longgar.'
      },
      {
        id: 'setiabudi',
        name: 'Jl. Setiabudi Bukit Sari',
        district: 'Banyumanik',
        note: 'koridor utama Semarang atas',
        address: 'Jl. Setiabudi, Tinjomoyo, Banyumanik',
        lat: -7.04386,
        lng: 110.42144,
        market: 79,
        invest: 79,
        grid: 'warn',
        feederId: 'candisari',
        ev: 360,
        capex: 1.7,
        payback: 3.8,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Koridor sibuk Semarang atas, skor seimbang.'
      },
      {
        id: 'simpang-lima',
        name: 'Simpang Lima',
        district: 'Semarang Selatan',
        note: 'pusat kota, lahan sempit',
        address: 'Jl. Pahlawan, Pleburan, Semarang Selatan',
        lat: -6.9945,
        lng: 110.42081,
        market: 92,
        invest: 52,
        grid: 'critical',
        feederId: 'simpang-lima',
        ev: 540,
        capex: 1.9,
        payback: 6.4,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 220
        },
        highlight: 'Permintaan puncak, tapi penyulang sudah 86%.'
      },
      {
        id: 'pandanaran',
        name: 'Jl. Pandanaran',
        district: 'Semarang Selatan',
        note: 'koridor oleh-oleh, trafo padat',
        address: 'Jl. Pandanaran, Randusari, Semarang Selatan',
        lat: -6.98601,
        lng: 110.41259,
        market: 86,
        invest: 61,
        grid: 'warn',
        feederId: 'pandanaran',
        ev: 470,
        capex: 1.9,
        payback: 5.3,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 240
        },
        highlight: 'Ramai wisatawan, lahan mahal dan trafo padat.'
      },
      {
        id: 'prof-soedarto',
        name: 'Jl. Prof. Soedarto',
        district: 'Banyumanik',
        note: 'jalur masuk kampus Undip',
        address: 'Jl. Prof. Soedarto, Pedalangan, Banyumanik',
        lat: -7.05394,
        lng: 110.43058,
        market: 66,
        invest: 82,
        grid: 'ok',
        feederId: 'tembalang',
        ev: 230,
        capex: 1.6,
        payback: 4.6,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 2,
          landM2: 340
        },
        highlight: 'Lalu lintas kampus, biaya pasang rendah.'
      },
      {
        id: 'brigjen-sudiarto',
        name: 'Jl. Brigjen Sudiarto',
        district: 'Pedurungan',
        note: 'dekat Transmart, belum terlayani',
        address: 'Jl. Brigjen Sudiarto, Plamongan Sari, Pedurungan',
        lat: -7.017,
        lng: 110.487,
        market: 64,
        invest: 84,
        grid: 'ok',
        feederId: 'pedurungan',
        ev: 190,
        capex: 1.5,
        payback: 4.9,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 400
        },
        highlight: 'Wilayah belum terlayani, lahan masih murah.'
      },
      {
        id: 'woltermonginsidi',
        name: 'Jl. Woltermonginsidi',
        district: 'Pedurungan',
        note: 'perumahan padat Tlogosari',
        address: 'Jl. Woltermonginsidi, Tlogosari Wetan, Pedurungan',
        lat: -6.98452,
        lng: 110.47422,
        market: 72,
        invest: 74,
        grid: 'ok',
        feederId: 'tlogosari',
        ev: 270,
        capex: 1.6,
        payback: 5,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 320
        },
        highlight: 'Perumahan padat, permintaan menengah.'
      },
      {
        id: 'jend-sudirman',
        name: 'Jl. Jend. Sudirman Karang Ayu',
        district: 'Semarang Barat',
        note: 'arteri barat, permintaan tipis',
        address: 'Jl. Jend. Sudirman, Karang Ayu, Semarang Barat',
        lat: -6.983,
        lng: 110.39,
        market: 60,
        invest: 70,
        grid: 'ok',
        feederId: 'anjasmoro',
        ev: 130,
        capex: 1.1,
        payback: 7.8,
        plan: {
          dc: 1,
          ac: 2,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Arteri sibuk, pemilik EV sekitar masih sedikit.'
      },
      {
        id: 'kompol-soekanto',
        name: 'Jl. Kompol R. Soekanto',
        district: 'Tembalang',
        note: 'pinggiran timur, permintaan tipis',
        address: 'Jl. Kompol R. Soekanto, Mangunharjo, Tembalang',
        lat: -7.04769,
        lng: 110.46336,
        market: 56,
        invest: 63,
        grid: 'ok',
        feederId: 'tembalang',
        ev: 100,
        capex: 1,
        payback: 9.2,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 280
        },
        highlight: 'Pinggiran kota, permintaan EV masih tipis.'
      },
      {
        id: 'kantor-pln-uid-jateng',
        name: 'Kantor PLN UID Jateng & DIY',
        district: 'Gajahmungkur',
        note: 'lahan milik PLN, pusat kota',
        address: 'Jl. Teuku Umar No. 47, Karangrejo, Gajahmungkur',
        lat: -7.03044,
        lng: 110.41762,
        market: 81,
        invest: 76,
        grid: 'warn',
        feederId: 'candisari',
        ev: 410,
        capex: 2.3,
        payback: 3.9,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Lahan PLN siap pakai, dekat Simpang Lima.'
      },
      {
        id: 'kantor-pln-area-semarang',
        name: 'Kantor PLN Jl. Tanjung',
        district: 'Semarang Tengah',
        note: 'lahan milik PLN, kota lama',
        address: 'Jl. Tanjung, Sekayu, Semarang Tengah',
        lat: -6.97662,
        lng: 110.41616,
        market: 70,
        invest: 58,
        grid: 'warn',
        feederId: 'pandanaran',
        ev: 380,
        capex: 1.9,
        payback: 6.4,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Lahan PLN, tapi parkir sempit.'
      }
    ]
  },
  {
    id: 'yogyakarta',
    unit: 'UP3 Yogyakarta',
    province: 'diy',
    box: {
      north: -7.72,
      south: -7.83,
      west: 110.33,
      east: 110.475
    },
    center: [-7.775, 110.4025],
    evTotal: 1600,
    defaultSite: {
      lat: -7.75902,
      lng: 110.40299,
      label: 'Jl. Ring Road Utara, Condongcatur'
    },
    blobs: [
      {
        label: 'Condongcatur – Ring Road Utara',
        lat: -7.76,
        lng: 110.402,
        sxKm: 1.4,
        syKm: 1,
        a: 1
      },
      {
        label: 'Jl. Kaliurang – Pogung',
        lat: -7.758,
        lng: 110.38,
        sxKm: 1.2,
        syKm: 1.1,
        a: 0.92
      },
      {
        label: 'Seturan – Babarsari',
        lat: -7.772,
        lng: 110.413,
        sxKm: 1.1,
        syKm: 1.2,
        a: 0.85
      },
      {
        label: 'Sariharjo – Jl. Palagan',
        lat: -7.738,
        lng: 110.376,
        sxKm: 1.3,
        syKm: 1.6,
        a: 0.72
      },
      {
        label: 'Kotabaru – Terban',
        lat: -7.783,
        lng: 110.376,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.7
      },
      {
        label: 'Demangan – Ambarukmo',
        lat: -7.784,
        lng: 110.396,
        sxKm: 0.9,
        syKm: 0.8,
        a: 0.65
      },
      {
        label: 'Sinduadi – Jombor',
        lat: -7.75,
        lng: 110.362,
        sxKm: 1,
        syKm: 1.2,
        a: 0.55
      },
      {
        label: 'Minomartani',
        lat: -7.7356,
        lng: 110.4065,
        sxKm: 1.2,
        syKm: 1,
        a: 0.5
      },
      {
        label: 'Maguwoharjo',
        lat: -7.77,
        lng: 110.432,
        sxKm: 1.6,
        syKm: 1.4,
        a: 0.42
      },
      {
        label: 'Malioboro – Gondomanan',
        lat: -7.798,
        lng: 110.368,
        sxKm: 0.8,
        syKm: 1,
        a: 0.35
      },
      {
        label: 'Nogotirto – Jl. Godean',
        lat: -7.778,
        lng: 110.342,
        sxKm: 1.2,
        syKm: 1,
        a: 0.25
      },
      {
        label: 'Kotagede',
        lat: -7.822,
        lng: 110.4,
        sxKm: 1,
        syKm: 0.8,
        a: 0.22
      }
    ],
    areas: [
      ['Caturtunggal', -7.77941, 110.40508],
      ['Condongcatur', -7.75507, 110.39941],
      ['Maguwoharjo', -7.78102, 110.43205],
      ['Sinduadi', -7.75823, 110.37274],
      ['Sendangadi', -7.73474, 110.36569],
      ['Sariharjo', -7.731, 110.37895],
      ['Minomartani', -7.73561, 110.40648],
      ['Wedomartani', -7.72917, 110.43283],
      ['Purwomartani', -7.76159, 110.45638],
      ['Nogotirto', -7.77306, 110.33327],
      ['Banyuraden', -7.78898, 110.33576],
      ['Trihanggo', -7.76481, 110.34262],
      ['Ngestiharjo', -7.7927, 110.34427],
      ['Kotabaru', -7.78589, 110.37423],
      ['Terban', -7.77911, 110.3732],
      ['Demangan', -7.78487, 110.39003],
      ['Baciro', -7.79347, 110.38298],
      ['Sosromenduran', -7.79389, 110.3645],
      ['Prawirodirjan', -7.80085, 110.36646],
      ['Wirobrajan', -7.80262, 110.35045],
      ['Tegalrejo', -7.78768, 110.35266],
      ['Karangwaru', -7.77147, 110.36549],
      ['Kricak', -7.77396, 110.36025],
      ['Brontokusuman', -7.81737, 110.37119],
      ['Panembahan', -7.81384, 110.36604],
      ['Warungboto', -7.80981, 110.39311],
      ['Rejowinangun', -7.81583, 110.39943],
      ['Prenggan', -7.82381, 110.39925],
      ['Sorosutan', -7.82616, 110.38235],
      ['Baturetno', -7.81479, 110.41425],
      ['Banguntapan', -7.82875, 110.41094],
      ['Tegaltirto', -7.80832, 110.44274]
    ],
    pois: [
      {
        id: 'plaza-ambarrukmo',
        name: 'Plaza Ambarrukmo',
        kind: 'mal',
        lat: -7.78217,
        lng: 110.40134
      },
      {
        id: 'pakuwon-mall-jogja',
        name: 'Pakuwon Mall Jogja',
        kind: 'mal',
        lat: -7.75824,
        lng: 110.39948
      },
      {
        id: 'jogja-city-mall',
        name: 'Jogja City Mall',
        kind: 'mal',
        lat: -7.7534,
        lng: 110.36047
      },
      {
        id: 'galeria-mall',
        name: 'Galeria Mall',
        kind: 'mal',
        lat: -7.78233,
        lng: 110.37895
      },
      {
        id: 'malioboro-mall',
        name: 'Malioboro Mall',
        kind: 'mal',
        lat: -7.79334,
        lng: 110.36665
      },
      {
        id: 'lippo-plaza-jogja',
        name: 'Lippo Plaza Jogja',
        kind: 'mal',
        lat: -7.78403,
        lng: 110.39065
      },
      {
        id: 'transmart-maguwo',
        name: 'Transmart Maguwo',
        kind: 'mal',
        lat: -7.78254,
        lng: 110.42006
      },
      {
        id: 'ugm',
        name: 'Universitas Gadjah Mada',
        kind: 'kampus',
        lat: -7.7694,
        lng: 110.38042
      },
      {
        id: 'upn-veteran',
        name: 'UPN "Veteran" Yogyakarta',
        kind: 'kampus',
        lat: -7.76269,
        lng: 110.40952
      },
      {
        id: 'uajy-babarsari',
        name: 'Universitas Atma Jaya Yogyakarta',
        kind: 'kampus',
        lat: -7.78045,
        lng: 110.4134
      },
      {
        id: 'kepatihan',
        name: 'Kompleks Kepatihan (Pemda DIY)',
        kind: 'kantor',
        lat: -7.79493,
        lng: 110.36732
      },
      {
        id: 'hyatt-regency',
        name: 'Hyatt Regency Yogyakarta',
        kind: 'hotel',
        lat: -7.74096,
        lng: 110.37343
      },
      {
        id: 'hotel-tentrem',
        name: 'Hotel Tentrem',
        kind: 'hotel',
        lat: -7.7738,
        lng: 110.3686
      },
      {
        id: 'sheraton-mustika',
        name: 'Sheraton Mustika Yogyakarta',
        kind: 'hotel',
        lat: -7.77988,
        lng: 110.42841
      }
    ],
    substations: [
      {
        id: 'gi-kentungan',
        name: 'GI Kentungan',
        lat: -7.73864,
        lng: 110.39346
      },
      {
        id: 'gi-gejayan',
        name: 'GI Gejayan',
        lat: -7.7799,
        lng: 110.38798
      },
      {
        id: 'gi-wirobrajan',
        name: 'GI Wirobrajan',
        lat: -7.80183,
        lng: 110.35401
      }
    ],
    feeders: [
      {
        id: 'pogung',
        name: 'Pogung',
        substation: 'gi-kentungan',
        loadPct: 66,
        capacityMw: 7,
        route: [
          [-7.73885, 110.39383],
          [-7.73958, 110.39339],
          [-7.73918, 110.39252],
          [-7.73949, 110.39234],
          [-7.73863, 110.39082],
          [-7.7381, 110.38838],
          [-7.73869, 110.38794],
          [-7.7386, 110.38718],
          [-7.74009, 110.38675],
          [-7.73918, 110.38449],
          [-7.73803, 110.38514],
          [-7.73742, 110.38279],
          [-7.73797, 110.38254],
          [-7.73764, 110.38185],
          [-7.74109, 110.38017],
          [-7.74081, 110.37961],
          [-7.74136, 110.37909],
          [-7.74015, 110.37706],
          [-7.7424, 110.37581],
          [-7.74183, 110.37477],
          [-7.74325, 110.37427],
          [-7.74316, 110.37367],
          [-7.74272, 110.37374],
          [-7.74267, 110.37347],
          [-7.74272, 110.37374],
          [-7.74389, 110.3736],
          [-7.74729, 110.37209],
          [-7.74744, 110.37269],
          [-7.75176, 110.37098],
          [-7.75217, 110.37278],
          [-7.7516, 110.37283],
          [-7.7521, 110.37549],
          [-7.7534, 110.37532],
          [-7.75526, 110.37595],
          [-7.75745, 110.37544],
          [-7.75769, 110.37619],
          [-7.75832, 110.37603],
          [-7.75858, 110.37686],
          [-7.75898, 110.37662],
          [-7.75924, 110.37745]
        ]
      },
      {
        id: 'condongcatur',
        name: 'Condongcatur',
        substation: 'gi-kentungan',
        loadPct: 77,
        capacityMw: 7.4,
        route: [
          [-7.73885, 110.39383],
          [-7.73958, 110.39339],
          [-7.74039, 110.39531],
          [-7.74161, 110.39503],
          [-7.74217, 110.39599],
          [-7.74402, 110.39554],
          [-7.74422, 110.39626],
          [-7.7474, 110.39572],
          [-7.74773, 110.39609],
          [-7.75031, 110.39576],
          [-7.75329, 110.39503],
          [-7.75338, 110.39528],
          [-7.7544, 110.39502],
          [-7.75471, 110.39556],
          [-7.75759, 110.3948],
          [-7.7579, 110.39579],
          [-7.75929, 110.39538],
          [-7.75992, 110.39623],
          [-7.76198, 110.39563],
          [-7.76224, 110.39935],
          [-7.76039, 110.40016],
          [-7.76105, 110.4025],
          [-7.75902, 110.40299],
          [-7.75952, 110.403],
          [-7.76016, 110.40444],
          [-7.76088, 110.40426],
          [-7.76151, 110.4061],
          [-7.76217, 110.40591],
          [-7.76232, 110.40648],
          [-7.76328, 110.40623],
          [-7.76419, 110.41098],
          [-7.766, 110.41061]
        ]
      },
      {
        id: 'jombor',
        name: 'Jombor',
        substation: 'gi-kentungan',
        loadPct: 58,
        capacityMw: 6.8,
        route: [
          [-7.73885, 110.39383],
          [-7.73958, 110.39339],
          [-7.73918, 110.39252],
          [-7.73949, 110.39234],
          [-7.73863, 110.39082],
          [-7.7382, 110.38914],
          [-7.7381, 110.38838],
          [-7.73869, 110.38794],
          [-7.7386, 110.38718],
          [-7.74127, 110.38635],
          [-7.74105, 110.38571],
          [-7.74268, 110.38494],
          [-7.74739, 110.38403],
          [-7.74724, 110.38346],
          [-7.75189, 110.38209],
          [-7.7516, 110.37915],
          [-7.75212, 110.37897],
          [-7.75192, 110.37656],
          [-7.7515, 110.3759],
          [-7.75192, 110.37542],
          [-7.75083, 110.37137],
          [-7.7516, 110.37104],
          [-7.75141, 110.37032],
          [-7.75224, 110.37001],
          [-7.75191, 110.36888],
          [-7.75254, 110.36854],
          [-7.75159, 110.3652],
          [-7.75042, 110.36538],
          [-7.74956, 110.36265],
          [-7.7542, 110.3621],
          [-7.754, 110.35836],
          [-7.7546, 110.35821],
          [-7.75422, 110.35589],
          [-7.75367, 110.35594],
          [-7.75407, 110.35539],
          [-7.75327, 110.3548]
        ]
      },
      {
        id: 'kotabaru',
        name: 'Kotabaru',
        substation: 'gi-gejayan',
        loadPct: 86,
        capacityMw: 6.4,
        route: [
          [-7.77966, 110.38803],
          [-7.77971, 110.3883],
          [-7.78137, 110.388],
          [-7.78087, 110.38536],
          [-7.78121, 110.38516],
          [-7.78102, 110.38379],
          [-7.78145, 110.38356],
          [-7.78123, 110.38181],
          [-7.78197, 110.38168],
          [-7.78159, 110.38076],
          [-7.78185, 110.37935],
          [-7.7831, 110.37906],
          [-7.78303, 110.3673],
          [-7.78889, 110.3662],
          [-7.792, 110.36601]
        ]
      },
      {
        id: 'maguwoharjo',
        name: 'Maguwoharjo',
        substation: 'gi-gejayan',
        loadPct: 47,
        capacityMw: 7.6,
        route: [
          [-7.77966, 110.38803],
          [-7.77971, 110.3883],
          [-7.78023, 110.38821],
          [-7.78091, 110.39235],
          [-7.78309, 110.39225],
          [-7.78318, 110.41118],
          [-7.78036, 110.41187],
          [-7.78061, 110.41299],
          [-7.78105, 110.41289],
          [-7.78122, 110.41352],
          [-7.78165, 110.41342],
          [-7.78185, 110.41424],
          [-7.78328, 110.41395],
          [-7.78344, 110.42439],
          [-7.78437, 110.42435],
          [-7.78481, 110.42355],
          [-7.78487, 110.4245],
          [-7.78446, 110.42566],
          [-7.78479, 110.42701],
          [-7.78348, 110.4281],
          [-7.78339, 110.43]
        ]
      },
      {
        id: 'banguntapan',
        name: 'Banguntapan',
        substation: 'gi-gejayan',
        loadPct: 52,
        capacityMw: 7.2,
        route: [
          [-7.77966, 110.38803],
          [-7.77971, 110.3883],
          [-7.78137, 110.388],
          [-7.78087, 110.38531],
          [-7.78121, 110.38516],
          [-7.78102, 110.38379],
          [-7.78195, 110.38337],
          [-7.78186, 110.38247],
          [-7.78447, 110.38217],
          [-7.78447, 110.38119],
          [-7.78613, 110.38069],
          [-7.78604, 110.37994],
          [-7.78725, 110.37923],
          [-7.78708, 110.37864],
          [-7.79228, 110.37792],
          [-7.79226, 110.37978],
          [-7.79272, 110.37992],
          [-7.79279, 110.38054],
          [-7.79345, 110.38057],
          [-7.79365, 110.38201],
          [-7.79326, 110.38209],
          [-7.79453, 110.38878],
          [-7.79615, 110.39159],
          [-7.79681, 110.39432],
          [-7.79557, 110.39578],
          [-7.79543, 110.39653],
          [-7.79679, 110.40565],
          [-7.79742, 110.40561],
          [-7.79762, 110.40666],
          [-7.79823, 110.4066],
          [-7.79856, 110.40753]
        ]
      },
      {
        id: 'godean',
        name: 'Godean',
        substation: 'gi-wirobrajan',
        loadPct: 44,
        capacityMw: 6.2,
        route: [
          [-7.80194, 110.35426],
          [-7.80106, 110.35459],
          [-7.80106, 110.35382],
          [-7.79954, 110.35394],
          [-7.79947, 110.35324],
          [-7.79754, 110.35355],
          [-7.79739, 110.3526],
          [-7.79698, 110.35268],
          [-7.79687, 110.35171],
          [-7.79064, 110.35262],
          [-7.79052, 110.35203],
          [-7.78947, 110.35158],
          [-7.78936, 110.3511],
          [-7.78818, 110.35131],
          [-7.78622, 110.35081],
          [-7.78588, 110.35117],
          [-7.78449, 110.35112],
          [-7.7841, 110.34945],
          [-7.7812, 110.35012],
          [-7.78109, 110.3497]
        ]
      }
    ],
    roads: [
      {
        name: 'Jl. Kaliurang',
        kmh: 26,
        path: [
          [-7.76593, 110.37852],
          [-7.75537, 110.38302],
          [-7.72042, 110.40338]
        ]
      },
      {
        name: 'Jl. Ring Road Utara',
        kmh: 34,
        path: [
          [-7.75037, 110.36585],
          [-7.75135, 110.37206],
          [-7.75862, 110.39461],
          [-7.75827, 110.39663],
          [-7.7619, 110.41285],
          [-7.78237, 110.42991],
          [-7.78314, 110.42984]
        ]
      },
      {
        name: 'Jl. Magelang',
        kmh: 30,
        path: [
          [-7.77829, 110.36105],
          [-7.74917, 110.36205],
          [-7.72961, 110.36347],
          [-7.72183, 110.36139]
        ]
      },
      {
        name: 'Jl. Laksda Adisucipto – Jl. Jogja–Solo',
        kmh: 28,
        path: [
          [-7.78305, 110.38814],
          [-7.78348, 110.44694],
          [-7.77314, 110.46612],
          [-7.77106, 110.46818]
        ]
      },
      {
        name: 'Jl. Wonosari',
        kmh: 32,
        path: [
          [-7.81069, 110.40214],
          [-7.81108, 110.40789],
          [-7.81803, 110.4161],
          [-7.82237, 110.42428],
          [-7.82691, 110.43453],
          [-7.82787, 110.44247]
        ]
      },
      {
        name: 'Jl. Ring Road Barat',
        kmh: 34,
        path: [
          [-7.74842, 110.36073],
          [-7.74904, 110.36245],
          [-7.74946, 110.3622],
          [-7.74806, 110.35923],
          [-7.74388, 110.34558],
          [-7.74456, 110.34407],
          [-7.74853, 110.34146],
          [-7.77769, 110.33157],
          [-7.79878, 110.33]
        ]
      },
      {
        name: 'Jl. Palagan Tentara Pelajar',
        kmh: 28,
        path: [
          [-7.74469, 110.37372],
          [-7.7205, 110.38291]
        ]
      }
    ],
    unserved: {
      outline: [
        [-7.8, 110.412],
        [-7.799, 110.43],
        [-7.8, 110.45],
        [-7.806, 110.47],
        [-7.818, 110.472],
        [-7.829, 110.46],
        [-7.829, 110.43],
        [-7.829, 110.405],
        [-7.822, 110.4],
        [-7.81, 110.405]
      ],
      labelAt: [-7.815, 110.435]
    },
    candidates: [
      {
        id: 'ringroad-condongcatur',
        name: 'Ring Road Utara Condongcatur',
        district: 'Depok',
        note: 'simpul ring road, dekat mal',
        address: 'Jl. Ring Road Utara, Condongcatur, Depok',
        lat: -7.75902,
        lng: 110.40299,
        market: 92,
        invest: 79,
        grid: 'warn',
        feederId: 'condongcatur',
        ev: 385,
        capex: 2.7,
        payback: 3.1,
        plan: {
          dc: 4,
          ac: 1,
          motorBoxes: 1,
          landM2: 420
        },
        highlight: 'Simpul Ring Road Utara, dekat Pakuwon Mall.'
      },
      {
        id: 'kaliurang-km5',
        name: 'Jl. Kaliurang Km 5',
        district: 'Depok',
        note: 'koridor kampus, lahan mahal',
        address: 'Jl. Kaliurang Km 5, Caturtunggal, Depok',
        lat: -7.75678,
        lng: 110.38234,
        market: 90,
        invest: 70,
        grid: 'warn',
        feederId: 'pogung',
        ev: 360,
        capex: 2.4,
        payback: 4.2,
        plan: {
          dc: 3,
          ac: 2,
          motorBoxes: 1,
          landM2: 380
        },
        highlight: 'Koridor kampus UGM, lahan sempit dan mahal.'
      },
      {
        id: 'seturan-raya',
        name: 'Jl. Seturan Raya',
        district: 'Depok',
        note: 'kos eksklusif, kuliner malam',
        address: 'Jl. Seturan Raya, Condongcatur, Depok',
        lat: -7.76599,
        lng: 110.41061,
        market: 86,
        invest: 82,
        grid: 'warn',
        feederId: 'condongcatur',
        ev: 330,
        capex: 2.1,
        payback: 3,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 360
        },
        highlight: 'Kawasan kos eksklusif dan kuliner, ramai malam.'
      },
      {
        id: 'adisucipto-ambarukmo',
        name: 'Jl. Laksda Adisucipto Ambarukmo',
        district: 'Depok',
        note: 'mal besar, sewa mahal',
        address: 'Jl. Laksda Adisucipto, Ambarukmo, Caturtunggal, Depok',
        lat: -7.78316,
        lng: 110.39746,
        market: 88,
        invest: 63,
        grid: 'ok',
        feederId: 'maguwoharjo',
        ev: 345,
        capex: 2.4,
        payback: 5.4,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 340
        },
        highlight: 'Depan Plaza Ambarrukmo, sewa lahan tinggi.'
      },
      {
        id: 'sudirman-terban',
        name: 'Jl. Jenderal Sudirman',
        district: 'Gondokusuman',
        note: 'pusat kota, feeder penuh',
        address: 'Jl. Jenderal Sudirman, Terban, Gondokusuman',
        lat: -7.78299,
        lng: 110.377,
        market: 84,
        invest: 50,
        grid: 'critical',
        feederId: 'kotabaru',
        ev: 300,
        capex: 2,
        payback: 7.2,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Pusat kota, feeder Kotabaru sudah 86%.'
      },
      {
        id: 'palagan-sariharjo',
        name: 'Jl. Palagan Tentara Pelajar',
        district: 'Ngaglik',
        note: 'perumahan elite, lahan luas',
        address: 'Jl. Palagan Tentara Pelajar, Sariharjo, Ngaglik',
        lat: -7.74272,
        lng: 110.37445,
        market: 78,
        invest: 84,
        grid: 'warn',
        feederId: 'pogung',
        ev: 250,
        capex: 2,
        payback: 3.4,
        plan: {
          dc: 3,
          ac: 1,
          motorBoxes: 1,
          landM2: 400
        },
        highlight: 'Perumahan menengah atas, lahan masih luas.'
      },
      {
        id: 'magelang-sinduadi',
        name: 'Jl. Magelang Sinduadi',
        district: 'Mlati',
        note: 'gerbang utara, dekat JCM',
        address: 'Jl. Magelang, Sinduadi, Mlati',
        lat: -7.75356,
        lng: 110.36213,
        market: 74,
        invest: 76,
        grid: 'ok',
        feederId: 'jombor',
        ev: 215,
        capex: 1.7,
        payback: 4.4,
        plan: {
          dc: 2,
          ac: 2,
          motorBoxes: 1,
          landM2: 280
        },
        highlight: 'Gerbang utara kota, dekat Jogja City Mall.'
      },
      {
        id: 'solo-maguwoharjo',
        name: 'Jl. Jogja–Solo Maguwoharjo',
        district: 'Depok',
        note: 'dekat bandara, lahan murah',
        address: 'Jl. Jogja–Solo, Maguwoharjo, Depok',
        lat: -7.78343,
        lng: 110.43011,
        market: 66,
        invest: 80,
        grid: 'ok',
        feederId: 'maguwoharjo',
        ev: 165,
        capex: 1.5,
        payback: 4.9,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 300
        },
        highlight: 'Dekat Bandara Adisutjipto, lahan masih murah.'
      },
      {
        id: 'janti-banguntapan',
        name: 'Jl. Janti Banguntapan',
        district: 'Banguntapan',
        note: 'celah layanan tenggara',
        address: 'Jl. Janti, Banguntapan, Banguntapan',
        lat: -7.79856,
        lng: 110.40753,
        market: 58,
        invest: 61,
        grid: 'ok',
        feederId: 'banguntapan',
        ev: 100,
        capex: 1.4,
        payback: 8.4,
        plan: {
          dc: 2,
          ac: 1,
          motorBoxes: 1,
          landM2: 260
        },
        highlight: 'Celah layanan tenggara, dekat Jogja Expo Center.'
      },
      {
        id: 'godean-ngestiharjo',
        name: 'Jl. Godean Ngestiharjo',
        district: 'Kasihan',
        note: 'koridor barat, permintaan tipis',
        address: 'Jl. Godean, Ngestiharjo, Kasihan',
        lat: -7.7811,
        lng: 110.34972,
        market: 56,
        invest: 59,
        grid: 'ok',
        feederId: 'godean',
        ev: 80,
        capex: 1,
        payback: 9.3,
        plan: {
          dc: 1,
          ac: 2,
          motorBoxes: 1,
          landM2: 180
        },
        highlight: 'Koridor barat, permintaan EV masih tipis.'
      },
      {
        id: 'spklu-toll-uty',
        name: 'SPKLU Toll UTY',
        district: 'Eksisting',
        note: 'antre 24% waktu',
        address: 'Jl. Ring Road Utara, Sendangadi, Mlati',
        lat: -7.74691,
        lng: 110.35511,
        market: 70,
        invest: 72,
        grid: 'ok',
        feederId: 'jombor',
        ev: 190,
        capex: 0.8,
        payback: 3.9,
        plan: {
          dc: 1,
          ac: 1,
          motorBoxes: 1,
          landM2: 60
        },
        highlight: 'SPKLU ramai di Ring Road Utara, perlu tambah DC.',
        existing: true
      }
    ]
  }
];
