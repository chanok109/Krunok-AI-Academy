import React from 'react';

const ROBOT_ART = ["................", ".......YY.......", ".......LL.......", "...LLWWWWWWLL...", "..LWWWWWWWWWWL..", "..LWNNNNNNNNWL..", "..LWNCCNNCCNWL..", "..LWNCCNNCCNWL..", "..LWNNNNNNNNWL..", "..LWNNNCCNNNWL..", "..LWWWWWWWWWWL..", "...LLWWWWWWLL...", ".....WWNNWW.....", ".....WWYYWW.....", ".....WWWWWW.....", "................"];
const ROBOT_PAL = {
  ".": [11, 16, 38],
  W: [244, 246, 251],
  L: [155, 135, 245],
  N: [22, 19, 54],
  C: [0, 229, 255],
  Y: [255, 214, 109]
};
function robotImage() {
  const img = {
    width: 16,
    height: 16,
    data: new Uint8ClampedArray(16 * 16 * 4)
  };
  ROBOT_ART.forEach((row, y) => [...row].forEach((ch, x) => {
    const [r, g, b] = ROBOT_PAL[ch];
    const o = (y * 16 + x) * 4;
    img.data[o] = r;
    img.data[o + 1] = g;
    img.data[o + 2] = b;
    img.data[o + 3] = 255;
  }));
  return img;
}
const SAMPLES = [{
  id: "robot",
  label: "AIra พิกเซลอาร์ต 16×16",
  credit: "สร้างในหน้าเว็บนี้"
}, {
  id: "cat",
  label: "แมว",
  url: "samples/cat.jpg",
  credit: "ภาพแมว Chelsea · CC0 โดย Stefan van der Walt (scikit-image)"
}, {
  id: "coffee",
  label: "กาแฟ",
  url: "samples/coffee.jpg",
  credit: "ภาพกาแฟ · CC0 โดย Rachel Michetti (scikit-image)"
}, {
  id: "horse",
  label: "เงาม้า",
  url: "samples/horse.jpg",
  credit: "ภาพเงาม้า · CC0 โดย Andreas Preuss (scikit-image)"
}, {
  id: "rocket",
  label: "จรวด",
  url: "samples/rocket.jpg",
  credit: "จรวด Falcon 9 · สาธารณสมบัติโดย SpaceX (scikit-image)"
}];


const DEFAULT_PARAMS = {
  cx: 0,
  cy: 0,
  cw: 100,
  ch: 100,
  scale: 100,
  flipH: false,
  flipV: false,
  gray: false,
  beta: 0,
  blur: 1
};

const PY_KW = new Set(["import", "from", "as", "def", "return", "if", "else", "elif", "for", "in", "while", "and", "or", "not", "with", "True", "False", "None", "is", "lambda", "try", "except"]);
const PY_BUILTIN = new Set(["print", "len", "range", "int", "float", "str", "type", "list", "round", "max", "min"]);


const RECORDED = {
  cat: [{
    class: "cat",
    score: 0.929,
    bbox: [1, 2, 406, 296]
  }],
  coffee: [{
    class: "cup",
    score: 0.964,
    bbox: [174, 21, 239, 219]
  }],
  horse: [{
    class: "horse",
    score: 0.946,
    bbox: [20, 8, 372, 308]
  }],
  rocket: [{
    class: "boat",
    score: 0.294,
    bbox: [94, 95, 128, 303]
  }, {
    class: "boat",
    score: 0.223,
    bbox: [343, 111, 107, 290]
  }]
};
const U2_OBJECTIVES = ["อธิบายความหมายและหลักการทำงานของคอมพิวเตอร์วิทัศน์ และจำแนกงาน Classification, Object Detection และ Face Detection ได้", "อธิบายองค์ประกอบของภาพดิจิทัล ได้แก่ พิกเซล ความละเอียด ระบบสี RGB ระดับเทา และเมทริกซ์ภาพ", "เขียนโปรแกรม Python ด้วย OpenCV เพื่ออ่าน ปรับขนาด แปลงสี กลับภาพ และบันทึกภาพได้", "ประมวลผลภาพ และอธิบายผลการตรวจจับวัตถุจาก Bounding Box และ Confidence Score พร้อมข้อจำกัด"];
const U2_REFS = [{
  tag: "OpenCV · ทางการ",
  title: "OpenCV: Image file reading and writing (cv2.imread, cv2.imwrite)",
  url: "https://docs.opencv.org/4.x/d4/da8/group__imgcodecs.html"
}, {
  tag: "OpenCV · ทางการ",
  title: "OpenCV: Geometric Image Transformations (cv2.resize)",
  url: "https://docs.opencv.org/4.x/da/d54/group__imgproc__transform.html"
}, {
  tag: "OpenCV · ทางการ",
  title: "OpenCV: Color conversions (สูตร RGB → GRAY)",
  url: "https://docs.opencv.org/4.x/de/d25/imgproc_color_conversions.html"
}, {
  tag: "OpenCV · ทางการ",
  title: "OpenCV: Operations on arrays (cv2.flip)",
  url: "https://docs.opencv.org/4.x/d2/de8/group__core__array.html"
}, {
  tag: "OpenCV · ทางการ",
  title: "OpenCV: Image Filtering (cv2.blur)",
  url: "https://docs.opencv.org/4.x/d4/d86/group__imgproc__filter.html"
}, {
  tag: "NumPy · ทางการ",
  title: "NumPy: Indexing on ndarrays",
  url: "https://numpy.org/doc/stable/user/basics.indexing.html"
}, {
  tag: "โมเดลตรวจจับ",
  title: "TensorFlow.js Models: COCO-SSD (Apache License 2.0)",
  url: "https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd"
}, {
  tag: "ชุดข้อมูล",
  title: "COCO: Common Objects in Context",
  url: "https://cocodataset.org/"
}, {
  tag: "ภาพตัวอย่าง",
  title: "scikit-image: skimage.data (ภาพ CC0 และสาธารณสมบัติ)",
  url: "https://scikit-image.org/docs/stable/api/skimage.data.html"
}];
const U2_QUIZ = [{
  id: "q1",
  lesson: "u2-l1",
  level: "ความรู้ความเข้าใจ",
  q: "ข้อใดอธิบายคอมพิวเตอร์วิทัศน์ (Computer Vision) ได้ถูกต้องที่สุด",
  options: [{
    id: "a",
    text: "การทำให้จอแสดงภาพคมชัดและสีสดขึ้น"
  }, {
    id: "b",
    text: "การทำให้คอมพิวเตอร์เข้าใจความหมายจากภาพ"
  }, {
    id: "c",
    text: "การเพิ่มความละเอียดของเลนส์กล้องถ่ายรูป"
  }, {
    id: "d",
    text: "การตกแต่งภาพถ่ายให้สวยงามด้วยโปรแกรม"
  }]
}, {
  id: "q2",
  lesson: "u2-l1",
  level: "การประยุกต์ใช้",
  q: "แอปวิดีโอคอลเบลอฉากหลัง โดยต้องรู้ว่าพิกเซลใดเป็นตัวคนตามรูปร่างจริง เป็นงานหลักแบบใดของคอมพิวเตอร์วิทัศน์",
  options: [{
    id: "a",
    text: "จำแนกภาพ (Classification)"
  }, {
    id: "b",
    text: "ตรวจจับวัตถุ (Detection)"
  }, {
    id: "c",
    text: "แบ่งส่วนภาพ (Segmentation)"
  }, {
    id: "d",
    text: "ติดตามวัตถุ (Tracking)"
  }]
}, {
  id: "q3",
  lesson: "u2-l2",
  level: "การประยุกต์ใช้",
  q: "ใน OpenCV พิกเซลหนึ่งมีค่า [0, 255, 255] ซึ่งเรียงแบบ B, G, R พิกเซลนี้จะแสดงเป็นสีใด",
  options: [{
    id: "a",
    text: "ฟ้า (Cyan)"
  }, {
    id: "b",
    text: "เหลือง (Yellow)"
  }, {
    id: "c",
    text: "ม่วงแดง (Magenta)"
  }, {
    id: "d",
    text: "ขาว (White)"
  }]
}, {
  id: "q4",
  lesson: "u2-l2",
  level: "การวิเคราะห์",
  q: "ภาพสี cat.jpg กว้าง 640 พิกเซล สูง 480 พิกเซล โค้ดนี้จะแสดงผลอะไร",
  code: 'img = cv2.imread("cat.jpg")\nprint(img.shape)',
  options: [{
    id: "a",
    text: "(480, 640, 3)"
  }, {
    id: "b",
    text: "(640, 480, 3)"
  }, {
    id: "c",
    text: "(640, 480)"
  }, {
    id: "d",
    text: "(3, 640, 480)"
  }]
}, {
  id: "q5",
  lesson: "u2-l2",
  level: "การวิเคราะห์",
  q: "พิกเซลมีค่า B = 50, G = 100, R = 200 เมื่อแปลงเป็นภาพเทาด้วยสูตร เทา = 0.114 × B + 0.587 × G + 0.299 × R จะได้ค่าประมาณเท่าใด",
  options: [{
    id: "a",
    text: "117"
  }, {
    id: "b",
    text: "200"
  }, {
    id: "c",
    text: "124"
  }, {
    id: "d",
    text: "350"
  }]
}, {
  id: "q6",
  lesson: "u2-l3",
  level: "การประยุกต์ใช้",
  q: "นักเรียนพิมพ์ชื่อไฟล์ผิดใน img = cv2.imread(\"fruit.png\") ทำให้หาไฟล์ไม่เจอ ตัวแปร img จะมีค่าอะไร",
  options: [{
    id: "a",
    text: "False"
  }, {
    id: "b",
    text: "0"
  }, {
    id: "c",
    text: "ภาพสีดำ"
  }, {
    id: "d",
    text: "None"
  }]
}, {
  id: "q7",
  lesson: "u2-l3",
  level: "ความรู้ความเข้าใจ",
  q: "บันทึกภาพเดียวกันเป็น copy.png, copy.jpg และ copy_low.jpg (คุณภาพ 30) ไฟล์ใดเก็บค่าสีตรงกับต้นฉบับทุกพิกเซล",
  options: [{
    id: "a",
    text: "copy.png"
  }, {
    id: "b",
    text: "copy.jpg"
  }, {
    id: "c",
    text: "copy_low.jpg"
  }, {
    id: "d",
    text: "ทั้งสามไฟล์"
  }]
}, {
  id: "q8",
  lesson: "u2-l3",
  level: "การวิเคราะห์",
  q: "พิกเซลมุมบนซ้ายของภาพ red.png เป็นสีแดงล้วน โค้ดนี้จะแสดงผลอะไร",
  code: 'img = cv2.imread("red.png")\nprint(img[0, 0])',
  options: [{
    id: "a",
    text: "[255   0   0]"
  }, {
    id: "b",
    text: "[  0 255   0]"
  }, {
    id: "c",
    text: "[  0   0 255]"
  }, {
    id: "d",
    text: "255"
  }]
}, {
  id: "q9",
  lesson: "u2-l4",
  level: "การวิเคราะห์",
  q: "จากภาพขนาด (480, 640, 3) โค้ดนี้จะแสดงผลอะไร",
  code: "crop = img[100:200, 50:150]\nprint(crop.shape)",
  options: [{
    id: "a",
    text: "(200, 150, 3)"
  }, {
    id: "b",
    text: "(100, 100, 3)"
  }, {
    id: "c",
    text: "(150, 200, 3)"
  }, {
    id: "d",
    text: "(100, 100)"
  }]
}, {
  id: "q10",
  lesson: "u2-l4",
  level: "การวิเคราะห์",
  q: "ต่อจากภาพเดิม โค้ดนี้จะแสดงผลอะไร",
  code: "small = cv2.resize(img, (320, 240))\nprint(small.shape)",
  options: [{
    id: "a",
    text: "(320, 240, 3)"
  }, {
    id: "b",
    text: "(240, 320, 3)"
  }, {
    id: "c",
    text: "(160, 120, 3)"
  }, {
    id: "d",
    text: "(240, 320)"
  }]
}, {
  id: "q11",
  lesson: "u2-l4",
  level: "การประยุกต์ใช้",
  q: "โค้ดนี้จะวาดอะไรบนผืนผ้าใบสีดำ",
  code: "cv2.rectangle(canvas, (50, 60), (250, 220), (0, 255, 0), -1)",
  options: [{
    id: "a",
    text: "กรอบสีเขียว หนา 1 พิกเซล"
  }, {
    id: "b",
    text: "สี่เหลี่ยมทึบสีเขียว"
  }, {
    id: "c",
    text: "สี่เหลี่ยมทึบสีแดง"
  }, {
    id: "d",
    text: "กรอบสีน้ำเงิน หนา 1 พิกเซล"
  }]
}, {
  id: "q12",
  lesson: "u2-l5",
  level: "ความรู้ความเข้าใจ",
  q: "ในลูปอ่านภาพจากกล้อง บรรทัดนี้ทำหน้าที่อะไร",
  code: 'if cv2.waitKey(1) & 0xFF == ord("q"):\n    break',
  options: [{
    id: "a",
    text: "ออกจากลูปเมื่อกดปุ่ม q"
  }, {
    id: "b",
    text: "หยุดรอ 1 วินาทีทุกเฟรม"
  }, {
    id: "c",
    text: "บันทึกภาพเมื่อกดปุ่ม q"
  }, {
    id: "d",
    text: "ปิดกล้องทันทีที่เปิดโปรแกรม"
  }]
}, {
  id: "q13",
  lesson: "u2-l5",
  level: "ความรู้ความเข้าใจ",
  q: "คำสั่ง mask = cv2.inRange(hsv, lower, upper) พิกเซลที่มีค่า H, S, V อยู่ในช่วง lower ถึง upper จะมีค่าเท่าใดในหน้ากาก",
  options: [{
    id: "a",
    text: "0 (สีดำ)"
  }, {
    id: "b",
    text: "ค่าสีเดิมของพิกเซล"
  }, {
    id: "c",
    text: "255 (สีขาว)"
  }, {
    id: "d",
    text: "ค่า H ของพิกเซล"
  }]
}, {
  id: "q14",
  lesson: "u2-l5",
  level: "การวิเคราะห์",
  q: "เหตุใดการหาสีแดงใน HSV จึงต้องใช้ cv2.inRange 2 ช่วง แล้วรวมด้วย cv2.bitwise_or",
  options: [{
    id: "a",
    text: "สีแดงมีค่า S สูงกว่าสีอื่นเสมอ"
  }, {
    id: "b",
    text: "inRange ใช้ได้กับภาพ BGR เท่านั้น"
  }, {
    id: "c",
    text: "ต้องแยกแดงสดกับแดงเข้มออกเป็น 2 วัตถุ"
  }, {
    id: "d",
    text: "สีแดงอยู่ทั้งช่วง H ใกล้ 0 และใกล้ 179"
  }]
}, {
  id: "q15",
  lesson: "u2-l5",
  level: "การประยุกต์ใช้",
  q: "ได้หน้ากากสีเหลืองของดอกไม้แล้ว ต้องการตีกรอบสี่เหลี่ยมรอบดอกไม้แต่ละดอก ควรใช้คำสั่งตามลำดับใด",
  options: [{
    id: "a",
    text: "findContours → boundingRect → rectangle"
  }, {
    id: "b",
    text: "boundingRect → findContours → rectangle"
  }, {
    id: "c",
    text: "findContours → contourArea → putText"
  }, {
    id: "d",
    text: "bitwise_and → boundingRect → circle"
  }]
}];


// มินิเกม 2.1.1 แนวคิดคอมพิวเตอร์วิทัศน์ (3 ด่าน) ใช้ ClassifyActivity / OrderActivity ร่วมกับหน่วย 1
const U2_GAME = {
  isCv: {
    options: [
      { id: "cv", label: "ใช้คอมพิวเตอร์วิทัศน์", icon: "eye" },
      { id: "no", label: "ไม่ได้ใช้", icon: "eyeOff" }
    ],
    items: [
      { id: "g1-1", text: "ประตูโรงเรียนสแกนใบหน้านักเรียนเพื่อเช็กชื่อเข้าเรียน", answer: "cv", why: "กล้องรับภาพใบหน้า แล้วระบบหารูปแบบของใบหน้าเพื่อบอกว่าเป็นใคร" },
      { id: "g1-2", text: "ลำโพงอัจฉริยะเปิดเพลงเมื่อเราพูดสั่ง", answer: "no", why: "ระบบรับเสียงพูด ไม่ได้รับภาพ จึงเป็นงานรู้จำเสียง ไม่ใช่คอมพิวเตอร์วิทัศน์" },
      { id: "g1-3", text: "แอปส่องกล้องไปที่เมนูภาษาญี่ปุ่น แล้วแปลเป็นภาษาไทยให้", answer: "cv", why: "แอปต้องอ่านตัวอักษรจากภาพที่กล้องถ่ายก่อน จึงจะนำไปแปลได้" },
      { id: "g1-4", text: "เครื่องคิดเลขบวกเลขที่เราพิมพ์เข้าไป", answer: "no", why: "รับตัวเลขที่พิมพ์และคำนวณตามสูตร ไม่มีภาพและไม่ต้องตีความอะไร" },
      { id: "g1-5", text: "โดรนบินถ่ายภาพแปลงนา แล้วชี้จุดที่ต้นข้าวเป็นโรค", answer: "cv", why: "ระบบวิเคราะห์สีและลักษณะใบข้าวในภาพถ่ายทางอากาศ เพื่อบอกว่าตรงไหนผิดปกติ" },
      { id: "g1-6", text: "อีเมลย้ายข้อความโฆษณาหลอกลวงไปไว้ในโฟลเดอร์สแปม", answer: "no", why: "ระบบอ่านข้อความในอีเมล ไม่ได้ดูภาพ จึงเป็นงานประมวลผลภาษา" },
      { id: "g1-7", text: "ไม้กั้นลานจอดรถเปิดเองเมื่อกล้องอ่านป้ายทะเบียนที่ลงทะเบียนไว้", answer: "cv", why: "กล้องถ่ายภาพป้าย แล้วระบบอ่านตัวอักษรและตัวเลขบนป้ายจากภาพ" },
      { id: "g1-8", text: "นาฬิกาอัจฉริยะนับจำนวนก้าวเดินในแต่ละวัน", answer: "no", why: "นาฬิกาใช้เซนเซอร์วัดการเคลื่อนไหวของข้อมือ ไม่ได้ใช้กล้องหรือภาพ" }
    ]
  },
  steps: [
    { id: "s1", yearLabel: "ขั้นที่ 1", title: "รับภาพ", clue: "กล้องถ่ายภาพหรือวิดีโอเข้ามาในคอมพิวเตอร์" },
    { id: "s2", yearLabel: "ขั้นที่ 2", title: "อ่านเป็นตัวเลข", clue: "แต่ละพิกเซลกลายเป็นค่าสี B G R ตั้งแต่ 0 ถึง 255" },
    { id: "s3", yearLabel: "ขั้นที่ 3", title: "คำนวณหารูปแบบ", clue: "หาขอบ สี และรูปร่างที่ซ่อนอยู่ในตารางตัวเลข" },
    { id: "s4", yearLabel: "ขั้นที่ 4", title: "ตอบความหมาย", clue: "บอกว่าในภาพมีอะไร อยู่ตรงไหน หรือกำลังเกิดอะไรขึ้น" }
  ],
  // ด่าน 4: โค้ดบรรทัดนี้ทำอะไร (code แสดงเป็นตัวโค้ดในเกม)
  code: {
    options: [
      { id: "read", label: "อ่านภาพ", icon: "openBook" },
      { id: "show", label: "แสดงภาพ", icon: "tv" },
      { id: "save", label: "บันทึกภาพ", icon: "download" },
      { id: "color", label: "แปลงสี", icon: "layers" },
      { id: "pixel", label: "อ่านค่าพิกเซล", icon: "search" },
      { id: "win", label: "ควบคุมหน้าต่าง", icon: "grid" }
    ],
    items: [
      { id: "g4-1", code: 'img = cv2.imread("fruits.png")', answer: "read", why: "imread อ่านไฟล์ภาพเข้ามาเป็นตารางตัวเลข ถ้าหาไฟล์ไม่เจอจะได้ None" },
      { id: "g4-2", code: 'cv2.imshow("Color", img)', answer: "show", why: "imshow เปิดหน้าต่างชื่อ Color แล้วแสดงภาพ img ในหน้าต่างนั้น" },
      { id: "g4-3", code: 'cv2.imwrite("fruits_gray.png", gray)', answer: "save", why: "imwrite บันทึกภาพ gray เป็นไฟล์ใหม่ ชนิดไฟล์ดูจากนามสกุล .png" },
      { id: "g4-4", code: "gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)", answer: "color", why: "cvtColor แปลงระบบสี ที่นี่แปลงจาก BGR เป็นภาพเทา ภาพจึงเหลือ 1 ช่องสี" },
      { id: "g4-5", code: "b, g, r = img[660, 420]", answer: "pixel", why: "img[y, x] อ่านค่าสีของพิกเซลแถว 660 คอลัมน์ 420 ออกมาเป็น B, G, R" },
      { id: "g4-6", code: "cv2.waitKey(0)", answer: "win", why: "waitKey(0) หยุดรอจนกว่าจะกดปุ่มใดก็ได้บนหน้าต่างภาพ ถ้าไม่มีบรรทัดนี้หน้าต่างจะปิดทันที" },
      { id: "g4-7", code: "cv2.destroyAllWindows()", answer: "win", why: "destroyAllWindows ปิดหน้าต่างภาพทั้งหมดที่เปิดไว้" },
      { id: "g4-8", code: 'img = cv2.imread("cat.jpg", cv2.IMREAD_GRAYSCALE)', answer: "read", why: "ยังเป็นการอ่านภาพด้วย imread แต่สั่งให้อ่านเป็นภาพเทาตั้งแต่ตอนอ่าน" }
    ]
  },
  // ด่าน 5: เรียงโค้ดให้รันได้ ลำดับนี้มีทางเดียว (แต่ละบรรทัดใช้ผลของบรรทัดก่อน)
  program: [
    { id: "p1", yearLabel: "บรรทัด 1", code: "import cv2", clue: "นำเข้าไลบรารี OpenCV ก่อนเรียกใช้คำสั่ง cv2" },
    { id: "p2", yearLabel: "บรรทัด 2", code: 'img = cv2.imread("fruits.png")', clue: "อ่านภาพเข้ามาเก็บในตัวแปร img" },
    { id: "p3", yearLabel: "บรรทัด 3", code: "gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)", clue: "ต้องมี img ก่อน จึงแปลงเป็นภาพเทาได้" },
    { id: "p4", yearLabel: "บรรทัด 4", code: 'cv2.imshow("Gray", gray)', clue: "ต้องมี gray ก่อน จึงแสดงได้" },
    { id: "p5", yearLabel: "บรรทัด 5", code: "cv2.waitKey(0)", clue: "รอให้กดปุ่ม หน้าต่างจะได้ไม่ปิดทันที" },
    { id: "p6", yearLabel: "บรรทัด 6", code: "cv2.destroyAllWindows()", clue: "ปิดหน้าต่างทั้งหมดเมื่อดูเสร็จ" }
  ]
};

// มินิเกม PIXEL QUEST ทบทวนใบความรู้ 2.2 พื้นฐานการประมวลผลภาพ (2 ด่าน)
const U2_GAME22 = {
  // ด่าน 1: งานนี้ใช้คำสั่งไหน
  task: {
    options: [
      { id: "pixel", label: "แก้ค่าพิกเซล", icon: "search" },
      { id: "crop", label: "ตัดภาพ", icon: "image" },
      { id: "resize", label: "ปรับขนาด", icon: "expand" },
      { id: "flip", label: "พลิกภาพ", icon: "refresh" }
    ],
    items: [
      { id: "h1-1", text: "อยากได้เฉพาะใบหน้าในภาพหมู่ เพื่อส่งให้ AI จดจำ", answer: "crop", why: "เลือกช่วงแถวและคอลัมน์ img[y1:y2, x1:x2] ให้เหลือเฉพาะส่วนที่สนใจ" },
      { id: "h1-2", text: "โมเดลรับภาพขนาด 224 × 224 เท่านั้น แต่ภาพที่ถ่ายมามีหลายขนาด", answer: "resize", why: "cv2.resize ทำให้ทุกภาพมีขนาดเท่ากันตามที่โมเดลต้องการ" },
      { id: "h1-3", text: "ภาพจากกล้องหน้าออกมากลับซ้ายขวา อยากให้เหมือนส่องกระจก", answer: "flip", why: "cv2.flip(img, 1) พลิกซ้าย-ขวา ภาพจึงเหมือนกระจก" },
      { id: "h1-4", text: "ปิดทับป้ายทะเบียนรถในภาพด้วยสีดำก่อนโพสต์ลงโซเชียล", answer: "pixel", why: "กำหนดค่าสีให้ช่วงพิกเซลนั้น เช่น img[y1:y2, x1:x2] = [0, 0, 0]" },
      { id: "h1-5", text: "อยากรู้ว่าพิกเซลกลางภาพเป็นสีอะไร (ค่า B G R)", answer: "pixel", why: "อ่านค่าพิกเซลด้วย img[y, x] จะได้ค่า B, G, R ของจุดนั้น" },
      { id: "h1-6", text: "กล้องวงจรปิดติดตั้งกลับหัว ภาพที่ได้จึงคว่ำ", answer: "flip", why: "cv2.flip(img, -1) พลิกทั้งสองแบบ เท่ากับหมุน 180 องศา ภาพจึงกลับมาตรง" },
      { id: "h1-7", text: "ไฟล์ภาพใหญ่เกินไป อยากย่อให้ส่งทางแชตได้เร็วขึ้น", answer: "resize", why: "ย่อภาพด้วย cv2.resize เช่น fx=0.5, fy=0.5 จำนวนพิกเซลลดลง ไฟล์จึงเล็กลง" },
      { id: "h1-8", text: "ตัดเฉพาะป้ายทะเบียนออกมาจากภาพรถ เพื่อให้ระบบอ่านตัวเลข", answer: "crop", why: "ตัดภาพให้เหลือเฉพาะป้าย ระบบจะอ่านตัวอักษรได้ง่ายขึ้น" }
    ]
  },
  // ด่าน 2: เรียงโค้ดให้รันได้ (แต่ละบรรทัดใช้ตัวแปรจากบรรทัดก่อน ลำดับจึงมีทางเดียว)
  program: [
    { id: "r1", yearLabel: "บรรทัด 1", code: "import cv2", clue: "นำเข้าไลบรารี OpenCV ก่อนเรียกใช้คำสั่ง cv2" },
    { id: "r2", yearLabel: "บรรทัด 2", code: 'img = cv2.imread("fruits.png")', clue: "อ่านภาพเข้ามาเก็บในตัวแปร img" },
    { id: "r3", yearLabel: "บรรทัด 3", code: "crop = img[400:800, 260:660]", clue: "ต้องมี img ก่อน จึงตัดภาพได้" },
    { id: "r4", yearLabel: "บรรทัด 4", code: "small = cv2.resize(crop, (224, 224))", clue: "ต้องมี crop ก่อน จึงย่อได้" },
    { id: "r5", yearLabel: "บรรทัด 5", code: "flip = cv2.flip(small, 1)", clue: "ต้องมี small ก่อน จึงพลิกได้" },
    { id: "r6", yearLabel: "บรรทัด 6", code: 'cv2.imwrite("flip.png", flip)', clue: "ต้องมี flip ก่อน จึงบันทึกเป็นไฟล์ได้" }
  ]
};

export {
  U2_GAME,
  U2_GAME22,
  ROBOT_ART,
  ROBOT_PAL,
  SAMPLES,
  DEFAULT_PARAMS,
  PY_KW,
  PY_BUILTIN,
  RECORDED,
  U2_OBJECTIVES,
  U2_REFS,
  U2_QUIZ
};
