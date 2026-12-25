export type Photo = { src: string; alt: string; caption: string; author: string; licence: string; licenceUrl: string; source: string };

const pexels = (file: string, caption: string, alt: string, author: string, page: string): Photo => ({
  src: `/images/${file}.jpg`, alt, caption, author, licence: "Pexels licence", licenceUrl: "https://www.pexels.com/license/", source: `https://www.pexels.com/photo/${page}/`,
});

/** Pictures shipped with the site. Pictures added in the dashboard carry their own credit. */
export const photos: Photo[] = [
  pexels("united-kingdom", "Westminster, London", "The Palace of Westminster and Big Ben across the Thames", "Sofía Marquet", "view-on-london-with-downtown-and-westminster-palace-bridge-and-thames-18173405"),
  pexels("united-states", "Boston, Massachusetts", "Boston's skyline seen across the water", "Phil Evenden", "john-hancock-tower-in-boston-21314036"),
  pexels("canada", "Toronto, Ontario", "Toronto's skyline and the CN Tower above Lake Ontario", "alex ohan", "toronto-18566184"),
  pexels("australia", "Melbourne, Victoria", "Parkland in front of Melbourne's towers", "Jyju Jossey", "melbourne-skyline-with-yarra-river-parklands-33269063"),
  pexels("new-zealand", "Auckland", "Auckland and its harbour from the air", "Ollie Craig", "aerial-view-of-auckland-skyline-with-harbor-bridge-32947327"),
  pexels("germany", "Heidelberg, Baden-Württemberg", "The Neckar, the Old Bridge and Heidelberg below wooded hills", "Masood Aslami", "the-old-bridge-heidelberg-germany-17645706"),
  pexels("france", "Pont Neuf, Paris", "The stone arches of the Pont Neuf over the Seine", "Evans Joel", "pont-neuf-over-seine-river-in-paris-autumn-29389533"),
  pexels("ireland", "Ha'penny Bridge, Dublin", "The white Ha'penny Bridge over the River Liffey", "JustPhotof Photo & Video", "beautiful-ha-penny-bridge-in-dublin-city-5459745"),
  pexels("italy", "Bologna, Emilia-Romagna", "Red rooftops of Bologna with hills behind", "Vic Victoria", "bird-s-eye-view-of-town-during-daytime-3372316"),
  pexels("netherlands", "Amsterdam", "Tall brick houses along an Amsterdam canal", "Adrien Olichon", "old-amsterdam-city-houses-on-canal-4237160"),
  pexels("singapore", "Marina Bay, Singapore", "The ArtScience Museum and towers on Marina Bay", "Shlok Rana", "singapore-skyline-with-marina-bay-sands-32850838"),
  pexels("students", "Students working together", "Three students working together at a table with books and a laptop", "Yan Krukov", "diverse-group-of-students-collaborating-inside-32074907"),
];
