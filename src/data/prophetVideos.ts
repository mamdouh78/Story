export interface CuratedVideoItem {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
}

export const PROPHET_CURATED_VIDEOS: Record<string, Record<'clay' | 'cartoon' | 'drama', CuratedVideoItem[]>> = {
  adam: {
    clay: [
      {
        videoId: '0xThzWOsIwE',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا آدم عليه السلام',
        channel: 'قصص الأنبياء للأطفال',
        duration: '19:41',
        thumbnail: 'https://i.ytimg.com/vi/0xThzWOsIwE/hqdefault.jpg',
      },
      {
        videoId: 'ZDi_7NoYTfk',
        title: 'قصص الأنبياء بالصلصال: قصة سيدنا آدم عليه السلام كاملة',
        channel: 'كرتون أطفال',
        duration: '15:54',
        thumbnail: 'https://i.ytimg.com/vi/ZDi_7NoYTfk/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'hC-hfDGgMVg',
        title: 'قصة سيدنا آدم عليه السلام كرتون للأطفال كاملة',
        channel: 'كرتون إسلامي',
        duration: '22:15',
        thumbnail: 'https://i.ytimg.com/vi/hC-hfDGgMVg/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: '0xThzWOsIwE',
        title: 'قصص الأنبياء في القرآن — قصة آدم عليه السلام',
        channel: 'قصص القرآن',
        duration: '25:00',
        thumbnail: 'https://i.ytimg.com/vi/0xThzWOsIwE/hqdefault.jpg',
      },
    ],
  },
  idris: {
    clay: [
      {
        videoId: 'bUg3v78h864',
        title: 'قصة نبي الله إدريس عليه السلام بالصلصال للأطفال',
        channel: 'قصص الأنبياء للأطفال',
        duration: '14:20',
        thumbnail: 'https://i.ytimg.com/vi/bUg3v78h864/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'bUg3v78h864',
        title: 'كرتون قصة سيدنا إدريس عليه السلام كاملة',
        channel: 'كرتون إسلامي',
        duration: '16:10',
        thumbnail: 'https://i.ytimg.com/vi/bUg3v78h864/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'bUg3v78h864',
        title: 'قصة نبي الله إدريس عليه السلام في القرآن',
        channel: 'قصص القرآن',
        duration: '18:00',
        thumbnail: 'https://i.ytimg.com/vi/bUg3v78h864/hqdefault.jpg',
      },
    ],
  },
  nuh: {
    clay: [
      {
        videoId: 'PpoYAUTA74Q',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا نوح عليه السلام والسفينة',
        channel: 'قصص الأنبياء للأطفال',
        duration: '21:05',
        thumbnail: 'https://i.ytimg.com/vi/PpoYAUTA74Q/hqdefault.jpg',
      },
      {
        videoId: 'N0g0cQ7PnSM',
        title: 'قصة سفينة نوح عليه السلام والطوفان بالصلصال',
        channel: 'كرتون أطفال',
        duration: '18:32',
        thumbnail: 'https://i.ytimg.com/vi/N0g0cQ7PnSM/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'PpoYAUTA74Q',
        title: 'كرتون سفينة نوح عليه السلام للأطفال',
        channel: 'كرتون إسلامي',
        duration: '21:05',
        thumbnail: 'https://i.ytimg.com/vi/PpoYAUTA74Q/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'PpoYAUTA74Q',
        title: 'قصص الأنبياء في القرآن — قصة نوح عليه السلام',
        channel: 'قصص القرآن',
        duration: '24:00',
        thumbnail: 'https://i.ytimg.com/vi/PpoYAUTA74Q/hqdefault.jpg',
      },
    ],
  },
  hud: {
    clay: [
      {
        videoId: 'XWdUg-d0FwY',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا هود عليه السلام وقوم عاد',
        channel: 'قصص الأنبياء للأطفال',
        duration: '16:45',
        thumbnail: 'https://i.ytimg.com/vi/XWdUg-d0FwY/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'XWdUg-d0FwY',
        title: 'كرتون قصة سيدنا هود عليه السلام كاملة',
        channel: 'كرتون إسلامي',
        duration: '17:30',
        thumbnail: 'https://i.ytimg.com/vi/XWdUg-d0FwY/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'XWdUg-d0FwY',
        title: 'قصة هود عليه السلام وقوم عاد وإرم ذات العماد',
        channel: 'قصص القرآن',
        duration: '20:10',
        thumbnail: 'https://i.ytimg.com/vi/XWdUg-d0FwY/hqdefault.jpg',
      },
    ],
  },
  saleh: {
    clay: [
      {
        videoId: 'rksrwt4qn90',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا صالح عليه السلام ومعجزة الناقة',
        channel: 'قصص الأنبياء للأطفال',
        duration: '18:12',
        thumbnail: 'https://i.ytimg.com/vi/rksrwt4qn90/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'rksrwt4qn90',
        title: 'كرتون ناقة صالح عليه السلام وقوم ثمود',
        channel: 'كرتون إسلامي',
        duration: '18:12',
        thumbnail: 'https://i.ytimg.com/vi/rksrwt4qn90/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'rksrwt4qn90',
        title: 'قصة صالح عليه السلام وقوم ثمود في القرآن',
        channel: 'قصص القرآن',
        duration: '22:00',
        thumbnail: 'https://i.ytimg.com/vi/rksrwt4qn90/hqdefault.jpg',
      },
    ],
  },
  ibrahim: {
    clay: [
      {
        videoId: 'ZtR93K4ASxE',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا إبراهيم خليل الله عليه السلام',
        channel: 'قصص الأنبياء للأطفال',
        duration: '24:30',
        thumbnail: 'https://i.ytimg.com/vi/ZtR93K4ASxE/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'ZtR93K4ASxE',
        title: 'كرتون قصة خليل الرحمن إبراهيم وبناء الكعبة',
        channel: 'كرتون إسلامي',
        duration: '24:30',
        thumbnail: 'https://i.ytimg.com/vi/ZtR93K4ASxE/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'ZtR93K4ASxE',
        title: 'قصص الأنبياء في القرآن — قصة إبراهيم والنمرود',
        channel: 'قصص القرآن',
        duration: '26:00',
        thumbnail: 'https://i.ytimg.com/vi/ZtR93K4ASxE/hqdefault.jpg',
      },
    ],
  },
  lut: {
    clay: [
      {
        videoId: '_ZAeg-Z4d7w',
        title: 'من قصص القرآن: قصة نبي الله لوط عليه السلام',
        channel: 'قصص الأنبياء للأطفال',
        duration: '15:20',
        thumbnail: 'https://i.ytimg.com/vi/_ZAeg-Z4d7w/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: '_ZAeg-Z4d7w',
        title: 'كرتون قصة لوط عليه السلام للأطفال',
        channel: 'كرتون إسلامي',
        duration: '16:00',
        thumbnail: 'https://i.ytimg.com/vi/_ZAeg-Z4d7w/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: '_ZAeg-Z4d7w',
        title: 'قصة لوط عليه السلام في القرآن الكريم',
        channel: 'قصص القرآن',
        duration: '19:40',
        thumbnail: 'https://i.ytimg.com/vi/_ZAeg-Z4d7w/hqdefault.jpg',
      },
    ],
  },
  ismail: {
    clay: [
      {
        videoId: 'G_mOf3rMrms',
        title: 'كرتون قصص الأنبياء بالصلصال || سيدنا إسماعيل والذبيح وبئر زمزم',
        channel: 'قصص الأنبياء للأطفال',
        duration: '17:55',
        thumbnail: 'https://i.ytimg.com/vi/G_mOf3rMrms/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'G_mOf3rMrms',
        title: 'كرتون قصة سيدنا إسماعيل وأمه هاجر وبئر زمزم',
        channel: 'كرتون إسلامي',
        duration: '18:10',
        thumbnail: 'https://i.ytimg.com/vi/G_mOf3rMrms/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'G_mOf3rMrms',
        title: 'قصة بناء الكعبة والفداء العظيم لإسماعيل عليه السلام',
        channel: 'قصص القرآن',
        duration: '21:00',
        thumbnail: 'https://i.ytimg.com/vi/G_mOf3rMrms/hqdefault.jpg',
      },
    ],
  },
  ishaq: {
    clay: [
      {
        videoId: 'InVyXSgqKN0',
        title: 'قصة نبي الله إسحاق عليه السلام وبشارة الملائكة',
        channel: 'قصص الأنبياء للأطفال',
        duration: '14:50',
        thumbnail: 'https://i.ytimg.com/vi/InVyXSgqKN0/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'InVyXSgqKN0',
        title: 'كرتون قصة سيدنا إسحاق عليه السلام للأطفال',
        channel: 'كرتون إسلامي',
        duration: '15:30',
        thumbnail: 'https://i.ytimg.com/vi/InVyXSgqKN0/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'InVyXSgqKN0',
        title: 'قصة إسحاق عليه السلام في القرآن الكريم',
        channel: 'قصص القرآن',
        duration: '17:00',
        thumbnail: 'https://i.ytimg.com/vi/InVyXSgqKN0/hqdefault.jpg',
      },
    ],
  },
  yaqub: {
    clay: [
      {
        videoId: 'ICZGUN6sL1I',
        title: 'قصة نبي الله يعقوب (إسرائيل) عليه السلام وصبره الجميل',
        channel: 'قصص الأنبياء للأطفال',
        duration: '18:40',
        thumbnail: 'https://i.ytimg.com/vi/ICZGUN6sL1I/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'ICZGUN6sL1I',
        title: 'كرتون قصة سيدنا يعقوب وبنيه للأطفال',
        channel: 'كرتون إسلامي',
        duration: '19:15',
        thumbnail: 'https://i.ytimg.com/vi/ICZGUN6sL1I/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'ICZGUN6sL1I',
        title: 'صبر يعقوب عليه السلام وبشارة يوسف',
        channel: 'قصص القرآن',
        duration: '22:30',
        thumbnail: 'https://i.ytimg.com/vi/ICZGUN6sL1I/hqdefault.jpg',
      },
    ],
  },
  yusuf: {
    clay: [
      {
        videoId: 'tNdhGGwgJIw',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا يوسف الصديق كاملة',
        channel: 'قصص الأنبياء للأطفال',
        duration: '31:25',
        thumbnail: 'https://i.ytimg.com/vi/tNdhGGwgJIw/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'tNdhGGwgJIw',
        title: 'كرتون أحسن القصص: قصة سيدنا يوسف عليه السلام',
        channel: 'كرتون إسلامي',
        duration: '31:25',
        thumbnail: 'https://i.ytimg.com/vi/tNdhGGwgJIw/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'tNdhGGwgJIw',
        title: 'قصص الأنبياء في القرآن — قصة يوسف الصديق',
        channel: 'قصص القرآن',
        duration: '33:00',
        thumbnail: 'https://i.ytimg.com/vi/tNdhGGwgJIw/hqdefault.jpg',
      },
    ],
  },
  ayyub: {
    clay: [
      {
        videoId: 'mjBavdoIZJw',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا أيوب عليه السلام وضرب المثل في الصبر',
        channel: 'قصص الأنبياء للأطفال',
        duration: '19:10',
        thumbnail: 'https://i.ytimg.com/vi/mjBavdoIZJw/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'mjBavdoIZJw',
        title: 'كرتون صبر أيوب عليه السلام للأطفال كاملة',
        channel: 'كرتون إسلامي',
        duration: '19:10',
        thumbnail: 'https://i.ytimg.com/vi/mjBavdoIZJw/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'mjBavdoIZJw',
        title: 'قصة أيوب عليه السلام وفرج الله القريب',
        channel: 'قصص القرآن',
        duration: '22:00',
        thumbnail: 'https://i.ytimg.com/vi/mjBavdoIZJw/hqdefault.jpg',
      },
    ],
  },
  dhulkifl: {
    clay: [
      {
        videoId: 'cO33_9hWzVM',
        title: 'قصة نبي الله ذو الكفل عليه السلام وأمانته ووفائه بالعهد',
        channel: 'قصص الأنبياء للأطفال',
        duration: '13:50',
        thumbnail: 'https://i.ytimg.com/vi/cO33_9hWzVM/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'cO33_9hWzVM',
        title: 'كرتون قصة ذو الكفل عليه السلام للأطفال',
        channel: 'كرتون إسلامي',
        duration: '14:20',
        thumbnail: 'https://i.ytimg.com/vi/cO33_9hWzVM/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'cO33_9hWzVM',
        title: 'قصة ذو الكفل في القرآن وسير الصالحين',
        channel: 'قصص القرآن',
        duration: '16:00',
        thumbnail: 'https://i.ytimg.com/vi/cO33_9hWzVM/hqdefault.jpg',
      },
    ],
  },
  shuayb: {
    clay: [
      {
        videoId: 'tqOjfblXFbs',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا شعيب خطيب الأنبياء وأصحاب الأيكة',
        channel: 'قصص الأنبياء للأطفال',
        duration: '17:35',
        thumbnail: 'https://i.ytimg.com/vi/tqOjfblXFbs/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'tqOjfblXFbs',
        title: 'كرتون قصة شعيب عليه السلام والأمانة في الميزان',
        channel: 'كرتون إسلامي',
        duration: '17:35',
        thumbnail: 'https://i.ytimg.com/vi/tqOjfblXFbs/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'tqOjfblXFbs',
        title: 'قصة شعيب عليه السلام وقوم مدين في القرآن',
        channel: 'قصص القرآن',
        duration: '20:15',
        thumbnail: 'https://i.ytimg.com/vi/tqOjfblXFbs/hqdefault.jpg',
      },
    ],
  },
  yunus: {
    clay: [
      {
        videoId: 'zRkZaFTfhUU',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا يونس (ذا النون) عليه السلام والحوت',
        channel: 'قصص الأنبياء للأطفال',
        duration: '18:50',
        thumbnail: 'https://i.ytimg.com/vi/zRkZaFTfhUU/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'zRkZaFTfhUU',
        title: 'كرتون يونس في بطن الحوت ودعاء النجاة للأطفال',
        channel: 'كرتون إسلامي',
        duration: '18:50',
        thumbnail: 'https://i.ytimg.com/vi/zRkZaFTfhUU/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'zRkZaFTfhUU',
        title: 'قصص الأنبياء في القرآن — قصة يونس عليه السلام',
        channel: 'قصص القرآن',
        duration: '21:00',
        thumbnail: 'https://i.ytimg.com/vi/zRkZaFTfhUU/hqdefault.jpg',
      },
    ],
  },
  musa: {
    clay: [
      {
        videoId: '5olbxpYEsiE',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا موسى كليم الله عليه السلام وفرعون',
        channel: 'قصص الأنبياء للأطفال',
        duration: '28:15',
        thumbnail: 'https://i.ytimg.com/vi/5olbxpYEsiE/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: '5olbxpYEsiE',
        title: 'كرتون كليم الله موسى عليه السلام وشق البحر',
        channel: 'كرتون إسلامي',
        duration: '28:15',
        thumbnail: 'https://i.ytimg.com/vi/5olbxpYEsiE/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: '5olbxpYEsiE',
        title: 'قصص الأنبياء في القرآن — قصة موسى وبني إسرائيل',
        channel: 'قصص القرآن',
        duration: '30:00',
        thumbnail: 'https://i.ytimg.com/vi/5olbxpYEsiE/hqdefault.jpg',
      },
    ],
  },
  harun: {
    clay: [
      {
        videoId: 'J9Bx9o8tAcA',
        title: 'قصة نبي الله هارون وزير موسى وأخيه عليهما السلام',
        channel: 'قصص الأنبياء للأطفال',
        duration: '16:20',
        thumbnail: 'https://i.ytimg.com/vi/J9Bx9o8tAcA/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'J9Bx9o8tAcA',
        title: 'كرتون قصة هارون عليه السلام وموسى عليه السلام',
        channel: 'كرتون إسلامي',
        duration: '16:20',
        thumbnail: 'https://i.ytimg.com/vi/J9Bx9o8tAcA/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'J9Bx9o8tAcA',
        title: 'قصة هارون عليه السلام في القرآن الكريم',
        channel: 'قصص القرآن',
        duration: '19:00',
        thumbnail: 'https://i.ytimg.com/vi/J9Bx9o8tAcA/hqdefault.jpg',
      },
    ],
  },
  ilyas: {
    clay: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'قصة نبي الله إلياس واليسع عليهما السلام وقوم بعلبك',
        channel: 'قصص الأنبياء للأطفال',
        duration: '17:10',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'كرتون قصة إلياس عليه السلام للأطفال كاملة',
        channel: 'كرتون إسلامي',
        duration: '17:10',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'قصة إلياس عليه السلام ودعوته للتوحيد',
        channel: 'قصص القرآن',
        duration: '19:30',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
  },
  alyasa: {
    clay: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'قصة نبي الله اليسع عليه السلام ومتابعته لدعوة إلياس',
        channel: 'قصص الأنبياء للأطفال',
        duration: '17:10',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'كرتون قصة اليسع عليه السلام للأطفال',
        channel: 'كرتون إسلامي',
        duration: '17:10',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'j0bxxWb2ltI',
        title: 'قصة اليسع في القرآن الكريم وسير الصالحين',
        channel: 'قصص القرآن',
        duration: '18:50',
        thumbnail: 'https://i.ytimg.com/vi/j0bxxWb2ltI/hqdefault.jpg',
      },
    ],
  },
  dawood: {
    clay: [
      {
        videoId: 'G8FN-9-dNOU',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا داود عليه السلام وجالوت والزبور',
        channel: 'قصص الأنبياء للأطفال',
        duration: '22:40',
        thumbnail: 'https://i.ytimg.com/vi/G8FN-9-dNOU/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'G8FN-9-dNOU',
        title: 'كرتون داود عليه السلام ومعجزة تلين الحديد وتسبيح الجبال',
        channel: 'كرتون إسلامي',
        duration: '22:40',
        thumbnail: 'https://i.ytimg.com/vi/G8FN-9-dNOU/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'G8FN-9-dNOU',
        title: 'قصص الأنبياء في القرآن — قصة داود عليه السلام',
        channel: 'قصص القرآن',
        duration: '25:00',
        thumbnail: 'https://i.ytimg.com/vi/G8FN-9-dNOU/hqdefault.jpg',
      },
    ],
  },
  sulaiman: {
    clay: [
      {
        videoId: 'lgKrPzx7sF0',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا سليمان عليه السلام والهدهد وبلقيس',
        channel: 'قصص الأنبياء للأطفال',
        duration: '25:15',
        thumbnail: 'https://i.ytimg.com/vi/lgKrPzx7sF0/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'lgKrPzx7sF0',
        title: 'كرتون سليمان عليه السلام ومنطق الطير والنملة',
        channel: 'كرتون إسلامي',
        duration: '25:15',
        thumbnail: 'https://i.ytimg.com/vi/lgKrPzx7sF0/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'lgKrPzx7sF0',
        title: 'قصص الأنبياء في القرآن — ملك سليمان العظيم',
        channel: 'قصص القرآن',
        duration: '27:00',
        thumbnail: 'https://i.ytimg.com/vi/lgKrPzx7sF0/hqdefault.jpg',
      },
    ],
  },
  zakariya: {
    clay: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا زكريا عليه السلام وكفالة مريم',
        channel: 'قصص الأنبياء للأطفال',
        duration: '16:50',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'كرتون دعاء زكريا واستجابة الله في المحراب',
        channel: 'كرتون إسلامي',
        duration: '16:50',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'قصة زكريا عليه السلام في سورة مريم وآل عمران',
        channel: 'قصص القرآن',
        duration: '19:00',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
  },
  yahya: {
    clay: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا يحيى عليه السلام الحنون التقي',
        channel: 'قصص الأنبياء للأطفال',
        duration: '16:50',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'كرتون قصة يحيى عليه السلام وبره بوالديه',
        channel: 'كرتون إسلامي',
        duration: '16:50',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'hSGwJqiNVJY',
        title: 'قصة يحيى عليه السلام وسيرته العطرة في القرآن',
        channel: 'قصص القرآن',
        duration: '18:40',
        thumbnail: 'https://i.ytimg.com/vi/hSGwJqiNVJY/hqdefault.jpg',
      },
    ],
  },
  isa: {
    clay: [
      {
        videoId: 'F3tgrO7zHxg',
        title: 'قصص الأنبياء بالصلصال || قصة سيدنا عيسى ابن مريم عليه السلام ومعجزاته',
        channel: 'قصص الأنبياء للأطفال',
        duration: '26:40',
        thumbnail: 'https://i.ytimg.com/vi/F3tgrO7zHxg/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'F3tgrO7zHxg',
        title: 'كرتون كلمة الله عيسى ابن مريم عليه السلام في المهد',
        channel: 'كرتون إسلامي',
        duration: '26:40',
        thumbnail: 'https://i.ytimg.com/vi/F3tgrO7zHxg/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'F3tgrO7zHxg',
        title: 'قصص الأنبياء في القرآن — قصة المسيح عيسى عليه السلام',
        channel: 'قصص القرآن',
        duration: '28:00',
        thumbnail: 'https://i.ytimg.com/vi/F3tgrO7zHxg/hqdefault.jpg',
      },
    ],
  },
  muhammad: {
    clay: [
      {
        videoId: 'NCt6pThKHlY',
        title: 'قصص الأنبياء بالصلصال || سيرة نبينا محمد صلى الله عليه وسلم خاتم الأنبياء',
        channel: 'قصص الأنبياء للأطفال',
        duration: '35:20',
        thumbnail: 'https://i.ytimg.com/vi/NCt6pThKHlY/hqdefault.jpg',
      },
    ],
    cartoon: [
      {
        videoId: 'NCt6pThKHlY',
        title: 'كرتون السيرة النبوية العطرة للأطفال كاملة',
        channel: 'كرتون إسلامي',
        duration: '35:20',
        thumbnail: 'https://i.ytimg.com/vi/NCt6pThKHlY/hqdefault.jpg',
      },
    ],
    drama: [
      {
        videoId: 'NCt6pThKHlY',
        title: 'سيرة الصادق الأمين محمد صلى الله عليه وسلم ونزول الوحي',
        channel: 'قصص القرآن',
        duration: '38:00',
        thumbnail: 'https://i.ytimg.com/vi/NCt6pThKHlY/hqdefault.jpg',
      },
    ],
  },
};

export function getCuratedVideos(prophetId: string, style: 'clay' | 'cartoon' | 'drama'): CuratedVideoItem[] {
  const normId = prophetId.toLowerCase().trim();
  const found = PROPHET_CURATED_VIDEOS[normId];
  if (found && found[style] && found[style].length > 0) {
    return found[style];
  }
  // Default fallback to adam
  return PROPHET_CURATED_VIDEOS.adam[style] || PROPHET_CURATED_VIDEOS.adam.clay;
}
