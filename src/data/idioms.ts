export interface Idiom {
  text: string;
  meaning: string;
}

export interface IdiomRecord {
  date: string;
  lang: string;
  text: string;
  meaning: string;
  tText: string;
  tMeaning: string;
}

export const ALL_IDIOMS: Idiom[] = [
  { text: 'Break the ice', meaning: 'To make people feel more relaxed when they first meet.' },
  { text: 'Piece of cake', meaning: 'Something that is very easy to do.' },
  { text: 'Once in a blue moon', meaning: 'Something that happens very rarely.' },
  { text: 'Hit the nail on the head', meaning: 'To describe exactly what is causing a problem.' },
  { text: 'Under the weather', meaning: 'Feeling slightly ill.' },
  { text: 'Spill the beans', meaning: 'To reveal a secret by accident.' },
  { text: 'Let the cat out of the bag', meaning: 'To tell a secret without meaning to.' },
  { text: 'Bite the bullet', meaning: 'To do something difficult or unpleasant that cannot be avoided.' },
  { text: 'Cost an arm and a leg', meaning: 'To be very expensive.' },
  { text: 'Break a leg', meaning: 'Good luck!' },
  { text: 'The ball is in your court', meaning: 'It is your turn to make a decision or take action.' },
  { text: 'Better late than never', meaning: 'It is better to do something late than not at all.' },
  { text: 'Actions speak louder than words', meaning: 'What you do matters more than what you say.' },
  { text: 'Kill two birds with one stone', meaning: 'To solve two problems with a single action.' },
  { text: 'Beat around the bush', meaning: 'To avoid talking about the main point.' },
  { text: 'Call it a day', meaning: 'To stop working on something for the day.' },
  { text: 'Get out of hand', meaning: 'To become difficult to control.' },
  { text: 'Hit the sack', meaning: 'To go to bed.' },
  { text: 'In the same boat', meaning: 'In the same difficult situation as others.' },
  { text: 'Jump on the bandwagon', meaning: 'To join something because it is popular.' },
  { text: 'Miss the boat', meaning: 'To miss an opportunity.' },
  { text: 'On the ball', meaning: 'Quick to understand and react to things.' },
  { text: "Pull someone's leg", meaning: 'To joke with someone by telling them something untrue.' },
  { text: 'See eye to eye', meaning: 'To agree with someone completely.' },
  { text: 'The best of both worlds', meaning: 'To enjoy the advantages of two different things at once.' },
  { text: 'Throw in the towel', meaning: 'To give up.' },
  { text: 'Time flies', meaning: 'Time seems to pass very quickly.' },
  { text: 'A blessing in disguise', meaning: 'Something that seems bad at first but turns out to be good.' },
  { text: 'Every cloud has a silver lining', meaning: 'There is something good even in a bad situation.' },
  { text: 'Speak of the devil', meaning: 'Said when the person you were just talking about appears.' },
  { text: 'A dime a dozen', meaning: 'Very common and easy to find.' },
  { text: 'Add insult to injury', meaning: 'To make a bad situation even worse.' },
  { text: 'Barking up the wrong tree', meaning: 'Looking for something in the wrong place.' },
  { text: 'Burn the midnight oil', meaning: 'To work late into the night.' },
  { text: 'Cut corners', meaning: 'To do something in the cheapest or easiest way, often with a worse result.' },
  { text: 'Cry over spilled milk', meaning: 'To be upset about something that cannot be changed.' },
  { text: "Don't count your chickens before they hatch", meaning: "Don't rely on something good before it has actually happened." },
  { text: 'Get your act together', meaning: 'To start behaving in a more organised and sensible way.' },
  { text: 'Give someone the cold shoulder', meaning: 'To deliberately ignore someone.' },
  { text: 'Go the extra mile', meaning: 'To make more effort than is expected.' },
  { text: 'Hang in there', meaning: "Don't give up, keep going." },
  { text: "It's raining cats and dogs", meaning: 'It is raining very heavily.' },
  { text: 'Keep an eye on', meaning: 'To watch something or someone carefully.' },
  { text: 'Last straw', meaning: 'The final problem that makes you lose your patience.' },
  { text: 'Let sleeping dogs lie', meaning: "Don't disturb a situation that is calm." },
  { text: 'Make a long story short', meaning: 'To tell something using fewer words.' },
  { text: 'No pain, no gain', meaning: 'You must work hard to achieve something.' },
  { text: 'On thin ice', meaning: 'In a risky situation.' },
  { text: 'Out of the blue', meaning: 'Completely unexpectedly.' },
  { text: 'Play it by ear', meaning: 'To decide what to do as things happen.' },
  { text: 'Put all your eggs in one basket', meaning: 'To risk everything on a single plan.' },
  { text: "Rain on someone's parade", meaning: "To spoil someone's plans or happiness." },
  { text: 'Rule of thumb', meaning: 'A practical guideline that is not exact.' },
  { text: 'Sit on the fence', meaning: 'To avoid choosing a side.' },
  { text: 'Take it with a grain of salt', meaning: "Don't believe it completely." },
  { text: 'The elephant in the room', meaning: 'An obvious problem that nobody wants to talk about.' },
  { text: 'The tip of the iceberg', meaning: 'A small visible part of a much larger problem.' },
  { text: 'Through thick and thin', meaning: 'In both good times and bad times.' },
  { text: 'Turn over a new leaf', meaning: 'To start behaving in a better way.' },
  { text: 'When pigs fly', meaning: 'Something that will never happen.' },
  { text: "You can't judge a book by its cover", meaning: "Don't decide about someone or something by appearance only." },
  { text: 'Your guess is as good as mine', meaning: 'I have no idea either.' },
];

const DAYS_PER_BLOCK = 31;

export function idiomForDate(date = new Date()): Idiom {
  const month = date.getFullYear() * 12 + (date.getMonth() + 1);
  const idx = (month * DAYS_PER_BLOCK + date.getDate() - 1) % ALL_IDIOMS.length;
  return ALL_IDIOMS[idx];
}
