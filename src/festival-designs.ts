import type { Festivity } from './festivity';
import type { Season } from './season-theme';
export type FestivalDesign={month:number;id:Festivity;title:string;season:Season;description:string;image:string;thumbnail:string};
const details:[number,Festivity,string,Season,string][]=[
 [1,'new-year','Japanese New Year','winter','Vermilion and gold kimono, kadomatsu, kagami mochi and a snowy shrine.'],
 [2,'setsubun','Setsubun','winter','Plum kimono, flowering ume, a wooden bean box and an oni mask.'],
 [3,'hinamatsuri','Hinamatsuri','spring','Peach kimono, Hina dolls, peach blossoms and hishi mochi.'],
 [4,'hanami','Hanami','spring','Rose kimono, cherry-blossom garden, tea and dango.'],
 [5,'sakura','Sakura','spring','Lavender blossom kimono, flowering branches and a spring garden bridge.'],
 [6,'rain','Rainy season','summer','Indigo hydrangea kimono, a paper umbrella and a misty Japanese street.'],
 [7,'tanabata','Tanabata','summer','Star-patterned yukata, bamboo, colourful wish papers and twilight.'],
 [8,'matsuri','Summer festival','summer','Teal yukata, warm paper lanterns and festival fireworks.'],
 [9,'tsukimi','Moon viewing','autumn','Ivory and ochre kimono, harvest moon, susuki grass and dango.'],
 [10,'momiji','Autumn colours','autumn','Burgundy maple kimono, golden garden paths and red maple leaves.'],
 [11,'shichigosan','Shichi-Go-San','autumn','Celebratory rose kimono, an autumn shrine and chitose-ame bags.'],
 [12,'christmas','Christmas','winter','Forest-green kimono, a winter shawl, Christmas tree, gifts and warm lights.'],
];
export const festivalDesigns:FestivalDesign[]=details.map(([month,id,title,season,description])=>({month,id,title,season,description,image:`/images/festivals/${id}.webp`,thumbnail:`/images/festivals/${id}-thumb.webp`}));
export const generalHeroImage='/images/japanese-culture-pointing-v2.webp';
export function heroArtwork(design:Festivity){const item=festivalDesigns.find(item=>item.id===design);return {src:item?.image||generalHeroImage,alt:item?`${item.title}: the TD Nihongo HUB woman holding a study book and pointing towards the learning links. ${item.description}`:'The TD Nihongo HUB woman in a floral kimono holding a study book and pointing towards learning links, with Mount Fuji behind her.'};}
