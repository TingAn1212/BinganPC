/* Generated from New Pricing by export_catalog.py. Prices are in SGD cents. */
const BUILD_CATALOG = {
  "builds": {
    "biscuit": [
      {
        "name": "Lite",
        "gpu": "RTX 2070 Super 8GB",
        "cpu": "Ryzen 5 3600",
        "ram": "16GB DDR4",
        "storage": "1TB NVMe",
        "price": 94900
      },
      {
        "name": "Premium",
        "gpu": "RTX 3070",
        "cpu": "Ryzen 5 5600",
        "ram": "16GB DDR4",
        "storage": "1TB NVMe",
        "price": 109900
      },
      {
        "name": "Max",
        "gpu": "RTX 3080",
        "cpu": "Ryzen 7 5800X",
        "ram": "16GB DDR4",
        "storage": "1TB NVMe",
        "price": 139900
      }
    ],
    "eclair": [
      {
        "name": "Lite",
        "gpu": "RTX 5060 Ti 8GB",
        "cpu": "Ryzen 5 7500F",
        "ram": "16GB DDR5",
        "storage": "1TB NVMe",
        "price": 209900
      },
      {
        "name": "Premium",
        "gpu": "RTX 4070 12GB",
        "cpu": "Ryzen 5 7500F",
        "ram": "16GB DDR5",
        "storage": "1TB NVMe",
        "price": 199900
      }
    ],
    "macaroon": [
      {
        "name": "Lite",
        "gpu": "RTX 5070 12GB",
        "cpu": "Ryzen 7 7800X3D",
        "ram": "32GB DDR5",
        "storage": "1TB NVMe",
        "price": 299900,
        "ramDowngrade": -30000
      },
      {
        "name": "Premium",
        "gpu": "RTX 5070 Ti 16GB",
        "cpu": "Ryzen 7 7800X3D",
        "ram": "32GB DDR5",
        "storage": "1TB NVMe",
        "price": 369900,
        "ramDowngrade": -30000
      },
      {
        "name": "Max",
        "gpu": "RTX 5080 16GB",
        "cpu": "Ryzen 7 7800X3D",
        "ram": "32GB DDR5",
        "storage": "1TB NVMe",
        "price": 479900,
        "ramDowngrade": -30000
      }
    ]
  },
  "monitors": [
    {
      "id": "1440p-180hz",
      "label": "1440p (2K) 180Hz monitor",
      "price": 16000
    },
    {
      "id": "1440p-oled-240hz",
      "label": "1440p (2K) OLED 240Hz monitor",
      "price": 50000
    }
  ],
  "standardCases": {
    "eclair": "DarkFlash DS900M",
    "macaroon": "DarkFlash DS900M"
  },
  "biscuit": {
    "cases": [
      "Aqua Uno",
      "DarkFlash DS900M",
      "DarkFlash DS900M"
    ],
    "caseDeltas": [
      1000,
      -500,
      -500
    ],
    "storage": -4000,
    "rgb": 3000,
    "aio": 5000,
    "warranty": [
      8000,
      15000
    ],
    "diagnostics": 5000
  },
  "ddr5Upgrades": {
    "storage": 20000,
    "ram": 30000
  }
};

if (window.location.pathname.startsWith("/zh/")) {
  const zhLabels = {
    "1440p-180hz": "1440p（俗称 2K）180Hz 显示器",
    "1440p-oled-240hz": "1440p（俗称 2K）OLED 240Hz 显示器",
  };
  for (const monitor of BUILD_CATALOG.monitors) {
    if (zhLabels[monitor.id]) monitor.label = zhLabels[monitor.id];
  }
}
