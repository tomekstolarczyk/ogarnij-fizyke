// Where every topic stands on the map: the centre of its object, in map units.
// Two layouts: one for wide screens and one for phones, where the map is long
// and you simply scroll it. A new topic needs a place in both; the lines
// between topics come from `requires` in topics.ts.

export type Place = { x: number; y: number; size?: number }; // size of the object, if not the usual one

export type MapLayout = {
  width: number;
  height: number;
  size: number; // usual size of an object
  places: Record<string, Place>;
};

export const wideMap: MapLayout = {
  width: 1440,
  height: 850,
  size: 132,
  places: {
    kinematyka: { x: 104, y: 440 },
    dynamika: { x: 300, y: 440 },
    "praca-moc-energia": { x: 524, y: 440, size: 200 },
    "bryla-sztywna": { x: 560, y: 168 },
    drgania: { x: 726, y: 164 },
    "fale-mechaniczne": { x: 898, y: 158 },
    grawitacja: { x: 786, y: 322 },
    elektrostatyka: { x: 890, y: 462 },
    magnetyzm: { x: 838, y: 634 },
    "indukcja-i-prad-zmienny": { x: 1050, y: 556 },
    "fale-em-i-optyka": { x: 1140, y: 366 },
    "fizyka-atomowa": { x: 1222, y: 186 },
    "fizyka-jadrowa": { x: 1346, y: 330 },
    hydrostatyka: { x: 250, y: 690 },
    termodynamika: { x: 418, y: 738 },
    "prad-staly": { x: 580, y: 746 },
    "fizyka-relatywistyczna": { x: 736, y: 764 },
  },
};

export const tallMap: MapLayout = {
  width: 390,
  height: 2240,
  size: 108,
  places: {
    kinematyka: { x: 195, y: 70 },
    dynamika: { x: 195, y: 258 },
    "praca-moc-energia": { x: 195, y: 474, size: 156 },
    drgania: { x: 84, y: 684 },
    "fale-mechaniczne": { x: 84, y: 870 },
    "bryla-sztywna": { x: 84, y: 1056 },
    grawitacja: { x: 306, y: 684 },
    termodynamika: { x: 306, y: 870 },
    hydrostatyka: { x: 306, y: 1056 },
    "prad-staly": { x: 84, y: 1242 },
    "fizyka-relatywistyczna": { x: 306, y: 1242 },
    elektrostatyka: { x: 84, y: 1428 },
    magnetyzm: { x: 306, y: 1428 },
    "indukcja-i-prad-zmienny": { x: 195, y: 1604 },
    "fale-em-i-optyka": { x: 195, y: 1790 },
    "fizyka-atomowa": { x: 195, y: 1976 },
    "fizyka-jadrowa": { x: 195, y: 2162 },
  },
};
