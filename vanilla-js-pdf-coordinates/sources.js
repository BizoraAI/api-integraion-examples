/**
 * Mock API/MCP sources for the bundled IRS Notice 2002-74 (no API key needed).
 * Rectangles were extracted from this exact PDF, one rectangle per printed line.
 * All three sources include coordinates: two passages and the rates table on page 1.
 * Replace this array with API sources and keep the complete node_id for citation lookup.
 */
export const MOCK_SOURCES = [
  {
    "node_id": "uuid-1234",
    "title": "Notice 2002-74 - October interest rate",
    "text": "The rate of interest on 30-year Treasury Securities for October 2002 is 4.93 percent. Pursuant to Notice 2002-26, 2002-15 I.R.B. 743, the Service has determined this rate as the monthly average of the daily determination of yield on the 30-yearTreasury bond maturing in February 2031.",
    "s3_file_path": "./n-02-74.pdf",
    "metadata": {
      "file_path": "n-02-74.pdf",
      "page_label": "1"
    },
    "coordinate_format": "display-top-left-points",
    "coordinates": [
      {
        "page_number": 1,
        "page_width": 612.0,
        "page_height": 792.0,
        "rotation": 0,
        "rectangles": [
          [
            108.0000991821289,
            396.6752014160156,
            523.9177856445312,
            408.9288635253906
          ],
          [
            71.99996948242188,
            409.6348876953125,
            522.7901000976562,
            421.8885498046875
          ],
          [
            71.99996948242188,
            422.5945739746094,
            522.5018920898438,
            434.8482360839844
          ],
          [
            71.99996948242188,
            435.55426025390625,
            155.7136688232422,
            447.80792236328125
          ]
        ]
      }
    ]
  },
  {
    "node_id": "uuid-5678",
    "title": "Notice 2002-74 - Permissible range",
    "text": "Section 405 of the Job Creation and Worker Assistance Act of 2002 amended § 412(l)(7)(C) of the Code to provide that for plan years beginning in 2002 and 2003 the permissible range is extended to 120 percent.",
    "s3_file_path": "./n-02-74.pdf",
    "metadata": {
      "file_path": "n-02-74.pdf",
      "page_label": "1"
    },
    "coordinate_format": "display-top-left-points",
    "coordinates": [
      {
        "page_number": 1,
        "page_width": 612.0,
        "page_height": 792.0,
        "rotation": 0,
        "rectangles": [
          [
            108.0000991821289,
            461.4735107421875,
            558.1904296875,
            473.7271728515625
          ],
          [
            71.99996948242188,
            474.4331970214844,
            532.6763916015625,
            486.6868591308594
          ],
          [
            71.99996948242188,
            487.39288330078125,
            196.8107147216797,
            499.64654541015625
          ]
        ]
      }
    ]
  },
  {
    "node_id": "uuid-9012",
    "title": "Notice 2002-74 - November rates table",
    "text": "For November 2002, the weighted average is 5.58; the permissible ranges are 5.02 to 6.14 and 5.02 to 6.70.",
    "s3_file_path": "./n-02-74.pdf",
    "metadata": {
      "file_path": "n-02-74.pdf",
      "page_label": "1"
    },
    "coordinate_format": "display-top-left-points",
    "coordinates": [
      {
        "page_number": 1,
        "page_width": 612,
        "page_height": 792,
        "rotation": 0,
        "rectangles": [
          [
            324.0162353515625,
            526.2719116210938,
            399.05889892578125,
            538.5255737304688
          ],
          [
            432.0087890625,
            526.2719116210938,
            500.50848388671875,
            538.5255737304688
          ],
          [
            216.05433654785156,
            539.2315063476562,
            291.0838928222656,
            551.4851684570312
          ],
          [
            324.0337829589844,
            539.2315063476562,
            399.0677490234375,
            551.4851684570312
          ],
          [
            432.01763916015625,
            539.2315063476562,
            501.1114501953125,
            551.4851684570312
          ],
          [
            72.0,
            552.1912231445312,
            193.14340209960938,
            564.4448852539062
          ],
          [
            216.06854248046875,
            552.1912231445312,
            293.7574768066406,
            564.4448852539062
          ],
          [
            324.1270751953125,
            552.1912231445312,
            417.75457763671875,
            564.4448852539062
          ],
          [
            432.15924072265625,
            552.1912231445312,
            489.0389404296875,
            564.4448852539062
          ],
          [
            72.0,
            578.1104736328125,
            134.9582061767578,
            590.3641357421875
          ],
          [
            144.0924530029297,
            578.1104736328125,
            205.2894287109375,
            590.3641357421875
          ],
          [
            216.10362243652344,
            578.1104736328125,
            274.2481384277344,
            590.3641357421875
          ],
          [
            324.1170959472656,
            578.1104736328125,
            402.2113037109375,
            590.3641357421875
          ],
          [
            432.0977783203125,
            578.1104736328125,
            496.3275451660156,
            590.3641357421875
          ]
        ]
      }
    ]
  }
];
