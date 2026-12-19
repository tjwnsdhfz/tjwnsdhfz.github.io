const detections = [
  {
    "id": "001",
    "state": "excluded",
    "label": "glass window",
    "box": [
      9.458,
      3.732,
      1198.223,
      1273.965
    ]
  },
  {
    "id": "002",
    "state": "unknown",
    "label": "glass window entrance door",
    "box": [
      1104.144,
      2.469,
      1198.902,
      1269.593
    ]
  },
  {
    "id": "003",
    "state": "excluded",
    "label": "entrance door",
    "box": [
      550.44,
      3.553,
      924.763,
      1271.831
    ]
  },
  {
    "id": "004",
    "state": "approved",
    "label": "glass window entrance door",
    "box": [
      552.172,
      2.447,
      647.251,
      1270.554
    ]
  },
  {
    "id": "005",
    "state": "approved",
    "label": "glass window entrance door",
    "box": [
      826.426,
      3.273,
      925.475,
      1262.889
    ]
  },
  {
    "id": "006",
    "state": "approved",
    "label": "glass window",
    "box": [
      285.296,
      4.666,
      372.272,
      1265.917
    ]
  },
  {
    "id": "007",
    "state": "unknown",
    "label": "window",
    "box": [
      17.69,
      2.938,
      99.293,
      1273.901
    ]
  },
  {
    "id": "008",
    "state": "unknown",
    "label": "window",
    "box": [
      287.377,
      3.258,
      369.286,
      384.26
    ]
  },
  {
    "id": "009",
    "state": "unknown",
    "label": "window",
    "box": [
      830.297,
      1.836,
      923.459,
      373.012
    ]
  },
  {
    "id": "010",
    "state": "unknown",
    "label": "window",
    "box": [
      558.516,
      2.275,
      645.703,
      376.39
    ]
  },
  {
    "id": "011",
    "state": "unknown",
    "label": "window",
    "box": [
      1113.246,
      1.854,
      1197.046,
      355.401
    ]
  }
];
const assumptions = {
  "roof_area_m2": 45000,
  "pedestrian_paving_m2": 35000,
  "roof_coefficient": 0.9,
  "paving_coefficient": 0.65,
  "treatment_yield": 0.9,
  "capacity_m3": 6000,
  "reserve_m3": 500,
  "daily_other_m3": 5,
  "stages_days_litres_per_person": [
    [
      20,
      32.5
    ],
    [
      25,
      27.5
    ],
    [
      25,
      22.5
    ],
    [
      25,
      15
    ],
    [
      5,
      10
    ]
  ]
};

export {assumptions,detections};
